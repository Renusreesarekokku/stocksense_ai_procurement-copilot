from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Product(Base):
    __tablename__ = "products"

    product_id: Mapped[str] = mapped_column(String, primary_key=True)
    product_name: Mapped[str] = mapped_column(String, nullable=False)
    category: Mapped[str] = mapped_column(String, nullable=False)
    unit: Mapped[str] = mapped_column(String, nullable=False)
    cost_price: Mapped[float] = mapped_column(Float, nullable=False)

    inventory: Mapped["Inventory | None"] = relationship(
        back_populates="product", uselist=False
    )
    sales: Mapped[list["Sale"]] = relationship(back_populates="product")
    supplier_products: Mapped[list["SupplierProduct"]] = relationship(
        back_populates="product"
    )
    purchase_orders: Mapped[list["PurchaseOrder"]] = relationship(
        back_populates="product"
    )


class Supplier(Base):
    __tablename__ = "suppliers"

    supplier_id: Mapped[str] = mapped_column(String, primary_key=True)
    supplier_name: Mapped[str] = mapped_column(String, nullable=False)

    supplier_products: Mapped[list["SupplierProduct"]] = relationship(
        back_populates="supplier"
    )
    purchase_orders: Mapped[list["PurchaseOrder"]] = relationship(
        back_populates="supplier"
    )


class Inventory(Base):
    __tablename__ = "inventory"

    inventory_id: Mapped[str] = mapped_column(String, primary_key=True)
    product_id: Mapped[str] = mapped_column(
        String, ForeignKey("products.product_id"), unique=True, nullable=False
    )
    current_stock: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_stock_updation: Mapped[date] = mapped_column(Date, nullable=False)

    product: Mapped["Product"] = relationship(back_populates="inventory")


class Sale(Base):
    __tablename__ = "sales"

    sales_id: Mapped[str] = mapped_column(String, primary_key=True)
    sales_date: Mapped[date] = mapped_column(Date, nullable=False)
    product_id: Mapped[str] = mapped_column(
        String, ForeignKey("products.product_id"), nullable=False
    )
    quantity_sold: Mapped[int] = mapped_column(Integer, nullable=False)

    product: Mapped["Product"] = relationship(back_populates="sales")


class SupplierProduct(Base):
    __tablename__ = "supplier_products"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    supplier_id: Mapped[str] = mapped_column(
        String, ForeignKey("suppliers.supplier_id"), nullable=False
    )
    product_id: Mapped[str] = mapped_column(
        String, ForeignKey("products.product_id"), nullable=False
    )
    supplier_price: Mapped[float] = mapped_column(Float, nullable=False)
    lead_time_days: Mapped[int] = mapped_column(Integer, nullable=False)
    reliability: Mapped[float] = mapped_column(Float, nullable=False)

    supplier: Mapped["Supplier"] = relationship(back_populates="supplier_products")
    product: Mapped["Product"] = relationship(back_populates="supplier_products")


class PurchaseOrder(Base):
    __tablename__ = "purchase_orders"

    purchase_order_id: Mapped[str] = mapped_column(String, primary_key=True)
    supplier_id: Mapped[str] = mapped_column(
        String, ForeignKey("suppliers.supplier_id"), nullable=False
    )
    product_id: Mapped[str] = mapped_column(
        String, ForeignKey("products.product_id"), nullable=False
    )
    order_date: Mapped[date] = mapped_column(Date, nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    expected_delivery: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(String, nullable=False, default="Pending")

    supplier: Mapped["Supplier"] = relationship(back_populates="purchase_orders")
    product: Mapped["Product"] = relationship(back_populates="purchase_orders")
