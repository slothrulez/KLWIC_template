# VyapaarMitra AI — System Architecture

> This document gives a beginner-friendly overview of how VyapaarMitra AI is structured and how its parts will work together.

---

## High-Level Architecture

```text
+-------------------+        HTTP / JSON         +------------------------+
|                   | -------------------------> |                        |
|     Frontend      |                            |    Backend (FastAPI)   |
|  (Web Dashboard)  | <------------------------- |    backend/app/        |
|    frontend/      |        API Responses       |                        |
+-------------------+                            +-----------+------------+
                                                             |
                                   +-------------------------+-------------------------+
                                   |                                                   |
                                   v                                                   v
                      +------------+------------+                         +------------+------------+
                      |                         |                         |                         |
                      |        Database         |                         |   ML & Analytics Layer  |
                      |       database/         | <---------------------> |          ml/            |
                      |  (Business & App Data)  |    Training & Scoring   |  (Models & Pipelines)   |
                      +-------------------------+                         +-------------------------+
```

---

## Main Components

### 1. Frontend (`frontend/`)
- Displays dashboards, charts, reports, and business insights.
- Communicates with the backend strictly through REST API endpoints.
- Allows SMB owners to switch between or manage multiple businesses.

### 2. Backend (`backend/`)
- Built with **FastAPI** (Python).
- Entry point is `backend/app/main.py`.
- Handles API requests, validates input data, connects to the database, and serves predictions/insights from the ML layer.
- Current starter endpoints:
  - `GET /` — Welcome / API status message.
  - `GET /health` — Service health check.

### 3. Machine Learning & Analytics (`ml/`)
Organizes data handling and modeling into modular stages:
1. **Data (`ml/data/`)**: Stores raw, processed, synthetic, and unified datasets.
2. **Notebooks (`ml/notebooks/`)**: Space for exploratory data analysis (EDA) and prototyping.
3. **Preprocessing (`ml/preprocessing/`)**: Reusable scripts for cleaning and unifying data.
4. **Domain Modules**:
   - `ml/forecasting/` — Sales and demand forecasting.
   - `ml/customer_analysis/` — Customer segmentation, retention, and lifetime value.
   - `ml/inventory/` — Stock levels, reorder points, and slow-moving item detection.
   - `ml/finance/` — Revenue, expenses, profit margins, and cash flow analytics.
5. **Saved Models (`ml/saved_models/`)**: Stores trained model artifacts so the backend can load them for predictions without retraining.

### 4. Database (`database/`)
- Will store schema definitions, SQL scripts, and migration files.
- Keeps persistent business, user, transaction, and analytics records.

### 5. Documentation (`docs/`)
- Holds architecture diagrams, dataset source records, and data dictionary definitions.

---

## Planned Data Flow

1. **Data Ingestion:** Raw datasets are placed in `ml/data/raw/` (or ingested from businesses later).
2. **Cleaning & Unification:** Scripts in `ml/preprocessing/` clean data into `ml/data/processed/` and merge compatible schemas into `ml/data/unified/`.
3. **Model Training:** Domain modules train models using unified datasets and save artifacts to `ml/saved_models/`.
4. **API Serving:** FastAPI loads saved models and queries the database to return structured insights.
5. **Visualization:** The frontend fetches JSON responses from the API and renders charts and summaries for users.

