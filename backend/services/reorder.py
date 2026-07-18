import math

from sqlalchemy.orm import Session

from models import Inventory, Product, SupplierProduct
from services.forecast import forecast_demand


def calculate_safety_stock(average_daily_demand: float, lead_time_days: int) -> float:
    """Safety stock buffer using a simplified service-level heuristic."""
    if average_daily_demand <= 0 or lead_time_days <= 0:
        return 0.0
    return round(average_daily_demand * math.sqrt(lead_time_days) * 1.65, 2)


def calculate_reorder_point(
    average_daily_demand: float, lead_time_days: int, safety_stock: float
) -> float:
    return round((average_daily_demand * lead_time_days) + safety_stock, 2)


def get_best_lead_time(db: Session, product_id: str) -> int:
    offers = (
        db.query(SupplierProduct)
        .filter(SupplierProduct.product_id == product_id)
        .all()
    )
    if not offers:
        return 7
    return min(o.lead_time_days for o in offers)


def compute_reorder_analysis(
    db: Session, product: Product, inventory: Inventory | None
) -> dict:
    weekly_forecast, _, _, periods = forecast_demand(db, product.product_id)
    average_daily_demand = round(weekly_forecast / 7, 2) if weekly_forecast else 0.0

    if average_daily_demand == 0 and periods == 0:
        sales_total = sum(s.quantity_sold for s in product.sales)
        if sales_total and product.sales:
            days_span = (
                max(s.sales_date for s in product.sales)
                - min(s.sales_date for s in product.sales)
            ).days or 1
            average_daily_demand = round(sales_total / days_span, 2)

    lead_time_days = get_best_lead_time(db, product.product_id)
    safety_stock = calculate_safety_stock(average_daily_demand, lead_time_days)
    reorder_point = calculate_reorder_point(
        average_daily_demand, lead_time_days, safety_stock
    )

    current_stock = inventory.current_stock if inventory else 0
    needs_reorder = current_stock <= reorder_point
    shortfall = max(0, reorder_point - current_stock)
    recommended_qty = max(int(math.ceil(shortfall)), int(math.ceil(weekly_forecast)))

    if needs_reorder:
        reason = (
            f"Current stock ({current_stock} units) is at or below the calculated "
            f"reorder point ({math.ceil(reorder_point)} units). At an average demand of "
            f"{average_daily_demand} units/day with a {lead_time_days}-day supplier lead time "
            f"and a safety buffer of {math.ceil(safety_stock)} units, stock is projected to run "
            f"out before the next delivery arrives. Ordering {recommended_qty} units now covers "
            f"expected demand through the lead time plus the safety margin."
        )
    else:
        reason = (
            f"Current stock ({current_stock} units) comfortably covers the reorder point "
            f"({math.ceil(reorder_point)} units) given average demand of {average_daily_demand} "
            f"units/day and a {lead_time_days}-day lead time. No action needed yet."
        )

    return {
        "product_id": product.product_id,
        "product_name": product.product_name,
        "current_stock": current_stock,
        "average_daily_demand": average_daily_demand,
        "lead_time_days": lead_time_days,
        "safety_stock": safety_stock,
        "reorder_point": reorder_point,
        "needs_reorder": needs_reorder,
        "recommended_order_quantity": recommended_qty,
        "reason": reason,
    }
