from collections import defaultdict
from datetime import date, timedelta

from sqlalchemy.orm import Session

from models import Sale


def aggregate_weekly_demand(db: Session, product_id: str, weeks: int = 8) -> list[float]:
    """Aggregate sales into weekly demand buckets (most recent last)."""
    sales = (
        db.query(Sale)
        .filter(Sale.product_id == product_id)
        .order_by(Sale.sales_date.asc())
        .all()
    )
    if not sales:
        return []

    end_date = max(s.sales_date for s in sales)
    start_date = end_date - timedelta(weeks=weeks)
    weekly: dict[date, float] = defaultdict(float)

    for sale in sales:
        if sale.sales_date >= start_date:
            week_start = sale.sales_date - timedelta(days=sale.sales_date.weekday())
            weekly[week_start] += sale.quantity_sold

    if not weekly:
        return []

    sorted_weeks = sorted(weekly.keys())
    return [weekly[w] for w in sorted_weeks[-weeks:]]


def weighted_moving_average(
    values: list[float], weights: list[float] | None = None
) -> tuple[float, list[float]]:
    """
    Compute WMA where the most recent period receives the highest weight.
    Returns (forecast, weights_used).
    """
    if not values:
        return 0.0, []

    n = len(values)
    if weights is None:
        weights = list(range(1, n + 1))
    else:
        weights = weights[-n:]

    total_weight = sum(weights)
    if total_weight == 0:
        return 0.0, weights

    forecast = sum(v * w for v, w in zip(values, weights)) / total_weight
    return round(forecast, 2), weights


def forecast_demand(
    db: Session, product_id: str, periods: int = 4
) -> tuple[float, list[float], list[float], int]:
    """Return forecast, weights, historical demand, and periods used."""
    historical = aggregate_weekly_demand(db, product_id, weeks=periods)
    if not historical:
        return 0.0, [], [], 0

    weights = list(range(1, len(historical) + 1))
    forecast, used_weights = weighted_moving_average(historical, weights)
    return forecast, used_weights, historical, len(historical)
