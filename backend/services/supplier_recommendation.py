from sqlalchemy.orm import Session

from models import Supplier, SupplierProduct


def normalize(values: list[float], higher_is_better: bool) -> list[float]:
    if not values:
        return []
    min_v, max_v = min(values), max(values)
    if min_v == max_v:
        return [1.0] * len(values)

    normalized = []
    for v in values:
        if higher_is_better:
            normalized.append((v - min_v) / (max_v - min_v))
        else:
            normalized.append((max_v - v) / (max_v - min_v))
    return normalized


def recommend_suppliers(
    db: Session,
    product_id: str,
    price_weight: float = 0.4,
    lead_time_weight: float = 0.3,
    reliability_weight: float = 0.3,
) -> list[dict]:
    """
    Rank suppliers for a product using a weighted composite score.
    Lower price and lead time score higher; higher reliability scores higher.
    """
    offers = (
        db.query(SupplierProduct, Supplier)
        .join(Supplier, SupplierProduct.supplier_id == Supplier.supplier_id)
        .filter(SupplierProduct.product_id == product_id)
        .all()
    )
    if not offers:
        return []

    prices = [o.SupplierProduct.supplier_price for o in offers]
    lead_times = [o.SupplierProduct.lead_time_days for o in offers]
    reliabilities = [o.SupplierProduct.reliability for o in offers]

    norm_prices = normalize(prices, higher_is_better=False)
    norm_lead = normalize(lead_times, higher_is_better=False)
    norm_rel = normalize(reliabilities, higher_is_better=True)

    results = []
    for idx, row in enumerate(offers):
        sp, supplier = row.SupplierProduct, row.Supplier
        score = round(
            price_weight * norm_prices[idx]
            + lead_time_weight * norm_lead[idx]
            + reliability_weight * norm_rel[idx],
            4,
        )
        results.append(
            {
                "supplier_id": supplier.supplier_id,
                "supplier_name": supplier.supplier_name,
                "product_id": sp.product_id,
                "supplier_price": sp.supplier_price,
                "lead_time_days": sp.lead_time_days,
                "reliability": sp.reliability,
                "composite_score": score,
            }
        )

    results.sort(key=lambda x: x["composite_score"], reverse=True)
    return results


def get_top_supplier(db: Session, product_id: str) -> dict | None:
    recommendations = recommend_suppliers(db, product_id)
    return recommendations[0] if recommendations else None
