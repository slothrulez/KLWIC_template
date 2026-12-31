"""
FastAPI endpoints for the VyapaarMitra AI Business Detective engine.

All saved investigations are strictly scoped by `business_id`.
"""

import re
from typing import List

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import PlainTextResponse, Response

from ..demo_csv import build_demo_csv_bytes
from ..detective_engine import render_markdown_report, run_investigation
from ..gemini_explainer import is_gemini_configured
from ..schemas import (
    DetectiveStatusResponse,
    InvestigationHistoryItem,
    InvestigationResult,
)
from ..store import (
    delete_investigation,
    get_investigation,
    list_investigations,
    save_investigation,
)

router = APIRouter(prefix="/api/detective", tags=["AI Business Detective"])

MAX_UPLOAD_MB = 5
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024
BUSINESS_ID_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{1,64}$")


def _validate_business_id(business_id: str) -> str:
    cleaned = (business_id or "").strip()
    if not BUSINESS_ID_PATTERN.match(cleaned):
        raise HTTPException(
            status_code=400,
            detail="Invalid business_id. Use 1-64 characters: letters, numbers, '-' or '_'.",
        )
    return cleaned


@router.get("/status", response_model=DetectiveStatusResponse)
def get_detective_status():
    """Health/capability check (never exposes API keys)."""
    configured = is_gemini_configured()
    return {
        "status": "ready",
        "gemini_configured": configured,
        "explanation_mode": "gemini_with_rule_fallback" if configured else "rule_based_only",
        "isolation_forest_available": True,
        "storage": "sqlite",
        "max_upload_mb": MAX_UPLOAD_MB,
    }


@router.get("/template-csv")
def download_template_csv(category: str = Query(default="Grocery")):
    """Download an explicitly labelled DEMO CSV template to inspect or re-upload."""
    csv_bytes, filename = build_demo_csv_bytes(category)
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/investigate", response_model=InvestigationResult)
async def start_investigation(
    business_id: str = Form(...),
    business_name: str = Form(default="Unnamed Business"),
    category: str = Form(default="Grocery"),
    is_demo: bool = Form(default=False),
    file: UploadFile = File(...),
):
    """Upload a CSV file and run a full AI Business Detective investigation."""
    safe_business_id = _validate_business_id(business_id)
    filename = (file.filename or "upload.csv").strip()

    if not filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Only .csv files are supported right now. Please upload a valid CSV export.",
        )

    csv_bytes = await file.read()
    if len(csv_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds the {MAX_UPLOAD_MB} MB upload limit.",
        )

    try:
        result = run_investigation(
            csv_bytes=csv_bytes,
            business_id=safe_business_id,
            business_name=business_name.strip() or safe_business_id,
            category=category.strip() or "General",
            source_filename=filename,
            is_demo=is_demo,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Investigation failed unexpectedly ({type(exc).__name__}).",
        ) from exc

    save_investigation(result)
    return result


@router.post("/investigate-demo", response_model=InvestigationResult)
def run_demo_investigation(
    business_id: str = Query(default="demo-grocery"),
    business_name: str = Query(default="VyapaarMitra Demo Business"),
    category: str = Query(default="Grocery"),
):
    """
    Run the REAL Pandas + Statistical + IsolationForest investigation engine on
    an in-memory, explicitly labelled DEMO CSV dataset for quick testing.
    """
    safe_business_id = _validate_business_id(business_id)
    csv_bytes, filename = build_demo_csv_bytes(category)

    result = run_investigation(
        csv_bytes=csv_bytes,
        business_id=safe_business_id,
        business_name=f"{business_name.strip()} (Demo)",
        category=category.strip() or "Grocery",
        source_filename=filename,
        is_demo=True,
    )
    save_investigation(result)
    return result


@router.get("/investigations", response_model=List[InvestigationHistoryItem])
def get_investigation_history(
    business_id: str = Query(...),
    limit: int = Query(default=25, ge=1, le=100),
):
    """List past investigations strictly for the requested business_id."""
    safe_business_id = _validate_business_id(business_id)
    return list_investigations(safe_business_id, limit=limit)


@router.get("/investigations/{investigation_id}", response_model=InvestigationResult)
def get_single_investigation(
    investigation_id: str,
    business_id: str = Query(...),
):
    """Retrieve a saved investigation owned by business_id."""
    safe_business_id = _validate_business_id(business_id)
    record = get_investigation(investigation_id, safe_business_id)
    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Investigation not found for this business_id.",
        )
    return record


@router.get("/investigations/{investigation_id}/report")
def get_investigation_report(
    investigation_id: str,
    business_id: str = Query(...),
):
    """Generate and return a structured Markdown investigation report."""
    safe_business_id = _validate_business_id(business_id)
    record = get_investigation(investigation_id, safe_business_id)
    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Investigation not found for this business_id.",
        )

    markdown = render_markdown_report(record)
    report_filename = f"VyapaarMitra_{investigation_id}_Report.md"
    return PlainTextResponse(
        content=markdown,
        media_type="text/markdown; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{report_filename}"'},
    )


@router.delete("/investigations/{investigation_id}")
def remove_investigation(
    investigation_id: str,
    business_id: str = Query(...),
):
    """Delete a saved investigation owned by business_id."""
    safe_business_id = _validate_business_id(business_id)
    deleted = delete_investigation(investigation_id, safe_business_id)
    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Investigation not found for this business_id.",
        )
    return {"deleted": True, "investigation_id": investigation_id, "business_id": safe_business_id}

