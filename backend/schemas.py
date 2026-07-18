from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ProductBase(BaseModel):
    product_name: str
    category: str
    unit: str
    cost_price: float = Field(gt=0)


class ProductCreate(ProductBase):
    product_id: str


class ProductUpdate(BaseModel):
    product_name: str | None = None
    category: str | None = None
    unit: str | None = None
    cost_price: float | None = Field(default=None, gt=0)


class ProductResponse(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    product_id: str


class SupplierBase(BaseModel):
    supplier_name: str


class SupplierCreate(SupplierBase):
    supplier_id: str


class SupplierUpdate(BaseModel):
    supplier_name: str | None = None


class SupplierResponse(SupplierBase):
    model_config = ConfigDict(from_attributes=True)

    supplier_id: str


class InventoryBase(BaseModel):
    current_stock: int = Field(ge=0)
    last_stock_updation: date


class InventoryUpdate(BaseModel):
    current_stock: int | None = Field(default=None, ge=0)
    adjustment: int | None = None
    last_stock_updation: date | None = None


class InventoryResponse(InventoryBase):
    model_config = ConfigDict(from_attributes=True)

    inventory_id: str
    product_id: str


class SaleCreate(BaseModel):
    product_id: str
    quantity_sold: int = Field(gt=0)
    sales_date: date | None = None


class SaleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    sales_id: str
    sales_date: date
    product_id: str
    quantity_sold: int


class SupplierProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    supplier_id: str
    supplier_name: str
    product_id: str
    supplier_price: float
    lead_time_days: int
    reliability: float
    composite_score: float


class DemandForecastResponse(BaseModel):
    product_id: str
    product_name: str
    periods_used: int
    weights: list[float]
    historical_demand: list[float]
    forecasted_demand: float
    method: str = "Weighted Moving Average"


class ReorderPointResponse(BaseModel):
    product_id: str
    product_name: str
    current_stock: int
    average_daily_demand: float
    lead_time_days: int
    safety_stock: float
    reorder_point: float
    needs_reorder: bool
    recommended_order_quantity: int
    reason: str


class PurchaseOrderCreate(BaseModel):
    product_id: str
    supplier_id: str | None = None
    quantity: int | None = Field(default=None, gt=0)
    order_date: date | None = None


class PurchaseOrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    purchase_order_id: str
    supplier_id: str
    product_id: str
    order_date: date
    quantity: int
    expected_delivery: date
    status: str


class PurchaseOrderGenerateRequest(BaseModel):
    product_ids: list[str] | None = None
    auto_select_supplier: bool = True


class PurchaseOrderGenerateResponse(BaseModel):
    generated_count: int
    purchase_orders: list[PurchaseOrderResponse]


class MessageResponse(BaseModel):
    message: str
    detail: str | None = None


class PurchaseOrderReject(BaseModel):
    reason: str = Field(min_length=1)


OrderStatus = Literal["Pending", "Delivered", "Cancelled"]
