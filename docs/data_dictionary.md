# Data Dictionary

Use this file to define every table, file, and column used across **VyapaarMitra AI** — especially for unified datasets in `ml/data/unified/` and database tables in `database/`.

> **Status:** Draft template. No datasets or fake business records have been added yet. Update the tables below as you inspect your actual datasets and finalize your unified schema.

---

## Planned Core Entities

Below are the suggested sections to fill in once your datasets are selected:

### 1. Businesses (`businesses`)
*(Metadata describing each small or medium business supported by the platform.)*

| Column Name | Data Type | Required | Description | Example / Notes |
| --- | --- | --- | --- | --- |
| *(To be defined)* | — | — | — | — |

### 2. Sales / Transactions (`transactions`)
*(Line-item or invoice-level sales records for forecasting and revenue analysis.)*

| Column Name | Data Type | Required | Description | Example / Notes |
| --- | --- | --- | --- | --- |
| *(To be defined)* | — | — | — | — |

### 3. Customers (`customers`)
*(Customer attributes for segmentation, repeat-purchase, and churn analysis.)*

| Column Name | Data Type | Required | Description | Example / Notes |
| --- | --- | --- | --- | --- |
| *(To be defined)* | — | — | — | — |

### 4. Inventory / Products (`inventory`)
*(Product catalog, stock levels, supplier lead times, and reorder metrics.)*

| Column Name | Data Type | Required | Description | Example / Notes |
| --- | --- | --- | --- | --- |
| *(To be defined)* | — | — | — | — |

### 5. Finance / Expenses (`finance`)
*(Operating expenses, cash inflows/outflows, and profitability tracking.)*

| Column Name | Data Type | Required | Description | Example / Notes |
| --- | --- | --- | --- | --- |
| *(To be defined)* | — | — | — | — |

---

## Naming Conventions (Recommended)

- Use `snake_case` for all column names (e.g., `transaction_date`, `unit_price`).
- Store dates in ISO 8601 format (`YYYY-MM-DD`).
- Include a `business_id` column in unified tables to support multi-business separation.
- Document currency units and missing-value handling rules for each column.

