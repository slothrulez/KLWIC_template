# VyapaarMitra AI

**KLWIC Business Analytics Hackathon**  
Theme: Empowering MSMEs through Data-Driven Intelligence

---

## Basic Details

**Team Name:** Datrix

**Team Members:**
- **NIHA N** - Rajadhani Institute of Engineering and Technology
- **PANCHAMI PRADEEP** - Rajadhani Institute of Engineering and Technology
- **VIPIN S B** - Rajadhani Institute of Engineering and Technology

**Hosted Project Link (if available):** *Local prototype ready — deployment link to be added after hosting.*

---

## Project Description

**VyapaarMitra AI** is an AI-powered multi-business analytics and decision-intelligence platform built for Indian MSMEs (Grocery, Bakery, Textile, Restaurant, and Manufacturing). Its signature feature, **AI Business Detective**, automatically investigates uploaded CSV business data using Pandas, statistical anomaly detection, Isolation Forest ML, and optional backend-only Gemini AI explanations to surface hidden problems backed by verifiable evidence and practical actions.

---

## Problem Statement

Small and medium businesses (MSMEs) generate daily sales, expense, customer, and inventory records—often scattered across spreadsheets and billing exports—but rarely have dedicated data analysts or enterprise BI tools to interpret them. As a result, critical issues such as silent **margin squeeze**, **stockout-driven sales drops**, **unusual expense spikes**, **loss-making products**, and **churning customers** go unnoticed until cash flow is already hurt.

---

## Proposed Solution

VyapaarMitra AI turns raw MSME spreadsheets into an automated, plain-language business investigation dashboard:

- **No generic static charts:** Users can upload their own `.csv` business data (or click *Investigate Sample Demo CSV* to run the live engine on explicitly labelled demo data).
- **Evidence-first AI investigation:** Every detected problem strictly separates **Verified Facts** (exact numbers computed in Python) from **Possible Explanations** (hypotheses) and **Recommended Actions**.
- **Anti-hallucination guardrails:** Gemini runs **server-side only** and is explicitly instructed never to invent numbers or overwrite Python-computed facts. When no API key is configured, the engine falls back automatically to deterministic rule-based explanations.
- **Multi-business isolation:** All investigations and reports are scoped strictly by `business_id` inside SQLite.

---

## Key Features

- **AI Business Detective (Signature Engine)**
  - Automatic CSV parsing, column alias recognition (`sales`/`revenue`, `cost`/`expenses`, `order_date`/`date`, `item_name`/`product`, etc.), currency normalization (`₹`, `$`, commas), and validation warnings.
  - Comparable period-over-period analysis (previous vs current window).
  - Cross-metric investigation connecting revenue, expenses, profit margin, product trends, and stock risk simultaneously.
  - Transparent **Business Health Score** (`0–100`) and downloadable **Markdown Investigation Reports** (`.md`).
- **8-Chart Interactive Multi-Chart BI Dashboard**
  1. **Revenue vs Expenses** — Dual line chart (`₹`)
  2. **Profit Margin Analysis** — Percentage trend line with `0%` breakeven line
  3. **Anomaly Detection** — Time-series chart with clickable red anomaly markers & drill-down panel
  4. **Product Performance** — Revenue vs Net Profit bar chart (plus period comparison toggle)
  5. **Expense Breakdown** — Donut chart grouped by real expense categories
  6. **Inventory Risk Matrix** — Stock vs Avg Daily Demand scatter plot with SKU drill-down
  7. **Customer Segmentation (RFM)** — Recency, Frequency & Monetary bubble scatter plot
  8. **Actual vs Predicted Sales** — Baseline trend area chart with 90% residual confidence interval (shown only when sufficient periods exist)
- **Full Multi-Page MSME Analytics Suite**
  - Overview Dashboard, Sales Analytics, Inventory, Customers, Financial Reports, Sales Forecast, AI Business Advisor, and Settings.
  - Dynamic category switching across **Grocery, Bakery, Textile, Restaurant, and Manufacturing**.
  - Date-range filters, search filtering, per-chart CSV export, notifications, and responsive laptop/mobile layouts.
  - Clear **`DEMO DATA`** vs **`UPLOADED DATA`** labelling throughout the interface and reports.

---

## Technical Details

- **Languages:** Python `3.13`, JavaScript (ES2024 / JSX), HTML5, CSS3, SQL
- **Frameworks and Libraries:**
  - **Frontend:** React `19`, Vite `8`, Recharts `3`, Lucide React
  - **Backend:** FastAPI, Uvicorn, Pydantic, `python-multipart`, `python-dotenv`, `httpx`
  - **Data Science & ML:** Pandas, NumPy, SciPy, scikit-learn (`IsolationForest`, `StandardScaler`), joblib
- **Database and Tools:** SQLite (`database/investigations.db`, parameterized queries isolated by `business_id`), Git, `oxlint`, optional Google Gemini API (server-side only via REST)

### System Architecture

```text
+-----------------------+        HTTP / JSON (/api)        +----------------------------+
|                       | -------------------------------> |                            |
|   React + Vite UI     |                                  |     FastAPI Backend        |
|   (Recharts + Lucide) | <------------------------------- |     backend/app/           |
|   frontend/           |      Charts, Findings, Reports   |                            |
+-----------------------+                                  +-------------+--------------+
                                                                         |
                              +------------------------------------------+----------------------------------+
                              |                                          |                                  |
                              v                                          v                                  v
              +---------------+---------------+          +---------------+---------------+   +--------------+--------------+
              |  AI Business Detective Engine |          |        SQLite Storage         |   |  Gemini API (Optional,      |
              |  Pandas + Z-Score / IQR +     |          |   database/investigations.db  |   |  Backend-Only + Grounded)   |
              |  IsolationForest + Cross-     |          |   Strictly isolated by        |   |  Auto rule-based fallback   |
              |  Metric Rules + Baseline CI   |          |   business_id                 |   |  if key is unavailable      |
              +-------------------------------+          +-------------------------------+   +-----------------------------+
```

**Data Flow:**
1. User uploads a CSV (or selects the clearly labelled Sample Demo CSV) from the React dashboard.
2. FastAPI validates file type, size (`≤ 5 MB`), headers, numeric values, and `business_id`.
3. `detective_engine.py` runs Pandas cleaning, equal-length period comparisons, Z-score/IQR checks, multivariate `IsolationForest` (when ≥ 12 periods & ≥ 2 varying metrics exist), cross-metric correlation checks, and chart payload aggregation.
4. `gemini_explainer.py` optionally sends **structured verified JSON** to Gemini (backend-only) to polish hypotheses and action summaries—never modifying factual numbers—or uses deterministic rule-based text if unconfigured.
5. Results are persisted in SQLite scoped by `business_id`, rendered across the 8 interactive Recharts visualizations, and exportable as CSV or Markdown reports.

---

## Data Analytics and AI

- **Dataset:**
  - Supports **user-uploaded MSME CSV exports** with flexible column alias recognition (`date`, `revenue`, `expenses`, `profit`, `orders`, `product`, `customer`, `expense_category`, `quantity`, `stock`, `reorder_level`).
  - For quick demonstration without exposing real customer data, the app includes an explicitly labelled **synthetic `DEMO DATA` generator** (`backend/app/demo_csv.py` and `frontend/src/data/demoData.js`) covering Grocery, Bakery, Textile, Restaurant, and Manufacturing scenarios.
- **Data Analysis:**
  - Automated currency/number cleaning (`₹`, `$`, commas), invalid date detection, missing value reporting, and completeness scoring (`0–100%`).
  - Equal-length **previous vs current period** comparison for revenue, expenses, net profit, margin percentage, and product performance.
  - True **RFM (Recency, Frequency, Monetary)** customer computation when `customer` and `date` columns exist (skipped honestly when absent).
  - **Inventory Risk Matrix** computing average daily demand and estimated days of cover (`stock / daily_demand`).
- **AI and Forecasting:**
  - **Statistical Anomaly Detection:** Z-score (`|z| >= 2.1`) and IQR fence (`Q1 - 1.5*IQR`, `Q3 + 1.5*IQR`) when ≥ 7 periods exist.
  - **Machine Learning Anomaly Detection:** Multivariate **Isolation Forest** (`scikit-learn`) standardized via `StandardScaler` when ≥ 12 periods and ≥ 2 varying numeric features exist; gracefully skipped otherwise with an explicit explanation.
  - **Forecasting:** Transparent **linear-trend statistical baseline with ±90% residual error band** computed only when ≥ 14 daily revenue periods exist (explicitly labelled *not a trained ML forecast*).
  - **Verification:** Backend API suite tested across all 5 MSME categories, messy UTF-8 `₹` CSVs, short/incomplete CSV guardrails, invalid file uploads (`400`/`422`), cross-business isolation (`404`), and Gemini network-failure fallback.
- **Insights and Recommendations:**
  - Automatically identifies **Margin Squeeze**, **Possible Stockout-Driven Sales Drops**, **Demand Surge Depletion Risk**, **Profit Falling Despite Revenue Growth**, **Expense Spikes**, **Slow-Moving Overstock**, and **Daily Anomalies**—always separating verified facts from hypotheses and providing concrete MSME next steps.

---

## Business Impact

- **Faster, Evidence-Based Decisions:** MSME owners spot profit leaks, vendor cost inflation, and imminent stockouts in seconds instead of manually scanning spreadsheets.
- **Cost & Wastage Reduction:** Early expense anomaly flags and slow-moving stock alerts protect working capital and reduce dead inventory.
- **Revenue Protection:** Cross-metric linking of falling sales + low stock prevents lost revenue caused by preventable stockouts.
- **Feasibility & Scalability:** Built on lightweight open-source tools (React, FastAPI, Pandas, scikit-learn, SQLite) with zero mandatory paid APIs (rule-based fallback built in), making it affordable for single-shop MSMEs and straightforward to scale to PostgreSQL, cloud hosting, Excel imports, and multi-user authentication.

---

## Installation and Setup

### Prerequisites
- **Python 3.10+** (tested on Python `3.13`)
- **Node.js 18+** and **npm**

### Installation

**1. Clone the repository:**
```bash
git clone <your-github-repo-url>
cd VYAAPAARMITRA_AI
```

**2. Set up the Backend (FastAPI + ML):**
```bash
cd backend
python -m venv venv
```

Activate virtual environment:
- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

Install backend dependencies:
```bash
pip install -r requirements.txt
```

**3. Set up the Frontend (React + Vite):**
```bash
cd ../frontend
npm install
```

### Run

**Terminal 1 — Start Backend:**
```bash
cd backend
# Activate venv first if not active
uvicorn app.main:app --reload
```
- Backend Health Check: `http://127.0.0.1:8000/health`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

**Terminal 2 — Start Frontend:**
```bash
cd frontend
npm run dev
```
- Open the app at: `http://localhost:5173`

### Optional Configuration (Gemini Explanations)
- Copy `backend/.env.example` to `backend/.env` and add your server-side key:
  ```env
  GEMINI_API_KEY=your_key_here
  GEMINI_MODEL=gemini-2.5-flash
  ```
- **Never commit `.env` or expose API keys to the frontend.** If `GEMINI_API_KEY` is omitted, AI Business Detective automatically runs with grounded rule-based explanations.

### Sample Data Instructions
- Open **AI Business Detective** in the sidebar and click **Investigate Sample Demo CSV** (or click **Sample CSV Template** to download a labelled demo CSV you can inspect and re-upload).

---

## Screenshots

![VyapaarMitra AI Overview Dashboard](screenshots/dashboard.png)  
*Overview dashboard with dark navy SaaS sidebar, category selector (Grocery/Bakery/Textile/Restaurant/Manufacturing), KPI cards, revenue & sales trend, product performance bar chart, recent transactions, and AI insight card (clearly labelled Demo Data).*

![AI Business Detective Multi-Chart Suite (Charts 1-4)](screenshots/feature.png)  
*AI Business Detective powered by the live FastAPI + Pandas + Isolation Forest backend showing Revenue vs Expenses, Profit Margin Analysis with breakeven line, Anomaly Detection with clickable red markers, and Product Performance (Revenue vs Profit).*

![AI Business Detective Multi-Chart Suite (Charts 5-8)](screenshots/detective_charts_bottom.png)  
*Lower section of the 8-chart BI suite displaying Expense Breakdown donut chart, Inventory Risk Matrix (Stock vs Avg Daily Demand), Customer Segmentation RFM scatter plot, and Actual vs Predicted Sales with 90% baseline confidence band.*

![AI Business Detective Findings — Facts vs Hypotheses](screenshots/detective_findings.png)  
*Priority-ranked cross-metric findings separating Verified Facts (Python-computed evidence), Possible Explanations (hypotheses), and Recommended Actions.*

![Sales Analytics Page](screenshots/sales_analytics.png)  
*Sales Analytics view featuring order KPIs, revenue trajectory, top products, and sales channel mix.*

---

## Project Demo

![VyapaarMitra AI Project Demo Preview](demo/vyapaarmitra_ai_demo.gif)

- **Watch / Download Full 720p HD Demo Video (~29s):** [demo/vyapaarmitra_ai_demo.webm](demo/vyapaarmitra_ai_demo.webm)
- *(Shows the live Overview Dashboard, Sales Analytics, AI Business Detective running on sample DEMO DATA across all 8 charts, and Evidence-First cross-metric findings.)*

---

## Team Contributions

- **NIHA N** *(Rajadhani Institute of Engineering and Technology)* — Problem research, MSME dataset schema design, business analytics requirements, cross-metric insight validation, and documentation/presentation.
- **PANCHAMI PRADEEP** *(Rajadhani Institute of Engineering and Technology)* — UI/UX design refinement, responsive dashboard layouts, multi-chart visualization planning, testing across business categories, and report/demo preparation.
- **VIPIN S B** *(Rajadhani Institute of Engineering and Technology)* — Full-stack architecture, FastAPI backend & SQLite isolation (`business_id`), Pandas/Isolation Forest AI Business Detective engine, Gemini backend integration with fallback, and React + Recharts frontend implementation.

---
Built at the KLWIC Business Analytics Hackathon.
