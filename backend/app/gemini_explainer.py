"""
Backend-only Gemini explanation helper for AI Business Detective.

Design rules:
1. GEMINI_API_KEY is read ONLY on the backend from environment variables.
2. Never expose, return, or log the API key.
3. Gemini receives structured, Python-computed evidence JSON and is explicitly
   instructed NOT to invent, estimate, or alter any numbers.
4. If Gemini is unconfigured, times out, or returns invalid output, the module
   falls back automatically to deterministic rule-based explanations.
"""

import json
import os
from typing import Any, Dict, List, Tuple
import httpx

DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
GEMINI_ENDPOINT_TEMPLATE = (
    "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
)


def is_gemini_configured() -> bool:
    """Return True if a non-empty GEMINI_API_KEY is set on the backend."""
    return bool(os.getenv("GEMINI_API_KEY", "").strip())


def _build_rule_based_summary(
    business_name: str,
    category: str,
    summary: Dict[str, Any],
    findings: List[Dict[str, Any]],
    is_demo: bool,
) -> str:
    prefix = "[DEMO DATA] " if is_demo else ""
    if not findings:
        return (
            f"{prefix}No major anomalies or high-risk business patterns were detected for "
            f"{business_name} ({category}) based on the supplied CSV. Continue monitoring "
            f"future periods as more data becomes available."
        )

    critical = summary.get("critical_count", 0)
    high = summary.get("high_count", 0)
    cross = summary.get("cross_metric_count", 0)
    top_title = findings[0]["title"]

    return (
        f"{prefix}Investigation for {business_name} ({category}) surfaced "
        f"{summary['total_findings']} finding(s) ({critical} critical, {high} high priority, "
        f"{cross} cross-metric pattern(s)) with a calculated health score of "
        f"{summary['health_score']}/100. Top priority issue: {top_title}. "
        f"Review the Verified Facts separately from Possible Explanations before acting."
    )


def _extract_json_object(raw_text: str) -> Dict[str, Any]:
    """Safely parse a JSON object from Gemini output (handles optional code fences)."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].startswith("```"):
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    return json.loads(cleaned)


def explain_findings(
    business_name: str,
    category: str,
    summary: Dict[str, Any],
    findings: List[Dict[str, Any]],
    is_demo: bool,
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """
    Attempt to enrich findings with concise, evidence-grounded explanations from Gemini.
    Always preserves Python-computed `verified_facts` untouched so Gemini can never
    overwrite factual numbers. Falls back cleanly to rule-based text if unavailable.
    """
    rule_summary = _build_rule_based_summary(
        business_name, category, summary, findings, is_demo
    )

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return findings, {
            "provider": "rule_based",
            "model": None,
            "executive_summary": rule_summary,
            "fallback_reason": "GEMINI_API_KEY is not configured on the backend; using rule-based explanations.",
            "grounded_only": True,
        }

    if not findings:
        return findings, {
            "provider": "rule_based",
            "model": None,
            "executive_summary": rule_summary,
            "fallback_reason": "No findings required AI narrative enrichment.",
            "grounded_only": True,
        }

    model = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL

    evidence_payload = {
        "business_name": business_name,
        "category": category,
        "data_is_demo": is_demo,
        "health_score": summary["health_score"],
        "findings": [
            {
                "id": f["id"],
                "title": f["title"],
                "priority": f["priority"],
                "verified_facts": f["verified_facts"],
                "current_hypotheses": f["possible_explanations"],
                "current_actions": f["recommended_actions"],
            }
            for f in findings[:8]
        ],
    }

    prompt = (
        "You are VyapaarMitra AI Business Detective explaining verified analytics findings "
        "to a small/medium business owner.\n"
        "STRICT RULES:\n"
        "1. Use ONLY the exact facts and numbers inside the supplied JSON.\n"
        "2. NEVER invent, estimate, or add new numbers, percentages, dates, or currency amounts.\n"
        "3. Clearly distinguish possible causes (hypotheses) from verified facts.\n"
        "4. If data_is_demo is true, explicitly note in executive_summary that findings are based on DEMO DATA.\n"
        "5. Return ONLY valid JSON with this exact shape:\n"
        '{"executive_summary": "2-3 concise sentences", '
        '"findings": [{"id": "...", "possible_explanations": ["..."], "recommended_actions": ["..."]}]}\n\n'
        f"SUPPLIED EVIDENCE:\n{json.dumps(evidence_payload)}"
    )

    request_body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
        },
    }

    url = GEMINI_ENDPOINT_TEMPLATE.format(model=model)

    try:
        with httpx.Client(timeout=18.0) as client:
            response = client.post(
                url,
                params={"key": api_key},
                json=request_body,
            )
            response.raise_for_status()
            payload = response.json()

        raw_text = (
            payload["candidates"][0]["content"]["parts"][0]["text"]
        )
        parsed = _extract_json_object(raw_text)

        ai_summary = str(parsed.get("executive_summary", "")).strip() or rule_summary
        by_id = {
            item["id"]: item
            for item in parsed.get("findings", [])
            if isinstance(item, dict) and "id" in item
        }

        enriched: List[Dict[str, Any]] = []
        for f in findings:
            updated = dict(f)
            ai_item = by_id.get(f["id"])
            if ai_item:
                possible = [
                    str(x).strip()
                    for x in ai_item.get("possible_explanations", [])
                    if str(x).strip()
                ]
                actions = [
                    str(x).strip()
                    for x in ai_item.get("recommended_actions", [])
                    if str(x).strip()
                ]
                if possible:
                    updated["possible_explanations"] = possible
                if actions:
                    updated["recommended_actions"] = actions
                updated["explanation_source"] = "gemini"
            enriched.append(updated)

        return enriched, {
            "provider": "gemini",
            "model": model,
            "executive_summary": ai_summary,
            "fallback_reason": None,
            "grounded_only": True,
        }
    except Exception as exc:
        # Never leak API key in error details
        return findings, {
            "provider": "rule_based",
            "model": None,
            "executive_summary": rule_summary,
            "fallback_reason": f"Gemini call unavailable ({type(exc).__name__}); using rule-based explanations.",
            "grounded_only": True,
        }

