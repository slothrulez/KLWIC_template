# Dataset Sources

Use this file to track every dataset added to **VyapaarMitra AI**, including where it came from, its license, and which business domain it supports.

> **Status:** No datasets have been downloaded or added yet. Add entries to the table below as you source datasets.

---

## Dataset Registry

| Dataset ID | Name | Business Domain | Source / URL | License | Local Path (`ml/data/...`) | Date Added | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| *(Pending)* | — | — | — | — | — | — | — |

---

## Folder Guidelines

- **`ml/data/raw/`**: Place original downloaded files here. Never modify raw files directly.
- **`ml/data/processed/`**: Store cleaned versions of individual datasets.
- **`ml/data/synthetic/`**: Store any synthetically generated datasets (clearly marked as synthetic).
- **`ml/data/unified/`**: Store merged datasets that follow the common schema defined in `docs/data_dictionary.md`.

---

## Checklist Before Adding a Dataset

1. Confirm the license permits your intended use (learning, research, or commercial).
2. Record the exact source URL and download date in the table above.
3. Place the untouched file inside `ml/data/raw/`.
4. Document the columns and data types in `docs/data_dictionary.md`.

