"""
VyapaarMitra AI — Core Business Detective Investigation Engine

Uses Pandas, NumPy, statistical anomaly detection (Z-score + IQR), and
scikit-learn Isolation Forest (when sufficient data exists) to investigate
uploaded business CSVs and uncover cross-metric business problems.
"""

import io
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from .gemini_explainer import explain_findings

# Flexible header aliases so beginners can upload real-world MSME CSV exports
COLUMN_ALIASES: Dict[str, List[str]] = {
    "date": ["date", "transaction_date", "order_date", "period", "day", "month"],
    "revenue": ["revenue", "sales", "total_sales", "amount", "income", "gross_sales"],
    "expenses": ["expenses", "expense", "cost", "costs", "total_cost", "spend"],
    "profit": ["profit", "net_profit", "margin_amount"],
    "orders": ["orders", "order_count", "transactions", "num_orders"],
    "product": ["product", "item", "item_name", "sku_name", "product_name", "sku"],
    "customer": ["customer", "customer_id", "customer_name", "client", "buyer"],
    "expense_category": ["expense_category", "category", "cost_category", "expense_type"],
    "quantity": ["quantity", "qty", "units", "units_sold", "volume"],
    "stock": ["stock", "stock_level", "inventory", "current_stock", "on_hand"],
    "reorder_level": ["reorder_level", "reorder_point", "min_stock", "safety_stock"],
}

PRIORITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3}
MIN_ROWS_FOR_ISOLATION_FOREST = 12
MIN_ROWS_FOR_STATS = 7


def _fmt_inr(value: float) -> str:
    """Format a number concisely as INR (e.g., ₹48,250)."""
    sign = "-" if value < 0 else ""
    num = int(round(abs(value)))
    s = str(num)
    if len(s) <= 3:
        return f"{sign}₹{s}"
    last3 = s[-3:]
    rest = s[:-3]
    groups = []
    while len(rest) > 2:
        groups.append(rest[-2:])
        rest = rest[:-2]
    if rest:
        groups.append(rest)
    groups.reverse()
    return f"{sign}₹{','.join(groups)},{last3}"


def _pct_change(previous: float, current: float) -> Optional[float]:
    if previous == 0:
        return None
    return round(((current - previous) / abs(previous)) * 100.0, 1)


def _normalize_columns(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, str]]:
    """Map user CSV headers to canonical column names."""
    cleaned_map: Dict[str, str] = {}
    for col in df.columns:
        normalized = str(col).strip().lower().replace(" ", "_").replace("-", "_")
        cleaned_map[col] = normalized

    df = df.rename(columns=cleaned_map)
    detected: Dict[str, str] = {}
    rename_back: Dict[str, str] = {}

    for canonical, aliases in COLUMN_ALIASES.items():
        for alias in aliases:
            if alias in df.columns and canonical not in detected:
                detected[canonical] = alias
                if alias != canonical:
                    rename_back[alias] = canonical
                break

    if rename_back:
        df = df.rename(columns=rename_back)

    return df, detected


def _coerce_numeric(series: pd.Series) -> pd.Series:
    """Strip common currency symbols/commas and parse to float safely."""
    cleaned = (
        series.astype(str)
        .str.replace("₹", "", regex=False)
        .str.replace(",", "", regex=False)
        .str.replace("$", "", regex=False)
        .str.strip()
    )
    return pd.to_numeric(cleaned, errors="coerce")


def _load_and_validate_csv(csv_bytes: bytes) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """Decode CSV bytes, normalize schema, validate rows, and build quality info."""
    if not csv_bytes or not csv_bytes.strip():
        raise ValueError("Uploaded CSV file is empty.")

    text: Optional[str] = None
    for encoding in ("utf-8-sig", "utf-8", "latin-1"):
        try:
            text = csv_bytes.decode(encoding)
            break
        except UnicodeDecodeError:
            continue

    if text is None:
        raise ValueError("Could not decode CSV file. Please save it as UTF-8 CSV.")

    try:
        raw_df = pd.read_csv(io.StringIO(text))
    except Exception as exc:
        raise ValueError(f"Invalid CSV format: {exc}") from exc

    if raw_df.empty:
        raise ValueError("CSV contains headers only with no data rows.")

    rows_received = len(raw_df)
    df, detected = _normalize_columns(raw_df)

    has_any_metric = any(
        col in df.columns for col in ("revenue", "expenses", "profit", "stock", "quantity", "orders")
    )
    if not has_any_metric:
        raise ValueError(
            "CSV must include at least one numeric business column such as "
            "'revenue' (or 'sales'), 'expenses' (or 'cost'), 'profit', 'quantity', or 'stock'."
        )

    warnings: List[str] = []

    # Parse date column if present
    if "date" in df.columns:
        parsed_dates = pd.to_datetime(df["date"], errors="coerce")
        bad_dates = int(parsed_dates.isna().sum())
        if bad_dates > 0:
            warnings.append(
                f"{bad_dates} row(s) had invalid date values and were excluded from time-trend analysis."
            )
        df["date"] = parsed_dates
    else:
        warnings.append(
            "No date column detected — period-over-period comparisons and time anomaly detection were skipped."
        )

    # Parse numeric columns safely
    numeric_cols = [c for c in ("revenue", "expenses", "profit", "orders", "quantity", "stock", "reorder_level") if c in df.columns]
    for col in numeric_cols:
        before_na = int(df[col].isna().sum())
        df[col] = _coerce_numeric(df[col])
        after_na = int(df[col].isna().sum())
        coerced_bad = after_na - before_na
        if coerced_bad > 0:
            warnings.append(f"Column '{col}' had {coerced_bad} non-numeric value(s) treated as missing.")

    # Clean text columns if present
    for text_col in ("product", "customer", "expense_category"):
        if text_col in df.columns:
            df[text_col] = df[text_col].astype(str).str.strip()
            df.loc[df[text_col].isin(["", "nan", "None"]), text_col] = np.nan

    # Drop rows that contain zero usable numeric metrics
    valid_metric_mask = df[numeric_cols].notna().any(axis=1)
    if "date" in df.columns:
        # Keep rows with valid metric; warn if date missing
        clean_df = df[valid_metric_mask].copy()
    else:
        clean_df = df[valid_metric_mask].copy()

    rows_dropped = rows_received - len(clean_df)
    if clean_df.empty:
        raise ValueError("After cleaning invalid rows, no usable numeric business data remained.")

    # Derive profit only when both revenue and expenses exist
    if "profit" not in clean_df.columns and "revenue" in clean_df.columns and "expenses" in clean_df.columns:
        clean_df["profit"] = clean_df["revenue"].fillna(0) - clean_df["expenses"].fillna(0)

    available_signals = [
        c
        for c in ("revenue", "expenses", "profit", "orders", "product", "customer", "expense_category", "quantity", "stock")
        if c in clean_df.columns
    ]

    # Completeness score reflects how many business signals are available
    signal_weights = {
        "date": 20,
        "revenue": 20,
        "expenses": 15,
        "profit": 10,
        "product": 15,
        "stock": 10,
        "quantity": 10,
    }
    completeness_score = 0
    for sig, wt in signal_weights.items():
        if sig in clean_df.columns and clean_df[sig].notna().any():
            completeness_score += wt

    if completeness_score >= 80:
        completeness_label = "High"
    elif completeness_score >= 55:
        completeness_label = "Moderate"
    else:
        completeness_label = "Limited"

    date_start = None
    date_end = None
    unique_periods = 0
    if "date" in clean_df.columns and clean_df["date"].notna().any():
        valid_dates = clean_df["date"].dropna()
        date_start = valid_dates.min().strftime("%Y-%m-%d")
        date_end = valid_dates.max().strftime("%Y-%m-%d")
        unique_periods = int(valid_dates.dt.date.nunique())

    quality = {
        "rows_received": rows_received,
        "rows_used": len(clean_df),
        "rows_dropped": rows_dropped,
        "columns_detected": list(clean_df.columns),
        "available_signals": available_signals,
        "date_start": date_start,
        "date_end": date_end,
        "unique_periods": unique_periods,
        "isolation_forest_used": False,
        "isolation_forest_note": "",
        "completeness_score": min(100, completeness_score),
        "completeness_label": completeness_label,
        "warnings": warnings,
    }
    return clean_df, quality


def _build_daily_frame(df: pd.DataFrame) -> pd.DataFrame:
    """Aggregate rows by date to create a clean time series for comparisons and ML."""
    if "date" not in df.columns or not df["date"].notna().any():
        return pd.DataFrame()

    dated = df[df["date"].notna()].copy()
    dated["period_key"] = dated["date"].dt.strftime("%Y-%m-%d")

    agg_spec: Dict[str, str] = {}
    for col in ("revenue", "expenses", "profit", "orders", "quantity"):
        if col in dated.columns:
            agg_spec[col] = "sum"

    if not agg_spec:
        return pd.DataFrame()

    daily = dated.groupby("period_key", as_index=False).agg(agg_spec)
    daily = daily.sort_values("period_key").reset_index(drop=True)
    if "revenue" in daily.columns and "profit" in daily.columns:
        daily["margin_pct"] = np.where(
            daily["revenue"] > 0,
            (daily["profit"] / daily["revenue"]) * 100.0,
            np.nan,
        )
    return daily


def _detect_anomalies(daily: pd.DataFrame, quality: Dict[str, Any]) -> Tuple[List[Dict[str, Any]], set]:
    """
    Run statistical anomaly detection (Z-score + IQR) and Isolation Forest when
    sufficient time periods exist. Returns anomaly details and set of flagged dates.
    """
    anomalies: List[Dict[str, Any]] = []
    flagged_dates = set()

    if daily.empty:
        quality["isolation_forest_used"] = False
        quality["isolation_forest_note"] = "Skipped: no valid date series available."
        return anomalies, flagged_dates

    n_periods = len(daily)

    # 1) Statistical anomalies (Z-score + IQR) per key numeric metric
    if n_periods >= MIN_ROWS_FOR_STATS:
        for col in ("revenue", "expenses", "profit"):
            if col not in daily.columns:
                continue
            series = daily[col].astype(float)
            std = float(series.std(ddof=1)) if len(series) > 1 else 0.0
            mean = float(series.mean())
            q1 = float(series.quantile(0.25))
            q3 = float(series.quantile(0.75))
            iqr = q3 - q1
            low_fence = q1 - 1.5 * iqr
            high_fence = q3 + 1.5 * iqr

            for _, row in daily.iterrows():
                val = float(row[col])
                z_score = (val - mean) / std if std > 0 else 0.0
                outside_iqr = iqr > 0 and (val < low_fence or val > high_fence)
                if abs(z_score) >= 2.1 or (outside_iqr and abs(z_score) >= 1.6):
                    direction = "spike" if val > mean else "drop"
                    flagged_dates.add(row["period_key"])
                    anomalies.append(
                        {
                            "date": row["period_key"],
                            "metric": col,
                            "value": round(val, 2),
                            "baseline_mean": round(mean, 2),
                            "z_score": round(z_score, 2),
                            "direction": direction,
                            "method": "statistical_zscore_iqr",
                        }
                    )
    else:
        quality["warnings"].append(
            f"Only {n_periods} unique date(s) provided; statistical anomaly detection requires at least {MIN_ROWS_FOR_STATS}."
        )

    # 2) Multivariate Isolation Forest (ML)
    ml_cols = [c for c in ("revenue", "expenses", "profit", "orders", "quantity") if c in daily.columns]
    usable_ml_cols = [c for c in ml_cols if float(daily[c].std(ddof=0) or 0.0) > 0]

    if n_periods >= MIN_ROWS_FOR_ISOLATION_FOREST and len(usable_ml_cols) >= 2:
        feature_matrix = daily[usable_ml_cols].fillna(0.0).to_numpy(dtype=float)
        scaled = StandardScaler().fit_transform(feature_matrix)
        contamination = min(0.15, max(0.05, round(2.0 / n_periods, 2)))
        model = IsolationForest(
            n_estimators=100,
            contamination=contamination,
            random_state=42,
        )
        preds = model.fit_predict(scaled)
        scores = model.decision_function(scaled)

        ml_count = 0
        for idx, pred in enumerate(preds):
            if pred == -1:
                period_date = daily.loc[idx, "period_key"]
                flagged_dates.add(period_date)
                ml_count += 1
                # Avoid duplicate entry if statistical check already recorded this exact date+method
                anomalies.append(
                    {
                        "date": period_date,
                        "metric": "multivariate",
                        "value": round(float(daily.loc[idx, usable_ml_cols[0]]), 2),
                        "baseline_mean": round(float(daily[usable_ml_cols[0]].mean()), 2),
                        "z_score": round(float(scores[idx]), 3),
                        "direction": "outlier",
                        "method": "isolation_forest",
                    }
                )
        quality["isolation_forest_used"] = True
        quality["isolation_forest_note"] = (
            f"Ran on {n_periods} periods across {len(usable_ml_cols)} features "
            f"({', '.join(usable_ml_cols)}); flagged {ml_count} multivariate outlier(s)."
        )
    else:
        reason_parts = []
        if n_periods < MIN_ROWS_FOR_ISOLATION_FOREST:
            reason_parts.append(
                f"need at least {MIN_ROWS_FOR_ISOLATION_FOREST} time periods (got {n_periods})"
            )
        if len(usable_ml_cols) < 2:
            reason_parts.append("need at least 2 varying numeric metrics")
        quality["isolation_forest_used"] = False
        quality["isolation_forest_note"] = f"Skipped: {', '.join(reason_parts)}."

    return anomalies, flagged_dates


def _make_finding(
    idx: int,
    title: str,
    category: str,
    priority: str,
    confidence: str,
    verified_facts: List[str],
    possible_explanations: List[str],
    recommended_actions: List[str],
    metrics: Optional[Dict[str, Any]] = None,
    comparison: Optional[Dict[str, Any]] = None,
    is_cross_metric: bool = False,
) -> Dict[str, Any]:
    return {
        "id": f"F-{idx:02d}",
        "title": title,
        "category": category,
        "priority": priority,
        "confidence": confidence,
        "is_cross_metric": is_cross_metric,
        "verified_facts": verified_facts,
        "possible_explanations": possible_explanations,
        "recommended_actions": recommended_actions,
        "metrics": metrics or {},
        "comparison": comparison,
        "explanation_source": "rule_based",
    }


def run_investigation(
    csv_bytes: bytes,
    business_id: str,
    business_name: str,
    category: str,
    source_filename: str,
    is_demo: bool = False,
) -> Dict[str, Any]:
    """
    Execute the complete AI Business Detective pipeline on uploaded CSV bytes.
    """
    df, quality = _load_and_validate_csv(csv_bytes)
    daily = _build_daily_frame(df)
    anomalies, flagged_dates = _detect_anomalies(daily, quality)

    findings: List[Dict[str, Any]] = []
    f_idx = 1

    # Period split: previous comparable half vs current comparable half
    prev_df = pd.DataFrame()
    curr_df = pd.DataFrame()
    prev_label = None
    curr_label = None
    has_period_split = False

    if not daily.empty and len(daily) >= 4:
        mid = len(daily) // 2
        prev_daily = daily.iloc[:mid].copy()
        curr_daily = daily.iloc[mid:].copy()
        # Keep equal length for fair apples-to-apples comparison
        if len(curr_daily) > len(prev_daily):
            curr_daily = curr_daily.iloc[-len(prev_daily):]
        prev_dates = set(prev_daily["period_key"])
        curr_dates = set(curr_daily["period_key"])

        dated = df[df["date"].notna()].copy()
        dated["period_key"] = dated["date"].dt.strftime("%Y-%m-%d")
        prev_df = dated[dated["period_key"].isin(prev_dates)].copy()
        curr_df = dated[dated["period_key"].isin(curr_dates)].copy()

        prev_label = f"{prev_daily['period_key'].min()} to {prev_daily['period_key'].max()}"
        curr_label = f"{curr_daily['period_key'].min()} to {curr_daily['period_key'].max()}"
        has_period_split = True
    elif not daily.empty:
        quality["warnings"].append(
            f"Only {len(daily)} period(s) found — at least 4 unique dates are needed for current vs previous period comparison."
        )

    # Aggregate KPIs
    total_rev = float(df["revenue"].sum()) if "revenue" in df.columns else None
    total_exp = float(df["expenses"].sum()) if "expenses" in df.columns else None
    total_profit = float(df["profit"].sum()) if "profit" in df.columns else None
    total_orders = int(df["orders"].sum()) if "orders" in df.columns else None
    overall_margin = (
        round((total_profit / total_rev) * 100.0, 1)
        if total_rev is not None and total_rev > 0 and total_profit is not None
        else None
    )

    rev_change = None
    exp_change = None
    profit_change = None
    margin_diff = None
    prev_rev = curr_rev = prev_exp = curr_exp = prev_profit = curr_profit = None
    prev_margin = curr_margin = None

    comparison_chart: List[Dict[str, Any]] = []

    if has_period_split:
        if "revenue" in df.columns:
            prev_rev = float(prev_df["revenue"].sum())
            curr_rev = float(curr_df["revenue"].sum())
            rev_change = _pct_change(prev_rev, curr_rev)
            comparison_chart.append(
                {"metric": "Revenue", "previous": round(prev_rev, 2), "current": round(curr_rev, 2)}
            )
        if "expenses" in df.columns:
            prev_exp = float(prev_df["expenses"].sum())
            curr_exp = float(curr_df["expenses"].sum())
            exp_change = _pct_change(prev_exp, curr_exp)
            comparison_chart.append(
                {"metric": "Expenses", "previous": round(prev_exp, 2), "current": round(curr_exp, 2)}
            )
        if "profit" in df.columns:
            prev_profit = float(prev_df["profit"].sum())
            curr_profit = float(curr_df["profit"].sum())
            profit_change = _pct_change(prev_profit, curr_profit)
            comparison_chart.append(
                {"metric": "Net Profit", "previous": round(prev_profit, 2), "current": round(curr_profit, 2)}
            )
        if prev_rev and curr_rev and prev_profit is not None and curr_profit is not None:
            prev_margin = round((prev_profit / prev_rev) * 100.0, 1) if prev_rev > 0 else None
            curr_margin = round((curr_profit / curr_rev) * 100.0, 1) if curr_rev > 0 else None
            if prev_margin is not None and curr_margin is not None:
                margin_diff = round(curr_margin - prev_margin, 1)

    # ---------- Inventory Risk Check ----------
    low_stock_items: List[Dict[str, Any]] = []
    out_of_stock_items: List[Dict[str, Any]] = []
    overstock_items: List[Dict[str, Any]] = []

    if "stock" in df.columns and "product" in df.columns:
        prod_latest = df.copy()
        if "date" in prod_latest.columns and prod_latest["date"].notna().any():
            prod_latest = prod_latest.sort_values("date")
        latest_stock = (
            prod_latest.dropna(subset=["product"])
            .groupby("product", as_index=False)
            .last()
        )
        avg_daily_qty = {}
        if "quantity" in df.columns and quality["unique_periods"] > 0:
            qty_totals = df.dropna(subset=["product"]).groupby("product")["quantity"].sum()
            for pname, total_q in qty_totals.items():
                avg_daily_qty[pname] = float(total_q) / max(1, quality["unique_periods"])

        for _, row in latest_stock.iterrows():
            pname = str(row["product"])
            stock_val = row.get("stock")
            if pd.isna(stock_val):
                continue
            stock_num = float(stock_val)
            reorder = float(row["reorder_level"]) if "reorder_level" in row and pd.notna(row["reorder_level"]) else None
            daily_rate = avg_daily_qty.get(pname, 0.0)
            days_cover = round(stock_num / daily_rate, 1) if daily_rate > 0 else None

            item_info = {
                "product": pname,
                "stock": round(stock_num, 1),
                "reorder_level": round(reorder, 1) if reorder is not None else None,
                "days_cover": days_cover,
            }
            if stock_num <= 0:
                out_of_stock_items.append(item_info)
            elif (reorder is not None and stock_num < reorder) or (days_cover is not None and days_cover < 5):
                low_stock_items.append(item_info)
            elif reorder is not None and stock_num >= reorder * 2.8 and (days_cover is None or days_cover > 18):
                overstock_items.append(item_info)

    # ---------- Product Performance Check ----------
    product_drops: List[Dict[str, Any]] = []
    product_surges: List[Dict[str, Any]] = []
    if has_period_split and "product" in df.columns and "revenue" in df.columns:
        prev_prod = prev_df.dropna(subset=["product"]).groupby("product")["revenue"].sum()
        curr_prod = curr_df.dropna(subset=["product"]).groupby("product")["revenue"].sum()
        all_prods = set(prev_prod.index) | set(curr_prod.index)
        for pname in sorted(all_prods):
            p_val = float(prev_prod.get(pname, 0.0))
            c_val = float(curr_prod.get(pname, 0.0))
            chg = _pct_change(p_val, c_val)
            if chg is not None and p_val > 0:
                if chg <= -20:
                    product_drops.append({"product": pname, "previous": round(p_val, 2), "current": round(c_val, 2), "change_pct": chg})
                elif chg >= 30:
                    product_surges.append({"product": pname, "previous": round(p_val, 2), "current": round(c_val, 2), "change_pct": chg})

    # ---------- 1) CROSS-METRIC INVESTIGATIONS ----------
    # A. Margin Squeeze: expenses growing significantly faster than revenue & margin compressed
    if (
        has_period_split
        and rev_change is not None
        and exp_change is not None
        and margin_diff is not None
        and exp_change >= 10
        and margin_diff <= -3.0
        and rev_change >= -5
    ):
        priority = "critical" if margin_diff <= -8.0 or (curr_profit is not None and curr_profit < 0) else "high"
        findings.append(
            _make_finding(
                f_idx,
                "Cross-Metric Margin Squeeze Detected",
                "cross_metric",
                priority,
                "high",
                verified_facts=[
                    f"Revenue changed {rev_change:+.1f}% ({_fmt_inr(prev_rev)} → {_fmt_inr(curr_rev)}) between {prev_label} and {curr_label}.",
                    f"Expenses rose {exp_change:+.1f}% ({_fmt_inr(prev_exp)} → {_fmt_inr(curr_exp)}), outpacing revenue growth.",
                    f"Net profit margin compressed by {abs(margin_diff):.1f} percentage points ({prev_margin:.1f}% → {curr_margin:.1f}%).",
                ],
                possible_explanations=[
                    "Supplier unit costs or raw material prices may have increased without matching selling price adjustments.",
                    "Unplanned overhead spikes, overtime wages, or logistics/utility bills may be weighing on the current period.",
                    "Discounting or promotional bundles could be lifting sales volume at lower unit margin.",
                ],
                recommended_actions=[
                    "Audit the top 3 expense categories driving the current-period jump.",
                    "Review supplier invoices and compare unit purchase prices against the previous period.",
                    "Test selective price revisions or remove low-margin discounts on high-demand SKUs.",
                ],
                metrics={"revenue_change_pct": rev_change, "expense_change_pct": exp_change, "margin_diff_pts": margin_diff},
                comparison={"metric": "Profit Margin (%)", "previous": prev_margin, "current": curr_margin, "change_pct": margin_diff, "unit": "percent"},
                is_cross_metric=True,
            )
        )
        f_idx += 1

    # B. Revenue Drop + Low/Zero Stock Overlap
    dropped_names = {d["product"] for d in product_drops}
    risky_stock_map = {item["product"]: item for item in (out_of_stock_items + low_stock_items)}
    overlap_prods = sorted(dropped_names & set(risky_stock_map.keys()))
    if overlap_prods:
        facts = [
            f"{len(overlap_prods)} product(s) experienced both a sharp revenue drop (≥20%) and low/zero stock simultaneously."
        ]
        for pname in overlap_prods[:4]:
            pd_info = next(d for d in product_drops if d["product"] == pname)
            st_info = risky_stock_map[pname]
            reorder_txt = f" vs reorder level {st_info['reorder_level']}" if st_info["reorder_level"] is not None else ""
            facts.append(
                f"{pname}: revenue dropped {pd_info['change_pct']:.1f}% ({_fmt_inr(pd_info['previous'])} → {_fmt_inr(pd_info['current'])}), current stock is {st_info['stock']}{reorder_txt}."
            )
        findings.append(
            _make_finding(
                f_idx,
                "Possible Stockout-Driven Sales Drop",
                "cross_metric",
                "critical",
                "high",
                verified_facts=facts,
                possible_explanations=[
                    "Declining sales may be caused by limited shelf/warehouse availability rather than lower customer demand.",
                    "Delayed supplier replenishment or under-forecasted safety stock could have interrupted fulfilment.",
                ],
                recommended_actions=[
                    "Verify physical stock immediately for the overlapping items listed above.",
                    "Expedite purchase orders to restore stock above reorder thresholds.",
                    "Enable automated low-stock alerts before stock drops below 5 days of cover.",
                ],
                metrics={"affected_products": overlap_prods},
                is_cross_metric=True,
            )
        )
        f_idx += 1

    # C. Strong Demand + Depletion Risk
    surged_names = {s["product"] for s in product_surges}
    surge_risk_overlap = sorted(surged_names & set(risky_stock_map.keys()))
    if surge_risk_overlap:
        facts = [
            f"{len(surge_risk_overlap)} fast-growing product(s) are surging in sales while stock is already below safe threshold."
        ]
        for pname in surge_risk_overlap[:3]:
            s_info = next(s for s in product_surges if s["product"] == pname)
            st_info = risky_stock_map[pname]
            facts.append(
                f"{pname}: revenue grew {s_info['change_pct']:+.1f}% ({_fmt_inr(s_info['previous'])} → {_fmt_inr(s_info['current'])}), while stock is only {st_info['stock']}."
            )
        findings.append(
            _make_finding(
                f_idx,
                "Demand Surge Creating Imminent Stockout Risk",
                "cross_metric",
                "high",
                "high",
                verified_facts=facts,
                possible_explanations=[
                    "Recent demand momentum is consuming inventory faster than existing reorder cycles assume.",
                    "Seasonal or promotional demand may have shifted baseline daily run-rate upward.",
                ],
                recommended_actions=[
                    "Increase reorder quantity for fast-moving items to avoid missing peak demand.",
                    "Confirm supplier lead times before promoting these SKUs further.",
                ],
                metrics={"affected_products": surge_risk_overlap},
                is_cross_metric=True,
            )
        )
        f_idx += 1

    # D. Profit Erosion Despite Revenue Growth (if Margin Squeeze wasn't already triggered)
    if (
        has_period_split
        and rev_change is not None
        and profit_change is not None
        and rev_change >= 5
        and profit_change <= -5
        and not any(f["title"] == "Cross-Metric Margin Squeeze Detected" for f in findings)
    ):
        findings.append(
            _make_finding(
                f_idx,
                "Profit Falling Despite Revenue Growth",
                "cross_metric",
                "high",
                "high",
                verified_facts=[
                    f"Revenue grew {rev_change:+.1f}% ({_fmt_inr(prev_rev)} → {_fmt_inr(curr_rev)}).",
                    f"Net profit dropped {profit_change:.1f}% ({_fmt_inr(prev_profit)} → {_fmt_inr(curr_profit)}).",
                ],
                possible_explanations=[
                    "Higher fulfilment, delivery, or aggregator costs may be scaling faster than sales.",
                    "Sales mix may have shifted toward lower-margin products.",
                ],
                recommended_actions=[
                    "Break down profitability by product/channel rather than chasing top-line revenue alone.",
                    "Set margin guardrails for bulk orders or promotional discounts.",
                ],
                metrics={"revenue_change_pct": rev_change, "profit_change_pct": profit_change},
                comparison={"metric": "Net Profit", "previous": prev_profit, "current": curr_profit, "change_pct": profit_change, "unit": "currency"},
                is_cross_metric=True,
            )
        )
        f_idx += 1

    # ---------- 2) INDIVIDUAL SIGNAL FINDINGS ----------
    # Revenue change
    if has_period_split and rev_change is not None and abs(rev_change) >= 15:
        is_drop = rev_change < 0
        findings.append(
            _make_finding(
                f_idx,
                "Significant Revenue Decline" if is_drop else "Unusual Revenue Surge",
                "revenue",
                "high" if is_drop else "medium",
                "medium",
                verified_facts=[
                    f"Revenue moved {rev_change:+.1f}% from {_fmt_inr(prev_rev)} ({prev_label}) to {_fmt_inr(curr_rev)} ({curr_label}).",
                ],
                possible_explanations=(
                    [
                        "Customer footfall or repeat order frequency may have slowed.",
                        "Seasonality, local competition, or temporary stock gaps could contribute.",
                    ]
                    if is_drop
                    else [
                        "Bulk/corporate orders or seasonal demand may have lifted total revenue.",
                        "Verify whether the increase is repeatable or driven by a one-off spike.",
                    ]
                ),
                recommended_actions=(
                    [
                        "Segment declining revenue by product and channel to pinpoint the exact driver.",
                        "Follow up with inactive repeat customers from recent weeks.",
                    ]
                    if is_drop
                    else [
                        "Check inventory buffer to sustain higher demand if the trend continues.",
                        "Separate one-off bulk orders before updating monthly sales targets.",
                    ]
                ),
                comparison={"metric": "Revenue", "previous": prev_rev, "current": curr_rev, "change_pct": rev_change, "unit": "currency"},
            )
        )
        f_idx += 1

    # Expense surge
    if has_period_split and exp_change is not None and exp_change >= 12:
        findings.append(
            _make_finding(
                f_idx,
                "Sharp Expense Increase Detected",
                "expenses",
                "high" if exp_change >= 22 else "medium",
                "high",
                verified_facts=[
                    f"Expenses increased {exp_change:+.1f}% from {_fmt_inr(prev_exp)} ({prev_label}) to {_fmt_inr(curr_exp)} ({curr_label}).",
                    f"Absolute increase: {_fmt_inr(curr_exp - prev_exp)}.",
                ],
                possible_explanations=[
                    "One-time bulk purchases, vendor price hikes, or equipment repairs may have occurred.",
                    "Rising utility, fuel, payroll, or packaging costs could explain the higher baseline.",
                ],
                recommended_actions=[
                    "Identify which single date(s) or purchase orders created the largest cost spikes.",
                    "Compare current vendor rates with alternative suppliers.",
                ],
                comparison={"metric": "Expenses", "previous": prev_exp, "current": curr_exp, "change_pct": exp_change, "unit": "currency"},
            )
        )
        f_idx += 1

    # Negative overall profit margin warning
    if curr_profit is not None and curr_profit < 0:
        findings.append(
            _make_finding(
                f_idx,
                "Negative Net Profit in Current Period",
                "margin",
                "critical",
                "high",
                verified_facts=[
                    f"Current period net profit is {_fmt_inr(curr_profit)} (expenses {_fmt_inr(curr_exp)} exceeded revenue {_fmt_inr(curr_rev)}).",
                ],
                possible_explanations=[
                    "Heavy front-loaded inventory buying may have been booked as immediate expense.",
                    "Core pricing may not be covering fixed and variable operating costs.",
                ],
                recommended_actions=[
                    "Separate inventory restocking outlays from recurring operating expenses.",
                    "Pause non-essential discretionary spend until cash flow stabilizes.",
                ],
            )
        )
        f_idx += 1

    # Non-overlapping product drops
    standalone_drops = [d for d in product_drops if d["product"] not in overlap_prods]
    if standalone_drops:
        top_drop = sorted(standalone_drops, key=lambda x: x["change_pct"])[0]
        findings.append(
            _make_finding(
                f_idx,
                f"Declining Product Performance: {top_drop['product']}",
                "product",
                "medium",
                "medium",
                verified_facts=[
                    f"{top_drop['product']} revenue fell {top_drop['change_pct']:.1f}% ({_fmt_inr(top_drop['previous'])} → {_fmt_inr(top_drop['current'])}).",
                    f"{len(standalone_drops)} product(s) declined by 20% or more without a matching stockout signal.",
                ],
                possible_explanations=[
                    "Customer preference shift, competitor pricing, or reduced visibility may be affecting demand.",
                    "Possible quality or seasonal factor — verify with customer feedback before discounting.",
                ],
                recommended_actions=[
                    "Gather quick feedback from regular buyers of this product.",
                    "Trial a combo bundle or tighter shelf placement instead of permanent price cuts.",
                ],
                comparison={"metric": top_drop["product"], "previous": top_drop["previous"], "current": top_drop["current"], "change_pct": top_drop["change_pct"], "unit": "currency"},
            )
        )
        f_idx += 1

    # Inventory risks (out of stock / low stock not already in overlap finding)
    remaining_risks = [
        item for item in (out_of_stock_items + low_stock_items) if item["product"] not in overlap_prods
    ]
    if remaining_risks:
        critical_inv = any(item["stock"] <= 0 for item in remaining_risks)
        facts = []
        for item in remaining_risks[:5]:
            reorder_info = f" (reorder level: {item['reorder_level']})" if item["reorder_level"] is not None else ""
            cover_info = f", ~{item['days_cover']} days cover" if item["days_cover"] is not None else ""
            facts.append(f"{item['product']}: {item['stock']} units left{reorder_info}{cover_info}.")
        findings.append(
            _make_finding(
                f_idx,
                "Inventory Reorder Risk Detected",
                "inventory",
                "critical" if critical_inv else "high",
                "high",
                verified_facts=facts,
                possible_explanations=[
                    "Existing reorder points may not reflect current sales velocity or supplier lead times.",
                    "Recent stock consumption exceeded replenishment orders.",
                ],
                recommended_actions=[
                    "Place replenishment orders immediately for items below reorder level or under 5 days cover.",
                    "Recalibrate safety stock levels for top-selling SKUs.",
                ],
                metrics={"items": remaining_risks[:6]},
            )
        )
        f_idx += 1

    # Overstock / slow-moving capital lockup
    if overstock_items:
        facts = [
            f"{item['product']}: stock {item['stock']} vs reorder level {item['reorder_level']}"
            + (f" (~{item['days_cover']} days cover)" if item["days_cover"] is not None else "")
            for item in overstock_items[:4]
        ]
        findings.append(
            _make_finding(
                f_idx,
                "Slow-Moving / Excess Stock Alert",
                "inventory",
                "low",
                "medium",
                verified_facts=facts,
                possible_explanations=[
                    "Over-ordering or slower-than-expected sales velocity may be tying up working capital.",
                    "Seasonal goods could be building excess stock near period end.",
                ],
                recommended_actions=[
                    "Freeze automatic reorders on overstocked items until cover drops below 14 days.",
                    "Consider targeted bundles or clearance offers to free cash flow.",
                ],
                metrics={"items": overstock_items[:5]},
            )
        )
        f_idx += 1

    # Statistical + Isolation Forest anomalies summary finding
    if anomalies:
        stat_anoms = [a for a in anomalies if a["method"] == "statistical_zscore_iqr"]
        ml_anoms = [a for a in anomalies if a["method"] == "isolation_forest"]
        facts = [
            f"Flagged {len(flagged_dates)} unusual date(s) across {len(daily)} analyzed periods."
        ]
        for a in stat_anoms[:4]:
            facts.append(
                f"{a['date']}: {a['metric']} {a['direction']} to {_fmt_inr(a['value'])} "
                f"(average {_fmt_inr(a['baseline_mean'])}, z-score {a['z_score']:+.2f})."
            )
        if ml_anoms:
            ml_dates = ", ".join(sorted({a["date"] for a in ml_anoms})[:4])
            facts.append(f"Isolation Forest flagged multivariate outlier date(s): {ml_dates}.")

        findings.append(
            _make_finding(
                f_idx,
                "Unusual Daily Anomalies Identified",
                "anomaly",
                "high" if any(abs(a["z_score"]) >= 2.8 for a in stat_anoms) else "medium",
                "high" if ml_anoms else "medium",
                verified_facts=facts,
                possible_explanations=[
                    "One-off bulk orders, emergency expenses, or festival/weekend surges can trigger spikes.",
                    "Data entry errors (duplicate invoices or missed billing days) can also appear as anomalies.",
                ],
                recommended_actions=[
                    "Verify the underlying invoices and expense vouchers on each flagged date.",
                    "Confirm whether duplicates or delayed entries distorted the daily totals.",
                ],
                metrics={"flagged_dates": sorted(flagged_dates), "statistical_count": len(stat_anoms), "isolation_forest_count": len(ml_anoms)},
            )
        )
        f_idx += 1

    # Sort findings by priority
    findings.sort(key=lambda item: PRIORITY_ORDER.get(item["priority"], 99))

    # Counts & health score
    critical_count = sum(1 for f in findings if f["priority"] == "critical")
    high_count = sum(1 for f in findings if f["priority"] == "high")
    medium_count = sum(1 for f in findings if f["priority"] == "medium")
    low_count = sum(1 for f in findings if f["priority"] == "low")
    cross_metric_count = sum(1 for f in findings if f["is_cross_metric"])

    penalty = critical_count * 16 + high_count * 9 + medium_count * 4 + low_count * 2
    health_score = max(18, min(100, 100 - penalty))

    summary = {
        "health_score": health_score,
        "total_findings": len(findings),
        "critical_count": critical_count,
        "high_count": high_count,
        "medium_count": medium_count,
        "low_count": low_count,
        "cross_metric_count": cross_metric_count,
        "anomalies_detected": len(flagged_dates),
        "current_period_label": curr_label,
        "previous_period_label": prev_label,
        "kpis": {
            "total_revenue": round(total_rev, 2) if total_rev is not None else None,
            "total_expenses": round(total_exp, 2) if total_exp is not None else None,
            "net_profit": round(total_profit, 2) if total_profit is not None else None,
            "profit_margin_pct": overall_margin,
            "total_orders": total_orders,
            "revenue_change_pct": rev_change,
            "expense_change_pct": exp_change,
            "profit_change_pct": profit_change,
            "margin_diff_pts": margin_diff,
        },
    }

    # Optional Gemini explanation (strictly grounded; falls back cleanly to rules)
    findings, ai_explanation = explain_findings(
        business_name=business_name,
        category=category,
        summary=summary,
        findings=findings,
        is_demo=is_demo,
    )

    # Index detailed anomaly records by date for clickable drill-down inspection
    anomalies_by_date: Dict[str, List[Dict[str, Any]]] = {}
    for anom in anomalies:
        anomalies_by_date.setdefault(anom["date"], []).append(anom)

    # 1, 2, 3) Timeline chart (Revenue vs Expenses, Profit Margin %, Anomaly Detection)
    timeline_chart = []
    if not daily.empty:
        for _, row in daily.iterrows():
            date_key = row["period_key"]
            point: Dict[str, Any] = {
                "date": date_key,
                "shortDate": date_key[5:],  # MM-DD
                "isAnomaly": date_key in flagged_dates,
                "anomalyDetails": anomalies_by_date.get(date_key, []),
            }
            for col in ("revenue", "expenses", "profit", "orders"):
                if col in daily.columns and pd.notna(row[col]):
                    point[col] = round(float(row[col]), 2)
            if "margin_pct" in daily.columns and pd.notna(row["margin_pct"]):
                point["marginPct"] = round(float(row["margin_pct"]), 1)
            timeline_chart.append(point)

    # Period-over-period product comparison (kept for backward compatibility)
    product_chart = []
    if "product" in df.columns and "revenue" in df.columns:
        if has_period_split:
            p_prev = prev_df.dropna(subset=["product"]).groupby("product")["revenue"].sum()
            p_curr = curr_df.dropna(subset=["product"]).groupby("product")["revenue"].sum()
            prod_names = sorted(set(p_prev.index) | set(p_curr.index))
            for pname in prod_names:
                product_chart.append(
                    {
                        "product": pname,
                        "previous": round(float(p_prev.get(pname, 0.0)), 2),
                        "current": round(float(p_curr.get(pname, 0.0)), 2),
                    }
                )
        else:
            p_tot = df.dropna(subset=["product"]).groupby("product")["revenue"].sum()
            for pname, val in p_tot.items():
                product_chart.append({"product": pname, "previous": 0.0, "current": round(float(val), 2)})
        product_chart.sort(key=lambda x: x["current"], reverse=True)
        product_chart = product_chart[:8]

    # 4) Product Performance: Revenue vs Profit bar chart
    product_revenue_profit = []
    if "product" in df.columns and "revenue" in df.columns:
        agg_cols = {"revenue": "sum"}
        if "expenses" in df.columns:
            agg_cols["expenses"] = "sum"
        if "profit" in df.columns:
            agg_cols["profit"] = "sum"
        grouped_prod = (
            df.dropna(subset=["product"])
            .groupby("product", as_index=False)
            .agg(agg_cols)
            .sort_values("revenue", ascending=False)
            .head(8)
        )
        for _, prow in grouped_prod.iterrows():
            rev_val = float(prow["revenue"])
            exp_val = float(prow["expenses"]) if "expenses" in prow and pd.notna(prow["expenses"]) else None
            prof_val = float(prow["profit"]) if "profit" in prow and pd.notna(prow["profit"]) else None
            margin_val = round((prof_val / rev_val) * 100.0, 1) if (prof_val is not None and rev_val > 0) else None
            product_revenue_profit.append(
                {
                    "product": str(prow["product"]),
                    "revenue": round(rev_val, 2),
                    "expenses": round(exp_val, 2) if exp_val is not None else None,
                    "profit": round(prof_val, 2) if prof_val is not None else None,
                    "marginPct": margin_val,
                }
            )

    # 5) Expense Breakdown: Donut chart (honestly grouped from actual columns)
    expense_breakdown = []
    expense_breakdown_note = ""
    if "expenses" in df.columns:
        if "expense_category" in df.columns and df["expense_category"].notna().any():
            exp_grp = (
                df.dropna(subset=["expense_category"])
                .groupby("expense_category")["expenses"]
                .sum()
                .sort_values(ascending=False)
            )
            expense_breakdown = [
                {"name": str(k), "value": round(float(v), 2)}
                for k, v in exp_grp.items()
                if float(v) > 0
            ][:7]
            expense_breakdown_note = "Grouped by CSV 'expense_category' column."
        elif "product" in df.columns and df["product"].notna().any():
            exp_grp = (
                df.dropna(subset=["product"])
                .groupby("product")["expenses"]
                .sum()
                .sort_values(ascending=False)
            )
            expense_breakdown = [
                {"name": str(k), "value": round(float(v), 2)}
                for k, v in exp_grp.items()
                if float(v) > 0
            ][:6]
            expense_breakdown_note = "No 'expense_category' column found; showing expense share by product."
        else:
            expense_breakdown_note = "Upload 'expense_category' or 'product' column for granular breakdown."
    else:
        expense_breakdown_note = "No 'expenses' column found in this CSV."

    # 6) Inventory Risk Matrix: Product Stock vs Avg Daily Demand scatter plot
    inventory_matrix = []
    inventory_matrix_note = ""
    if "stock" in df.columns and "product" in df.columns:
        mat_df = df.copy()
        if "date" in mat_df.columns and mat_df["date"].notna().any():
            mat_df = mat_df.sort_values("date")
        latest_inv = (
            mat_df.dropna(subset=["product"])
            .groupby("product", as_index=False)
            .last()
        )
        n_days = max(1, quality["unique_periods"])
        demand_map = {}
        if "quantity" in df.columns:
            qty_sum = df.dropna(subset=["product"]).groupby("product")["quantity"].sum()
            demand_map = {str(k): round(float(v) / n_days, 2) for k, v in qty_sum.items()}

        for _, irow in latest_inv.iterrows():
            if pd.isna(irow.get("stock")):
                continue
            pname = str(irow["product"])
            stock_val = round(float(irow["stock"]), 1)
            demand_val = demand_map.get(pname, 0.0)
            reorder_val = (
                round(float(irow["reorder_level"]), 1)
                if "reorder_level" in irow and pd.notna(irow["reorder_level"])
                else None
            )
            days_cover = round(stock_val / demand_val, 1) if demand_val > 0 else None

            if stock_val <= 0:
                status = "critical"
            elif (reorder_val is not None and stock_val < reorder_val) or (
                days_cover is not None and days_cover < 5
            ):
                status = "critical"
            elif (reorder_val is not None and stock_val < reorder_val * 1.25) or (
                days_cover is not None and days_cover < 8
            ):
                status = "low"
            elif reorder_val is not None and stock_val >= reorder_val * 2.5 and (
                days_cover is None or days_cover > 15
            ):
                status = "overstock"
            else:
                status = "healthy"

            inventory_matrix.append(
                {
                    "product": pname,
                    "stock": stock_val,
                    "dailyDemand": demand_val,
                    "reorderLevel": reorder_val,
                    "daysCover": days_cover,
                    "riskStatus": status,
                }
            )
        inventory_matrix_note = "Current stock vs average daily demand computed from uploaded CSV."
    else:
        inventory_matrix_note = "Include 'stock' and 'product' columns to compute Inventory Risk Matrix."

    # 7) Customer Segmentation: True RFM Scatter Plot (when customer column exists)
    customer_rfm = []
    customer_rfm_note = ""
    if "customer" in df.columns and df["customer"].notna().any() and "date" in df.columns and df["date"].notna().any():
        c_df = df.dropna(subset=["customer", "date"]).copy()
        ref_date = c_df["date"].max()
        metric_col = "revenue" if "revenue" in c_df.columns else None
        if metric_col:
            grouped_c = c_df.groupby("customer").agg(
                last_date=("date", "max"),
                frequency=("date", "nunique"),
                monetary=(metric_col, "sum"),
            )
            median_freq = float(grouped_c["frequency"].median()) if not grouped_c.empty else 1.0
            median_mon = float(grouped_c["monetary"].median()) if not grouped_c.empty else 0.0
            for cname, crow in grouped_c.iterrows():
                recency = int((ref_date - crow["last_date"]).days)
                freq = int(crow["frequency"])
                mon = round(float(crow["monetary"]), 2)
                if recency <= 5 and freq >= median_freq and mon >= median_mon:
                    seg = "VIP"
                elif recency >= 12:
                    seg = "At-Risk"
                elif freq <= 2:
                    seg = "New"
                else:
                    seg = "Regular"
                customer_rfm.append(
                    {
                        "customer": str(cname),
                        "recency": recency,
                        "frequency": freq,
                        "monetary": mon,
                        "segment": seg,
                    }
                )
            customer_rfm.sort(key=lambda x: x["monetary"], reverse=True)
            customer_rfm = customer_rfm[:40]
            customer_rfm_note = "Real RFM (Recency days, Frequency orders, Monetary ₹) computed from CSV."
        else:
            customer_rfm_note = "Need 'revenue' column alongside 'customer' and 'date' for RFM analysis."
    else:
        customer_rfm_note = "No 'customer' column in uploaded CSV — RFM scatter is skipped rather than fabricated."

    # 8) Actual vs Predicted Sales: Transparent Statistical Linear-Trend Baseline
    # Only computed when >= 14 daily periods exist; explicitly labelled non-ML baseline.
    forecast_series = []
    forecast_note = ""
    if not daily.empty and "revenue" in daily.columns and len(daily) >= 14:
        y = daily["revenue"].astype(float).to_numpy()
        x = np.arange(len(y), dtype=float)
        # Ordinary least-squares linear trend
        slope, intercept = np.polyfit(x, y, 1)
        fitted = slope * x + intercept
        residuals = y - fitted
        dof = max(1, len(y) - 2)
        std_err = float(np.sqrt(np.sum(residuals ** 2) / dof))
        # Empirical 90% residual band (1.645 * residual SE), floored at 0
        band = 1.645 * std_err

        last_dt = pd.to_datetime(daily["period_key"].iloc[-1])
        # Show last 14 actual points + 7 future baseline periods for crisp readability
        start_show = max(0, len(daily) - 14)
        for i in range(start_show, len(daily)):
            pred_val = max(0.0, float(fitted[i]))
            d_str = daily["period_key"].iloc[i]
            forecast_series.append(
                {
                    "date": d_str,
                    "shortDate": d_str[5:],
                    "actual": round(float(y[i]), 2),
                    "predicted": round(pred_val, 2),
                    "ciLower": round(max(0.0, pred_val - band), 2),
                    "ciUpper": round(pred_val + band, 2),
                    "isFuture": False,
                }
            )
        for h in range(1, 8):
            idx_f = len(y) - 1 + h
            pred_val = max(0.0, float(slope * idx_f + intercept))
            f_dt = (last_dt + pd.Timedelta(days=h)).strftime("%Y-%m-%d")
            # Slightly widen uncertainty interval by sqrt(1 + h/n)
            horizon_band = band * float(np.sqrt(1.0 + h / len(y)))
            forecast_series.append(
                {
                    "date": f_dt,
                    "shortDate": f_dt[5:],
                    "actual": None,
                    "predicted": round(pred_val, 2),
                    "ciLower": round(max(0.0, pred_val - horizon_band), 2),
                    "ciUpper": round(pred_val + horizon_band, 2),
                    "isFuture": True,
                }
            )
        forecast_note = (
            "Statistical baseline only (linear trend ±90% residual error band) "
            f"computed from {len(daily)} observed periods — not a trained ML forecast."
        )
    else:
        n_obs = len(daily) if not daily.empty else 0
        forecast_note = (
            f"Skipped forecast & confidence band: need at least 14 daily revenue periods (got {n_obs})."
        )

    return {
        "investigation_id": f"INV-{uuid.uuid4().hex[:10].upper()}",
        "business_id": business_id,
        "business_name": business_name,
        "category": category,
        "source_filename": source_filename,
        "is_demo": is_demo,
        "data_label": "DEMO DATA (SIMULATED SAMPLE)" if is_demo else "UPLOADED DATA",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "summary": summary,
        "data_quality": quality,
        "ai_explanation": ai_explanation,
        "findings": findings,
        "charts": {
            "timeline": timeline_chart,
            "period_comparison": comparison_chart,
            "product_comparison": product_chart,
            "product_revenue_profit": product_revenue_profit,
            "expense_breakdown": expense_breakdown,
            "expense_breakdown_note": expense_breakdown_note,
            "inventory_matrix": inventory_matrix,
            "inventory_matrix_note": inventory_matrix_note,
            "customer_rfm": customer_rfm,
            "customer_rfm_note": customer_rfm_note,
            "forecast": forecast_series,
            "forecast_note": forecast_note,
        },
    }


def render_markdown_report(result: Dict[str, Any]) -> str:
    """Generate a clean, shareable Markdown investigation report."""
    summary = result["summary"]
    dq = result["data_quality"]
    ai = result["ai_explanation"]
    kpis = summary.get("kpis", {})

    lines = [
        f"# VyapaarMitra AI — Business Detective Investigation Report",
        "",
        f"> **Data Classification:** {result['data_label']}",
        "",
        f"- **Investigation ID:** `{result['investigation_id']}`",
        f"- **Business ID:** `{result['business_id']}`",
        f"- **Business Name:** {result['business_name']}",
        f"- **Category:** {result['category']}",
        f"- **Source File:** `{result['source_filename']}`",
        f"- **Generated At (UTC):** {result['created_at']}",
        f"- **Explanation Engine:** {ai['provider']}" + (f" ({ai['model']})" if ai.get("model") else ""),
        "",
        "## Executive Summary",
        "",
        ai["executive_summary"],
        "",
        "## Key Summary Metrics",
        "",
        f"| Metric | Value |",
        f"| --- | --- |",
        f"| Health Score | **{summary['health_score']} / 100** |",
        f"| Total Findings | {summary['total_findings']} ({summary['critical_count']} critical, {summary['high_count']} high, {summary['medium_count']} medium, {summary['low_count']} low) |",
        f"| Cross-Metric Issues | {summary['cross_metric_count']} |",
        f"| Flagged Anomaly Dates | {summary['anomalies_detected']} |",
    ]

    if kpis.get("total_revenue") is not None:
        lines.append(f"| Total Revenue | {_fmt_inr(kpis['total_revenue'])} |")
    if kpis.get("total_expenses") is not None:
        lines.append(f"| Total Expenses | {_fmt_inr(kpis['total_expenses'])} |")
    if kpis.get("net_profit") is not None:
        lines.append(f"| Net Profit | {_fmt_inr(kpis['net_profit'])} |")
    if kpis.get("profit_margin_pct") is not None:
        lines.append(f"| Overall Margin | {kpis['profit_margin_pct']}% |")

    lines.extend(["", "## Detected Findings", ""])

    if not result["findings"]:
        lines.append("No significant issues were flagged in the analyzed dataset.")
    else:
        for finding in result["findings"]:
            tag = " [Cross-Metric]" if finding.get("is_cross_metric") else ""
            lines.extend(
                [
                    f"### [{finding['priority'].upper()}] {finding['title']}{tag}",
                    f"*Category: `{finding['category']}` · Confidence: `{finding['confidence']}` · Explanation: `{finding['explanation_source']}`*",
                    "",
                    "**Verified Facts (calculated from data):**",
                ]
            )
            for fact in finding["verified_facts"]:
                lines.append(f"- {fact}")
            lines.extend(["", "**Possible Explanations (hypotheses — not proven facts):**"])
            for exp in finding["possible_explanations"]:
                lines.append(f"- {exp}")
            lines.extend(["", "**Recommended Actions:**"])
            for act in finding["recommended_actions"]:
                lines.append(f"- {act}")
            lines.append("")

    lines.extend(
        [
            "## Data Quality & Limitations",
            "",
            f"- Rows received: {dq['rows_received']} | Rows used: {dq['rows_used']} | Rows dropped: {dq['rows_dropped']}",
            f"- Completeness: {dq['completeness_score']}% ({dq['completeness_label']})",
            f"- Date span: {dq['date_start'] or 'N/A'} to {dq['date_end'] or 'N/A'} ({dq['unique_periods']} unique periods)",
            f"- Isolation Forest: {'Used' if dq['isolation_forest_used'] else 'Skipped'} — {dq['isolation_forest_note']}",
        ]
    )

    if dq["warnings"]:
        lines.extend(["", "**Warnings:**"])
        for w in dq["warnings"]:
            lines.append(f"- {w}")

    lines.extend(
        [
            "",
            "---",
            "*Generated by VyapaarMitra AI Business Detective. Always verify root causes against original invoices and stock counts before making financial decisions.*",
        ]
    )
    return "\n".join(lines)

