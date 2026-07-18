from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Inventory, Product, Sale
from schemas import InventoryResponse, InventoryUpdate, SaleCreate, SaleResponse
from services.inventory_service import record_sale, update_inventory

router = APIRouter(tags=["Sales & Inventory"])


@router.get("/inventory", response_model=list[InventoryResponse])
def list_inventory(db: Session = Depends(get_db)):
    return db.query(Inventory).order_by(Inventory.product_id).all()


@router.get("/inventory/{product_id}", response_model=InventoryResponse)
def get_inventory(product_id: str, db: Session = Depends(get_db)):
    inventory = (
        db.query(Inventory).filter(Inventory.product_id == product_id).first()
    )
    if not inventory:
        raise HTTPException(status_code=404, detail="Inventory record not found")
    return inventory


@router.patch("/inventory/{product_id}", response_model=InventoryResponse)
def patch_inventory(
    product_id: str, payload: InventoryUpdate, db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if payload.current_stock is None and payload.adjustment is None:
        raise HTTPException(
            status_code=400,
            detail="Provide current_stock or adjustment",
        )

    try:
        return update_inventory(
            db,
            product_id=product_id,
            current_stock=payload.current_stock,
            adjustment=payload.adjustment,
            last_stock_updation=payload.last_stock_updation,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/sales", response_model=SaleResponse, status_code=status.HTTP_201_CREATED)
def create_sale(payload: SaleCreate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.product_id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    try:
        return record_sale(
            db,
            product_id=payload.product_id,
            quantity_sold=payload.quantity_sold,
            sales_date=payload.sales_date,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/sales", response_model=list[SaleResponse])
def list_sales(
    product_id: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Sale)
    if product_id:
        query = query.filter(Sale.product_id == product_id)
    return query.order_by(Sale.sales_date.desc()).all()
