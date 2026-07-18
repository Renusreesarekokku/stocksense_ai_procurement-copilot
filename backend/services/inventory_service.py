from datetime import date

from sqlalchemy.orm import Session

from models import Inventory, Sale


def _next_inventory_id(db: Session) -> str:
    count = db.query(Inventory).count()
    return f"I{count + 1:03d}"


def _next_sales_id(db: Session) -> str:
    count = db.query(Sale).count()
    return f"SAL{count + 1:03d}"


def get_or_create_inventory(db: Session, product_id: str) -> Inventory:
    inventory = (
        db.query(Inventory).filter(Inventory.product_id == product_id).first()
    )
    if inventory:
        return inventory

    inventory = Inventory(
        inventory_id=_next_inventory_id(db),
        product_id=product_id,
        current_stock=0,
        last_stock_updation=date.today(),
    )
    db.add(inventory)
    db.flush()
    return inventory


def update_inventory(
    db: Session,
    product_id: str,
    current_stock: int | None = None,
    adjustment: int | None = None,
    last_stock_updation: date | None = None,
) -> Inventory:
    inventory = get_or_create_inventory(db, product_id)

    if current_stock is not None:
        inventory.current_stock = current_stock
    elif adjustment is not None:
        inventory.current_stock = max(0, inventory.current_stock + adjustment)

    inventory.last_stock_updation = last_stock_updation or date.today()
    db.commit()
    db.refresh(inventory)
    return inventory


def record_sale(
    db: Session,
    product_id: str,
    quantity_sold: int,
    sales_date: date | None = None,
) -> Sale:
    inventory = get_or_create_inventory(db, product_id)
    if inventory.current_stock < quantity_sold:
        raise ValueError(
            f"Insufficient stock for {product_id}. "
            f"Available: {inventory.current_stock}, requested: {quantity_sold}"
        )

    sale = Sale(
        sales_id=_next_sales_id(db),
        product_id=product_id,
        quantity_sold=quantity_sold,
        sales_date=sales_date or date.today(),
    )
    db.add(sale)

    inventory.current_stock -= quantity_sold
    inventory.last_stock_updation = sales_date or date.today()

    db.commit()
    db.refresh(sale)
    return sale
