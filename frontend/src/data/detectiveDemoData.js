/**
 * Clearly labelled DEMO PREVIEW dataset for the 8-chart AI Business Detective
 * Multi-Chart BI Dashboard.
 *
 * IMPORTANT: Used ONLY as an initial visual preview before the user runs an
 * actual backend investigation (via CSV upload or Sample Demo CSV). Every chart
 * clearly marks this as DEMO DATA — never real business records or ML outputs.
 */

import { DEMO_BUSINESS_DATA } from './demoData';

function buildIsoDay(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function buildDemoDetectivePreview(category = 'Grocery') {
  const base = DEMO_BUSINESS_DATA[category] || DEMO_BUSINESS_DATA.Grocery;
  const avgDailyRev = base.kpis.revenue.value / 28;
  const avgDailyExp = base.kpis.expenses.value / 28;

  // 1-3) 28-day preview timeline with 2 clearly marked sample anomaly days
  const timeline = Array.from({ length: 28 }, (_, idx) => {
    const daysAgo = 27 - idx;
    const date = buildIsoDay(daysAgo);
    const isRecent = idx >= 14;
    const wave = Math.sin(idx * 0.7) * 0.08 + ((idx * 5) % 3 - 1) * 0.025;
    let revenue = Math.round(avgDailyRev * (1 + wave + (isRecent ? 0.04 : -0.02)));
    let expenses = Math.round(avgDailyExp * (1 + wave * 0.5 + (isRecent ? 0.19 : -0.03)));

    const anomalyDetails = [];
    if (idx === 18) {
      revenue = Math.round(revenue * 1.92);
      anomalyDetails.push({
        date,
        metric: 'revenue',
        value: revenue,
        baseline_mean: Math.round(avgDailyRev),
        z_score: 2.84,
        direction: 'spike',
        method: 'demo_preview',
      });
    }
    if (idx === 22) {
      expenses = Math.round(expenses * 2.05);
      anomalyDetails.push({
        date,
        metric: 'expenses',
        value: expenses,
        baseline_mean: Math.round(avgDailyExp),
        z_score: 3.12,
        direction: 'spike',
        method: 'demo_preview',
      });
    }

    const profit = revenue - expenses;
    const marginPct = revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0;

    return {
      date,
      shortDate: date.slice(5),
      revenue,
      expenses,
      profit,
      marginPct,
      isAnomaly: anomalyDetails.length > 0,
      anomalyDetails,
    };
  });

  // 4) Product Performance: Revenue vs Profit
  const productRevenueProfit = base.productPerformance.map((p, i) => {
    const marginRatio = Math.max(0.14, 0.34 - i * 0.03);
    const profit = Math.round(p.revenue * marginRatio);
    const expenses = p.revenue - profit;
    return {
      product: p.name,
      revenue: p.revenue,
      expenses,
      profit,
      marginPct: Number((marginRatio * 100).toFixed(1)),
    };
  });

  // Period comparison fallback
  const productComparison = base.productPerformance.map((p, i) => ({
    product: p.name,
    previous: Math.round(p.revenue * (i % 2 === 0 ? 0.91 : 1.18)),
    current: p.revenue,
  }));

  // 5) Expense breakdown donut
  const expenseBreakdown = base.expenseBreakdown;

  // 6) Inventory Risk Matrix (Stock vs Avg Daily Demand)
  const inventoryMatrix = base.inventoryAlerts.map((item, idx) => {
    const dailyDemand = Number(Math.max(1.2, (item.reorderLevel / 4.2) + (idx % 3)).toFixed(1));
    const daysCover = Number((item.stock / dailyDemand).toFixed(1));
    const riskStatus =
      item.status === 'critical'
        ? 'critical'
        : item.status === 'low'
          ? 'low'
          : item.stock > item.reorderLevel * 1.9
            ? 'overstock'
            : 'healthy';
    return {
      product: item.name,
      stock: item.stock,
      dailyDemand,
      reorderLevel: item.reorderLevel,
      daysCover,
      riskStatus,
    };
  });

  // 7) Customer RFM Scatter Plot
  const customerRfm = base.customers.map((c, idx) => {
    const recency =
      c.segment === 'VIP'
        ? 1 + (idx % 3)
        : c.segment === 'Regular'
          ? 4 + (idx % 5)
          : c.segment === 'New'
            ? 2 + (idx % 4)
            : 18 + idx * 2;
    return {
      customer: c.name,
      recency,
      frequency: c.orders,
      monetary: c.spend,
      segment: c.segment,
    };
  });

  // 8) Forecast Area Chart (clearly marked Demo Preview — NOT a real prediction)
  const forecast = [];
  for (let i = 14; i < 28; i++) {
    const pt = timeline[i];
    const band = Math.round(avgDailyRev * 0.16);
    forecast.push({
      date: pt.date,
      shortDate: pt.shortDate,
      actual: pt.revenue,
      predicted: Math.round(avgDailyRev * (1.02 + (i - 14) * 0.008)),
      ciLower: Math.max(0, Math.round(avgDailyRev * (1.02 + (i - 14) * 0.008) - band)),
      ciUpper: Math.round(avgDailyRev * (1.02 + (i - 14) * 0.008) + band),
      isFuture: false,
    });
  }
  for (let h = 1; h <= 7; h++) {
    const d = new Date();
    d.setDate(d.getDate() + h);
    const iso = d.toISOString().slice(0, 10);
    const pred = Math.round(avgDailyRev * (1.13 + h * 0.01));
    const band = Math.round(avgDailyRev * (0.16 + h * 0.015));
    forecast.push({
      date: iso,
      shortDate: iso.slice(5),
      actual: null,
      predicted: pred,
      ciLower: Math.max(0, pred - band),
      ciUpper: pred + band,
      isFuture: true,
    });
  }

  return {
    isDemoPreview: true,
    charts: {
      timeline,
      product_revenue_profit: productRevenueProfit,
      product_comparison: productComparison,
      expense_breakdown: expenseBreakdown,
      expense_breakdown_note: 'Illustrative DEMO expense split for UI preview.',
      inventory_matrix: inventoryMatrix,
      inventory_matrix_note: 'Illustrative DEMO stock vs demand matrix for UI preview.',
      customer_rfm: customerRfm,
      customer_rfm_note: 'Illustrative DEMO RFM segments for UI preview.',
      forecast,
      forecast_note:
        'DEMO PREVIEW curve with illustrative confidence band only — run a backend CSV investigation for real baseline analysis.',
    },
    findings: [
      {
        id: 'DEMO-01',
        title: base.aiInsight.headline,
        category: 'cross_metric',
        priority: 'high',
        confidence: 'demo',
        is_cross_metric: true,
        verified_facts: [
          `[DEMO DATA] ${base.aiInsight.summary}`,
          `[DEMO DATA] Revenue ${base.kpis.revenue.delta} and Expenses ${base.kpis.expenses.delta} in sample period.`,
        ],
        possible_explanations: [
          'Preview hypothesis — click "Investigate Sample Demo CSV" or upload your own CSV to run the real FastAPI + Pandas engine.',
        ],
        recommended_actions: base.aiInsight.actions,
        explanation_source: 'demo_preview',
      },
    ],
  };
}

