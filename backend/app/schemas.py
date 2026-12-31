"""
Pydantic schemas for AI Business Detective API responses.
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ComparisonMetric(BaseModel):
    metric: str
    previous: Optional[float] = None
    current: Optional[float] = None
    change_pct: Optional[float] = None
    unit: str = "currency"


class Finding(BaseModel):
    id: str
    title: str
    category: str  # cross_metric | revenue | expenses | margin | product | inventory | anomaly
    priority: str  # critical | high | medium | low
    confidence: str  # high | medium | low
    is_cross_metric: bool = False
    verified_facts: List[str] = Field(default_factory=list)
    possible_explanations: List[str] = Field(default_factory=list)
    recommended_actions: List[str] = Field(default_factory=list)
    metrics: Dict[str, Any] = Field(default_factory=dict)
    comparison: Optional[ComparisonMetric] = None
    explanation_source: str = "rule_based"  # gemini | rule_based


class DataQuality(BaseModel):
    rows_received: int
    rows_used: int
    rows_dropped: int
    columns_detected: List[str] = Field(default_factory=list)
    available_signals: List[str] = Field(default_factory=list)
    date_start: Optional[str] = None
    date_end: Optional[str] = None
    unique_periods: int = 0
    isolation_forest_used: bool = False
    isolation_forest_note: str = ""
    completeness_score: int = 0
    completeness_label: str = "Limited"
    warnings: List[str] = Field(default_factory=list)


class AiExplanationMeta(BaseModel):
    provider: str  # gemini | rule_based
    model: Optional[str] = None
    executive_summary: str
    fallback_reason: Optional[str] = None
    grounded_only: bool = True


class InvestigationSummary(BaseModel):
    health_score: int
    total_findings: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    cross_metric_count: int
    anomalies_detected: int
    current_period_label: Optional[str] = None
    previous_period_label: Optional[str] = None
    kpis: Dict[str, Any] = Field(default_factory=dict)


class InvestigationResult(BaseModel):
    investigation_id: str
    business_id: str
    business_name: str
    category: str
    source_filename: str
    is_demo: bool = False
    data_label: str = "UPLOADED DATA"
    created_at: str
    summary: InvestigationSummary
    data_quality: DataQuality
    ai_explanation: AiExplanationMeta
    findings: List[Finding] = Field(default_factory=list)
    charts: Dict[str, Any] = Field(default_factory=dict)


class InvestigationHistoryItem(BaseModel):
    investigation_id: str
    business_id: str
    business_name: str
    category: str
    source_filename: str
    is_demo: bool
    data_label: str
    created_at: str
    health_score: int
    total_findings: int
    critical_count: int
    high_count: int
    anomalies_detected: int
    explanation_provider: str


class DetectiveStatusResponse(BaseModel):
    status: str
    gemini_configured: bool
    explanation_mode: str
    isolation_forest_available: bool
    storage: str
    max_upload_mb: int

