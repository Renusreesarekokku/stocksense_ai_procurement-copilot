from datetime import date, timedelta

from sqlalchemy.orm import Session

from models import Inventory, Product, PurchaseOrder
from services.reorder import compute_reorder_analysis
from services.supplier_recommendation import get_top_supplier


def _next_po_id(db: Session) -> str:
    existing = db.query(PurchaseOrder).count()
    return f"PO{existing + 1:03d}"


def create_purchase_order(
    db: Session,
    product_id: str,
    supplier_id: str,
    quantity: int,
    order_date: date | None = None,
) -> PurchaseOrder:
    from models import SupplierProduct

    offer = (
        db.query(SupplierProduct)
        .filter(
            SupplierProduct.product_id == product_id,
            SupplierProduct.supplier_id == supplier_id,
        )
        .first()
    )
    if not offer:
        raise ValueError(
            f"Supplier {supplier_id} does not offer product {product_id}"
        )

    order_date = order_date or date.today()
    expected_delivery = order_date + timedelta(days=offer.lead_time_days)

    po = PurchaseOrder(
        purchase_order_id=_next_po_id(db),
        supplier_id=supplier_id,
        product_id=product_id,
        order_date=order_date,
        quantity=quantity,
        expected_delivery=expected_delivery,
        status="Pending",
    )
    db.add(po)
    db.commit()
    db.refresh(po)
    return po


def generate_purchase_orders(
    db: Session,
    product_ids: list[str] | None = None,
    auto_select_supplier: bool = True,
) -> list[PurchaseOrder]:
    query = db.query(Product)
    if product_ids:
        query = query.filter(Product.product_id.in_(product_ids))

    products = query.all()
    created: list[PurchaseOrder] = []

    for product in products:
        inventory = (
            db.query(Inventory)
            .filter(Inventory.product_id == product.product_id)
            .first()
        )
        analysis = compute_reorder_analysis(db, product, inventory)
        if not analysis["needs_reorder"]:
            continue

        supplier_id = None
        if auto_select_supplier:
            top = get_top_supplier(db, product.product_id)
            if top:
                supplier_id = top["supplier_id"]

        if not supplier_id:
            continue

        quantity = analysis["recommended_order_quantity"]
        if quantity <= 0:
            continue

        po = create_purchase_order(
            db,
            product_id=product.product_id,
            supplier_id=supplier_id,
            quantity=quantity,
        )
        created.append(po)

    return created


def approve_purchase_order(db: Session, purchase_order_id: str) -> PurchaseOrder:
    from datetime import date

    from services.inventory_service import get_or_create_inventory

    po = (
        db.query(PurchaseOrder)
        .filter(PurchaseOrder.purchase_order_id == purchase_order_id)
        .first()
    )
    if not po:
        raise ValueError("Purchase order not found")
    if po.status != "Pending":
        raise ValueError(f"Cannot approve order with status '{po.status}'")

    po.status = "Delivered"
    inventory = get_or_create_inventory(db, po.product_id)
    inventory.current_stock += po.quantity
    inventory.last_stock_updation = date.today()
    db.commit()
    db.refresh(po)
    return po


def reject_purchase_order(
    db: Session, purchase_order_id: str, reason: str
) -> PurchaseOrder:
    po = (
        db.query(PurchaseOrder)
        .filter(PurchaseOrder.purchase_order_id == purchase_order_id)
        .first()
    )
    if not po:
        raise ValueError("Purchase order not found")
    if po.status != "Pending":
        raise ValueError(f"Cannot reject order with status '{po.status}'")

    po.status = "Cancelled"
    db.commit()
    db.refresh(po)
    return po
