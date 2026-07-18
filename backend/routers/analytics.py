from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database import get_db
from models import Inventory, Product
from schemas import (
    DemandForecastResponse,
    PurchaseOrderCreate,
    PurchaseOrderGenerateRequest,
    PurchaseOrderGenerateResponse,
    PurchaseOrderReject,
    PurchaseOrderResponse,
    ReorderPointResponse,
    SupplierProductResponse,
)
from services.forecast import forecast_demand
from services.purchase_order import (
    approve_purchase_order,
    create_purchase_order,
    generate_purchase_orders,
    reject_purchase_order,
)
from services.reorder import compute_reorder_analysis
from services.supplier_recommendation import recommend_suppliers

router = APIRouter(prefix="/analytics", tags=["Analytics & Procurement"])


@router.get("/forecast/{product_id}", response_model=DemandForecastResponse)
def get_demand_forecast(
    product_id: str,
    periods: int = Query(default=4, ge=1, le=12),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    forecast, weights, historical, periods_used = forecast_demand(
        db, product_id, periods=periods
    )
    return DemandForecastResponse(
        product_id=product.product_id,
        product_name=product.product_name,
        periods_used=periods_used,
        weights=[float(w) for w in weights],
        historical_demand=historical,
        forecasted_demand=forecast,
    )


@router.get("/reorder-point/{product_id}", response_model=ReorderPointResponse)
def get_reorder_point(product_id: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    inventory = (
        db.query(Inventory).filter(Inventory.product_id == product_id).first()
    )
    analysis = compute_reorder_analysis(db, product, inventory)
    return ReorderPointResponse(**analysis)


@router.get("/reorder-point", response_model=list[ReorderPointResponse])
def list_reorder_points(db: Session = Depends(get_db)):
    products = db.query(Product).order_by(Product.product_id).all()
    results = []
    for product in products:
        inventory = (
            db.query(Inventory)
            .filter(Inventory.product_id == product.product_id)
            .first()
        )
        results.append(ReorderPointResponse(**compute_reorder_analysis(db, product, inventory)))
    return results


@router.get(
    "/supplier-recommendation/{product_id}",
    response_model=list[SupplierProductResponse],
)
def get_supplier_recommendation(product_id: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    recommendations = recommend_suppliers(db, product_id)
    if not recommendations:
        raise HTTPException(
            status_code=404, detail="No suppliers found for this product"
        )
    return recommendations


@router.get("/purchase-orders", response_model=list[PurchaseOrderResponse])
def list_purchase_orders(db: Session = Depends(get_db)):
    from models import PurchaseOrder

    return (
        db.query(PurchaseOrder)
        .order_by(PurchaseOrder.order_date.desc())
        .all()
    )


@router.post(
    "/purchase-orders",
    response_model=PurchaseOrderResponse,
    status_code=201,
)
def create_po(payload: PurchaseOrderCreate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.product_id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    supplier_id = payload.supplier_id
    if not supplier_id:
        top = recommend_suppliers(db, payload.product_id)
        if not top:
            raise HTTPException(
                status_code=404, detail="No supplier available for this product"
            )
        supplier_id = top[0]["supplier_id"]

    inventory = (
        db.query(Inventory).filter(Inventory.product_id == payload.product_id).first()
    )
    analysis = compute_reorder_analysis(db, product, inventory)
    quantity = payload.quantity or analysis["recommended_order_quantity"]
    if quantity <= 0:
        raise HTTPException(status_code=400, detail="Order quantity must be positive")

    try:
        return create_purchase_order(
            db,
            product_id=payload.product_id,
            supplier_id=supplier_id,
            quantity=quantity,
            order_date=payload.order_date,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post(
    "/purchase-orders/generate",
    response_model=PurchaseOrderGenerateResponse,
)
def generate_pos(payload: PurchaseOrderGenerateRequest, db: Session = Depends(get_db)):
    created = generate_purchase_orders(
        db,
        product_ids=payload.product_ids,
        auto_select_supplier=payload.auto_select_supplier,
    )
    return PurchaseOrderGenerateResponse(
        generated_count=len(created),
        purchase_orders=created,
    )


@router.patch(
    "/purchase-orders/{purchase_order_id}/approve",
    response_model=PurchaseOrderResponse,
)
def approve_po(purchase_order_id: str, db: Session = Depends(get_db)):
    try:
        return approve_purchase_order(db, purchase_order_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch(
    "/purchase-orders/{purchase_order_id}/reject",
    response_model=PurchaseOrderResponse,
)
def reject_po(
    purchase_order_id: str,
    payload: PurchaseOrderReject,
    db: Session = Depends(get_db),
):
    try:
        return reject_purchase_order(db, purchase_order_id, payload.reason)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
