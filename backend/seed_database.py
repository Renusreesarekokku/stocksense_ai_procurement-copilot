"""
Seed the SQLite database from CSV files in ../data/
Run: python seed_database.py
"""

import csv
from datetime import datetime
from pathlib import Path

from database import Base, SessionLocal, engine
from models import (
    Inventory,
    Product,
    PurchaseOrder,
    Sale,
    Supplier,
    SupplierProduct,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def parse_date(value: str):
    return datetime.strptime(value.strip(), "%Y-%m-%d").date()


def load_csv(filename: str) -> list[dict]:
    path = DATA_DIR / filename
    with path.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        for row in load_csv("products.csv"):
            db.add(
                Product(
                    product_id=row["product_id"],
                    product_name=row["product_name"],
                    category=row["category"],
                    unit=row["unit"],
                    cost_price=float(row["cost_price"]),
                )
            )

        for row in load_csv("suppliers.csv"):
            db.add(
                Supplier(
                    supplier_id=row["supplier_id"],
                    supplier_name=row["supplier_name"],
                )
            )

        for row in load_csv("inventory.csv"):
            db.add(
                Inventory(
                    inventory_id=row["inventory_id"],
                    product_id=row["product_id"],
                    current_stock=int(row["current_stock"]),
                    last_stock_updation=parse_date(row["last_stock_updation"]),
                )
            )

        for row in load_csv("sales_history.csv"):
            db.add(
                Sale(
                    sales_id=row["sales_id"],
                    sales_date=parse_date(row["sales_date"]),
                    product_id=row["product_id"],
                    quantity_sold=int(row["quantity_sold"]),
                )
            )

        for row in load_csv("supplier_products.csv"):
            db.add(
                SupplierProduct(
                    supplier_id=row["supplier_id"],
                    product_id=row["product_id"],
                    supplier_price=float(row["supplier_price"]),
                    lead_time_days=int(row["lead_time_days"]),
                    reliability=float(row["reliability"]),
                )
            )

        for row in load_csv("purchase_orders.csv"):
            db.add(
                PurchaseOrder(
                    purchase_order_id=row["purchase_order_id"],
                    supplier_id=row["supplier_id"],
                    product_id=row["product_id"],
                    order_date=parse_date(row["order_date"]),
                    quantity=int(row["quantity"]),
                    expected_delivery=parse_date(row["expected_delivery"]),
                    status=row["status"],
                )
            )

        db.commit()
        print(f"Database seeded successfully at {engine.url}")
        print(f"  Products: {db.query(Product).count()}")
        print(f"  Suppliers: {db.query(Supplier).count()}")
        print(f"  Inventory records: {db.query(Inventory).count()}")
        print(f"  Sales records: {db.query(Sale).count()}")
        print(f"  Supplier offers: {db.query(SupplierProduct).count()}")
        print(f"  Purchase orders: {db.query(PurchaseOrder).count()}")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
