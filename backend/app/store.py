"""
SQLite storage for AI Business Detective investigations.

Every record is strictly isolated by `business_id` so one business can never
read or delete another business's investigations.
"""

import json
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional

# Save SQLite file inside the top-level database/ folder (ignored by .gitignore)
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DB_DIR = PROJECT_ROOT / "database"
DB_PATH = DB_DIR / "investigations.db"


def _get_connection() -> sqlite3.Connection:
    DB_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the investigations table if it does not already exist."""
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS investigations (
                investigation_id TEXT PRIMARY KEY,
                business_id TEXT NOT NULL,
                business_name TEXT NOT NULL,
                category TEXT NOT NULL,
                source_filename TEXT NOT NULL,
                is_demo INTEGER NOT NULL DEFAULT 0,
                data_label TEXT NOT NULL,
                created_at TEXT NOT NULL,
                health_score INTEGER NOT NULL,
                total_findings INTEGER NOT NULL,
                critical_count INTEGER NOT NULL,
                high_count INTEGER NOT NULL,
                anomalies_detected INTEGER NOT NULL,
                explanation_provider TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_investigations_business_created
            ON investigations (business_id, created_at DESC)
            """
        )
        conn.commit()


def save_investigation(result: Dict[str, Any]) -> None:
    """Persist a completed investigation scoped to its business_id."""
    init_db()
    summary = result["summary"]
    with _get_connection() as conn:
        conn.execute(
            """
            INSERT INTO investigations (
                investigation_id,
                business_id,
                business_name,
                category,
                source_filename,
                is_demo,
                data_label,
                created_at,
                health_score,
                total_findings,
                critical_count,
                high_count,
                anomalies_detected,
                explanation_provider,
                payload_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                result["investigation_id"],
                result["business_id"],
                result["business_name"],
                result["category"],
                result["source_filename"],
                1 if result.get("is_demo") else 0,
                result["data_label"],
                result["created_at"],
                int(summary["health_score"]),
                int(summary["total_findings"]),
                int(summary["critical_count"]),
                int(summary["high_count"]),
                int(summary["anomalies_detected"]),
                result["ai_explanation"]["provider"],
                json.dumps(result),
            ),
        )
        conn.commit()


def list_investigations(business_id: str, limit: int = 25) -> List[Dict[str, Any]]:
    """Return investigation history strictly for the given business_id."""
    init_db()
    with _get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                investigation_id,
                business_id,
                business_name,
                category,
                source_filename,
                is_demo,
                data_label,
                created_at,
                health_score,
                total_findings,
                critical_count,
                high_count,
                anomalies_detected,
                explanation_provider
            FROM investigations
            WHERE business_id = ?
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (business_id, limit),
        ).fetchall()

    return [
        {
            "investigation_id": row["investigation_id"],
            "business_id": row["business_id"],
            "business_name": row["business_name"],
            "category": row["category"],
            "source_filename": row["source_filename"],
            "is_demo": bool(row["is_demo"]),
            "data_label": row["data_label"],
            "created_at": row["created_at"],
            "health_score": row["health_score"],
            "total_findings": row["total_findings"],
            "critical_count": row["critical_count"],
            "high_count": row["high_count"],
            "anomalies_detected": row["anomalies_detected"],
            "explanation_provider": row["explanation_provider"],
        }
        for row in rows
    ]


def get_investigation(investigation_id: str, business_id: str) -> Optional[Dict[str, Any]]:
    """Fetch a single investigation ONLY if it belongs to business_id."""
    init_db()
    with _get_connection() as conn:
        row = conn.execute(
            """
            SELECT payload_json
            FROM investigations
            WHERE investigation_id = ? AND business_id = ?
            """,
            (investigation_id, business_id),
        ).fetchone()

    if row is None:
        return None
    return json.loads(row["payload_json"])


def delete_investigation(investigation_id: str, business_id: str) -> bool:
    """Delete an investigation ONLY if it belongs to business_id."""
    init_db()
    with _get_connection() as conn:
        cursor = conn.execute(
            """
            DELETE FROM investigations
            WHERE investigation_id = ? AND business_id = ?
            """,
            (investigation_id, business_id),
        )
        conn.commit()
    return cursor.rowcount > 0

