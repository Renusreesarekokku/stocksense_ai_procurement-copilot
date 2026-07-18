import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useSnackbar } from 'notistack';
import {
  getProducts,
  getSuppliers,
  getInventory,
  getSales,
  getReorderPoints,
  getForecast,
  getSupplierRecommendation,
  getPurchaseOrders,
  createPurchaseOrder,
  generatePurchaseOrders,
  approvePurchaseOrder,
  rejectPurchaseOrder,
  updateInventory,
  recordSale,
  createProduct,
  createSupplier,
} from '../utils/api';
import { getStockStatus } from '../utils/stockStatus';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [sales, setSales] = useState([]);
  const [reorderPoints, setReorderPoints] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [forecasts, setForecasts] = useState({});

  const notifyError = (err, fallback) => {
    const msg = err?.response?.data?.detail || fallback || 'Something went wrong';
    enqueueSnackbar(msg, { variant: 'error' });
  };

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, s, inv, sl, rp, po] = await Promise.all([
        getProducts(),
        getSuppliers(),
        getInventory(),
        getSales(),
        getReorderPoints(),
        getPurchaseOrders(),
      ]);
      setProducts(p);
      setSuppliers(s);
      setInventory(inv);
      setSales(sl);
      setReorderPoints(rp);
      setPurchaseOrders(po);

      const topProducts = p.slice(0, 5);
      const forecastEntries = await Promise.all(
        topProducts.map((prod) =>
          getForecast(prod.product_id)
            .then((f) => [prod.product_id, f])
            .catch(() => [prod.product_id, null])
        )
      );
      const forecastMap = {};
      forecastEntries.forEach(([id, f]) => {
        if (f) forecastMap[id] = f;
      });
      setForecasts(forecastMap);
    } catch (err) {
      notifyError(err, 'Failed to load data from server');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const enrichedInventory = useMemo(() => {
    return inventory.map((inv) => {
      const product = products.find((p) => p.product_id === inv.product_id) || {};
      const rp = reorderPoints.find((r) => r.product_id === inv.product_id) || {};
      const reorder_point = rp.reorder_point ?? 0;
      return {
        ...inv,
        ...product,
        reorder_point,
        needs_reorder: rp.needs_reorder ?? false,
        status: getStockStatus(inv.current_stock, reorder_point),
      };
    });
  }, [inventory, products, reorderPoints]);

  const recommendations = useMemo(() => {
    return reorderPoints
      .filter((rp) => rp.needs_reorder)
      .map((rp) => {
        const product = products.find((p) => p.product_id === rp.product_id);
        return {
          product_id: rp.product_id,
          product_name: rp.product_name,
          current_stock: rp.current_stock,
          reorder_point: rp.reorder_point,
          safety_stock: rp.safety_stock,
          average_daily_demand: rp.average_daily_demand,
          lead_time_days: rp.lead_time_days,
          forecast: rp.average_daily_demand ? Math.round(rp.average_daily_demand * 7) : 0,
          recommended_qty: rp.recommended_order_quantity,
          confidence: Math.min(95, 60 + Math.round((rp.safety_stock || 0) / 2)),
          ai_reason: rp.reason,
          estimated_cost: (product?.cost_price || 0) * rp.recommended_order_quantity,
          savings: Math.round((product?.cost_price || 0) * rp.recommended_order_quantity * 0.08),
          supplier: null,
        };
      });
  }, [reorderPoints, products]);

  // Attach best supplier to each recommendation lazily
  const [recWithSuppliers, setRecWithSuppliers] = useState([]);
  useEffect(() => {
    let cancelled = false;
    async function attach() {
      const results = await Promise.all(
        recommendations.map(async (rec) => {
          try {
            const offers = await getSupplierRecommendation(rec.product_id);
            return { ...rec, supplier: offers[0] || null };
          } catch {
            return rec;
          }
        })
      );
      if (!cancelled) setRecWithSuppliers(results);
    }
    if (recommendations.length) attach();
    else setRecWithSuppliers([]);
    return () => {
      cancelled = true;
    };
  }, [recommendations]);

  const stats = useMemo(() => {
    const inventoryValue = enrichedInventory.reduce(
      (sum, i) => sum + (i.current_stock || 0) * (i.cost_price || 0),
      0
    );
    const monthlyExpenditure = purchaseOrders.reduce((sum, po) => {
      const product = products.find((p) => p.product_id === po.product_id);
      return sum + (product?.cost_price || 0) * po.quantity;
    }, 0);
    return {
      totalProducts: products.length,
      inventoryValue,
      monthlyExpenditure,
      pendingApprovals: purchaseOrders.filter((po) => po.status === 'Pending').length,
      lowStock: enrichedInventory.filter((i) => i.status === 'low' || i.status === 'critical' || i.status === 'out')
        .length,
      recommendations: recWithSuppliers.length,
    };
  }, [products, purchaseOrders, enrichedInventory, recWithSuppliers]);

  const badges = useMemo(
    () => ({
      inventory: enrichedInventory.filter((i) => i.status === 'critical' || i.status === 'out').length,
      recommendations: recWithSuppliers.length,
      approvals: purchaseOrders.filter((po) => po.status === 'Pending').length,
    }),
    [enrichedInventory, recWithSuppliers, purchaseOrders]
  );

  const handleRecordSale = async (payload) => {
    try {
      await recordSale(payload);
      enqueueSnackbar('Sale recorded', { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to record sale');
      throw err;
    }
  };

  const handleUpdateStock = async (productId, payload) => {
    try {
      await updateInventory(productId, payload);
      enqueueSnackbar('Stock updated', { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to update stock');
      throw err;
    }
  };

  const handleCreatePO = async (payload) => {
    try {
      await createPurchaseOrder(payload);
      enqueueSnackbar('Purchase order created', { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to create purchase order');
      throw err;
    }
  };

  const handleGeneratePO = async (payload) => {
    try {
      const res = await generatePurchaseOrders(payload);
      enqueueSnackbar(`${res.generated_count} purchase order(s) generated`, { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to generate purchase orders');
      throw err;
    }
  };

  const handleApprovePO = async (id) => {
    try {
      await approvePurchaseOrder(id);
      enqueueSnackbar('Purchase order approved — stock updated', { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to approve purchase order');
      throw err;
    }
  };

  const handleRejectPO = async (id, reason) => {
    try {
      await rejectPurchaseOrder(id, reason);
      enqueueSnackbar('Purchase order rejected', { variant: 'info' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to reject purchase order');
      throw err;
    }
  };

  const handleAddProduct = async (payload) => {
    try {
      await createProduct(payload);
      enqueueSnackbar('Product added', { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to add product');
      throw err;
    }
  };

  const handleAddSupplier = async (payload) => {
    try {
      await createSupplier(payload);
      enqueueSnackbar('Supplier added', { variant: 'success' });
      await refreshAll();
    } catch (err) {
      notifyError(err, 'Failed to add supplier');
      throw err;
    }
  };

  const value = {
    loading,
    products,
    suppliers,
    sales,
    inventory,
    enrichedInventory,
    purchaseOrders,
    forecasts,
    reorderPoints,
    recommendations: recWithSuppliers,
    stats,
    badges,
    refreshAll,
    handleRecordSale,
    handleUpdateStock,
    handleCreatePO,
    handleGeneratePO,
    handleApprovePO,
    handleRejectPO,
    handleAddProduct,
    handleAddSupplier,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
