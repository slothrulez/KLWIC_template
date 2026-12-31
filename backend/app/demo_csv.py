"""
Explicitly labelled DEMO CSV generator for testing the real AI Business Detective
engine without requiring a user to prepare a CSV first.

IMPORTANT: Every dataset generated here is fictional DEMO DATA for testing and
demonstration only — never real business data.
"""

import io
from datetime import date, timedelta
import pandas as pd

CATEGORY_PROFILES = {
    "Grocery": {
        "products": [
            ("Basmati Rice 5kg", 620, 440, 42, 30, 8, "Inventory Purchase"),
            ("Sunflower Oil 1L", 165, 132, 6, 40, 14, "Inventory Purchase"),  # low stock
            ("Toor Dal 1kg", 155, 118, 38, 25, 9, "Inventory Purchase"),
            ("Organic Jaggery 1kg", 110, 78, 4, 25, 7, "Logistics & Packaging"),  # critical
            ("Atta 10kg", 460, 355, 14, 30, 6, "Wholesale Restock"),
        ],
        "customers": [
            "Aarav Kulkarni", "Meera Joshi", "Rohan Deshmukh", "Sunita Patil",
            "Kiran Shah", "Neha Verma", "Vikram Nair", "Priya Iyer",
            "Anil Pawar", "Pooja Nair", "Siddharth Rao", "Kavita Menon",
        ],
        "base_expense_extra": 2800,
    },
    "Bakery": {
        "products": [
            ("Custom Truffle Cake", 1450, 780, 14, 12, 4, "Dairy & Ingredients"),
            ("Dark Chocolate Couverture", 680, 490, 3, 18, 5, "Dairy & Ingredients"),
            ("Sourdough Bread", 220, 115, 28, 20, 10, "Flour & Yeast"),
            ("Butter Croissants", 140, 78, 8, 25, 12, "Dairy & Ingredients"),
            ("Cookie Gift Box", 480, 290, 32, 18, 6, "Logistics & Packaging"),
        ],
        "customers": [
            "Ananya Rao", "Devansh Mehta", "Kavya Sharma", "Siddharth Menon",
            "Ritu Kapoor", "Arjun Shetty", "Manish Gupta", "Tanya Bose",
            "Nikhil Jain", "Diya Nair",
        ],
        "base_expense_extra": 1950,
    },
    "Textile": {
        "products": [
            ("Cotton Sarees", 1850, 1210, 22, 18, 5, "Fabric & Mill Lots"),
            ("Handloom Cotton Roll", 4200, 3080, 4, 20, 3, "Fabric & Mill Lots"),
            ("Silk Dress Sets", 3200, 2150, 11, 15, 3, "Dyeing & Finishing"),
            ("Zari Thread Spools", 640, 450, 5, 28, 6, "Dyeing & Finishing"),
            ("Printed Dupattas", 450, 270, 96, 30, 4, "Logistics & Packaging"),
        ],
        "customers": [
            "Nakshatra Boutique", "Kala Mandir Trends", "Sneha Desai", "Harish Parekh",
            "Pooja Trivedi", "Savera Garments", "Classic Weaves Co", "Nidhi Creations",
        ],
        "base_expense_extra": 4200,
    },
    "Restaurant": {
        "products": [
            ("Royal Thali Combo", 340, 175, 45, 25, 16, "Food & Produce"),
            ("Fresh Paneer Specials", 320, 195, 5, 22, 14, "Food & Produce"),
            ("Biryani Bowls", 380, 210, 36, 20, 13, "Food & Produce"),
            ("Tandoori Starters", 410, 235, 14, 20, 10, "Gas & Utilities"),
            ("Dessert Platters", 260, 140, 88, 20, 3, "Logistics & Packaging"),
        ],
        "customers": [
            "Corporate Table #11", "Kabir Malhotra", "Rhea Sengupta", "Simran Kaur",
            "Aditya Jain", "Deepak Sharma", "Isha Tiwari", "Rohan Bhat",
            "Tanvi Joshi", "Varun Kapoor",
        ],
        "base_expense_extra": 3500,
    },
    "Manufacturing": {
        "products": [
            ("CNC Brass Valves", 680, 420, 420, 200, 18, "Raw Metals & Alloy"),
            ("SS-304 Steel Rod", 1900, 1420, 90, 320, 10, "Raw Metals & Alloy"),
            ("Steel Brackets", 240, 155, 680, 250, 20, "Raw Metals & Alloy"),
            ("CNC Coolant Drums", 4500, 3300, 1, 5, 2, "Tooling & Utilities"),
            ("Custom Fasteners", 95, 68, 2400, 500, 12, "Logistics & Packaging"),
        ],
        "customers": [
            "Apex Pumps India", "Southern Agro Tech", "Deccan Motors", "Metro Hardware",
            "Kaveri Industrial", "Prime Engg Tools", "Omega Fittings", "Vertex Fluid Sys",
        ],
        "base_expense_extra": 6400,
    },
}


def build_demo_csv_bytes(category: str = "Grocery") -> tuple[bytes, str]:
    """
    Build a 28-day realistic multi-product CSV containing deliberate patterns
    (margin squeeze, expense spike, product slowdown, inventory risk, customer
    RFM spread, expense categories, and isolated anomaly days) so the backend
    engine genuinely discovers them across all 8 dashboard charts.
    """
    safe_category = category if category in CATEGORY_PROFILES else "Grocery"
    profile = CATEGORY_PROFILES[safe_category]
    customers = profile["customers"]
    start = date.today() - timedelta(days=27)

    rows = []
    for day_idx in range(28):
        current_day = start + timedelta(days=day_idx)
        is_recent_half = day_idx >= 14
        is_weekend = current_day.weekday() >= 5

        for p_idx, (product, price, unit_cost, end_stock, reorder, base_qty, exp_cat) in enumerate(
            profile["products"]
        ):
            wave = ((day_idx * 7 + p_idx * 3) % 5) - 2
            qty = max(1, base_qty + (2 if is_weekend else 0) + wave // 2)

            # Inject deliberate patterns in recent 14-day window
            if is_recent_half and p_idx == 1:
                qty = max(1, int(round(qty * 0.48)))
            if is_recent_half and p_idx == 0:
                qty = int(round(qty * 1.14))

            revenue = round(qty * price, 2)
            cost_multiplier = 1.24 if is_recent_half else 1.0
            expense = round(qty * unit_cost * cost_multiplier, 2)
            row_exp_cat = exp_cat

            if p_idx == 0:
                overhead = profile["base_expense_extra"] * (1.28 if is_recent_half else 1.0)
                if day_idx == 22:
                    overhead *= 3.4
                    row_exp_cat = "Emergency & Maintenance"
                elif day_idx % 4 == 0:
                    row_exp_cat = "Staff & Payroll"
                elif day_idx % 4 == 1:
                    row_exp_cat = "Rent & Utilities"
                expense = round(expense + overhead, 2)

            if day_idx == 18 and p_idx == 0:
                qty = qty * 3
                revenue = round(qty * price, 2)
                expense = round(expense + qty * unit_cost * 0.75, 2)

            days_left = 27 - day_idx
            stock = int(round(end_stock + days_left * (0.4 if p_idx in (1, 3) else 0.15)))

            # Assign customers unevenly so RFM plot shows realistic Champions / Regular / At-Risk clusters
            if day_idx > 20 and (p_idx + day_idx) % 5 == 0:
                cust_idx = (p_idx + day_idx) % max(2, len(customers) // 2)
            elif day_idx < 10 and p_idx == 4:
                cust_idx = len(customers) - 1  # lapsed customer -> high recency
            else:
                cust_idx = (day_idx * 3 + p_idx) % (len(customers) - 1)

            rows.append(
                {
                    "date": current_day.isoformat(),
                    "product": product,
                    "customer": customers[cust_idx],
                    "expense_category": row_exp_cat,
                    "revenue": revenue,
                    "expenses": expense,
                    "orders": max(1, qty // 2 if qty > 2 else 1),
                    "quantity": qty,
                    "stock": stock,
                    "reorder_level": reorder,
                }
            )

    df = pd.DataFrame(rows)
    buffer = io.StringIO()
    df.to_csv(buffer, index=False)
    filename = f"DEMO_{safe_category.lower()}_28days.csv"
    return buffer.getvalue().encode("utf-8"), filename
