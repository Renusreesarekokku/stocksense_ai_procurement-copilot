import { Box, Grid, Typography, Paper, Skeleton, Chip, Divider } from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory2';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import WarningIcon from '@mui/icons-material/Warning';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CategoryIcon from '@mui/icons-material/Category';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import StoreIcon from '@mui/icons-material/Store';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import CriticalAlertCard from '../components/CriticalAlertCard';
import DemoSimulationPanel from '../components/DemoSimulationPanel';
import { formatCurrency, STATUS } from '../utils/stockStatus';

export default function Dashboard() {
  const {
    loading,
    stats = {},
    sales = [],
    products = [],
    suppliers = [],
    enrichedInventory = [],
    purchaseOrders = [],
    recommendations = [],
    reorderPoints = [],
  } = useApp();

  if (loading) {
    return (
      <Grid container spacing={2}>
        {[...Array(6)].map((_, i) => (
          <Grid item xs={12} sm={6} md={4} key={i}>
            <Skeleton variant="rounded" height={120} />
          </Grid>
        ))}
      </Grid>
    );
  }

  const criticalProducts = enrichedInventory.filter(
    (i) => i.status === STATUS.CRITICAL || i.status === STATUS.OUT
  );
  const warningProducts = enrichedInventory.filter((i) => i.status === STATUS.LOW);
  const healthyProducts = enrichedInventory.filter((i) => i.status === STATUS.HEALTHY);

  // --- AI Summary computations ---
  const totalRecCost = recommendations.reduce((sum, r) => sum + (r.estimated_cost || 0), 0);
  const supplierCounts = {};
  recommendations.forEach((r) => {
    const name = r.supplier?.supplier_name;
    if (name) supplierCounts[name] = (supplierCounts[name] || 0) + 1;
  });
  const bestSupplierEntry = Object.entries(supplierCounts).sort((a, b) => b[1] - a[1])[0];
  const bestSupplier = bestSupplierEntry ? bestSupplierEntry[0] : suppliers[0]?.supplier_name || '—';

  let soonestStockoutDays = null;
  reorderPoints.forEach((rp) => {
    if (rp.average_daily_demand > 0 && rp.needs_reorder) {
      const days = Math.max(0, Math.floor(rp.current_stock / rp.average_daily_demand));
      if (soonestStockoutDays === null || days < soonestStockoutDays) soonestStockoutDays = days;
    }
  });

  // --- Recent activity feed (derived from sales + purchase orders) ---
  const saleEvents = sales.map((s) => ({
    type: 'sale',
    date: s.sales_date,
    label: `Sale recorded — ${products.find((p) => p.product_id === s.product_id)?.product_name || s.product_id}`,
    detail: `${s.quantity_sold} units sold`,
    icon: PointOfSaleIcon,
    color: '#2563EB',
  }));
  const poEvents = purchaseOrders.map((po) => ({
    type: 'po',
    date: po.order_date,
    label:
      po.status === 'Delivered'
        ? `Purchase order delivered — ${products.find((p) => p.product_id === po.product_id)?.product_name || po.product_id}`
        : po.status === 'Cancelled'
        ? `Purchase order rejected — ${products.find((p) => p.product_id === po.product_id)?.product_name || po.product_id}`
        : `Purchase order created — ${products.find((p) => p.product_id === po.product_id)?.product_name || po.product_id}`,
    detail: `${po.quantity} units · ${po.status}`,
    icon: po.status === 'Delivered' ? CheckCircleIcon : Inventory2Icon,
    color: po.status === 'Delivered' ? '#16A34A' : po.status === 'Cancelled' ? '#DC2626' : '#D97706',
  }));
  const recentActivity = [...saleEvents, ...poEvents]
    .filter((e) => e.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 7);

  return (
    <Box component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Dashboard Overview
      </Typography>

      {/* AI Summary Card — hero */}
      <Paper
        sx={{
          p: 3,
          mb: 3,
          borderRadius: '20px',
          background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
          color: '#fff',
          border: 'none',
          boxShadow: '0 12px 32px rgba(37,99,235,0.28)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <AutoAwesomeIcon />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            AI Procurement Summary
          </Typography>
        </Box>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Products requiring reorder
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              {recommendations.length}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Estimated procurement cost
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              {formatCurrency(totalRecCost)}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Best supplier
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {bestSupplier}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Potential stockout
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {soonestStockoutDays !== null ? `${soonestStockoutDays} day${soonestStockoutDays === 1 ? '' : 's'}` : 'No risk'}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Total Products" value={stats.totalProducts} icon={<CategoryIcon sx={{ color: '#2563EB' }} />} accent="#2563EB" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Inventory Value"
            value={formatCurrency(stats.inventoryValue)}
            icon={<InventoryIcon sx={{ color: '#16A34A' }} />}
            accent="#16A34A"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Monthly Procurement Cost"
            value={formatCurrency(stats.monthlyExpenditure)}
            icon={<AttachMoneyIcon sx={{ color: '#7C3AED' }} />}
            accent="#7C3AED"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Low Stock Products"
            value={stats.lowStock}
            icon={<WarningIcon sx={{ color: '#D97706' }} />}
            accent="#D97706"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Pending Approvals"
            value={stats.pendingApprovals}
            icon={<PendingActionsIcon sx={{ color: '#DC2626' }} />}
            accent="#DC2626"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Active AI Recommendations"
            value={stats.recommendations}
            icon={<SmartToyIcon sx={{ color: '#0891B2' }} />}
            accent="#0891B2"
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        {/* Procurement Health */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2.5, borderRadius: '18px', height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Procurement Health
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Box sx={{ p: 2, borderRadius: '14px', bgcolor: 'rgba(22,163,74,0.06)', border: '1px solid rgba(22,163,74,0.2)', textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#16A34A' }}>
                    {healthyProducts.length}
                  </Typography>
                  <Chip label="Healthy" size="small" sx={{ mt: 1, bgcolor: 'rgba(22,163,74,0.12)', color: '#166534' }} />
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ p: 2, borderRadius: '14px', bgcolor: 'rgba(217,119,6,0.06)', border: '1px solid rgba(217,119,6,0.2)', textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#D97706' }}>
                    {warningProducts.length}
                  </Typography>
                  <Chip label="Warning" size="small" sx={{ mt: 1, bgcolor: 'rgba(217,119,6,0.12)', color: '#92400E' }} />
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ p: 2, borderRadius: '14px', bgcolor: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#DC2626' }}>
                    {criticalProducts.length}
                  </Typography>
                  <Chip label="Critical" size="small" sx={{ mt: 1, bgcolor: 'rgba(220,38,38,0.12)', color: '#991B1B' }} />
                </Box>
              </Grid>
            </Grid>

            {criticalProducts.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 1.5, color: '#991B1B', fontWeight: 700 }}>
                  Critical Stock Alerts
                </Typography>
                <Grid container spacing={1.5}>
                  {criticalProducts.slice(0, 4).map((p) => (
                    <Grid item xs={12} sm={6} key={p.product_id}>
                      <CriticalAlertCard product={p} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2.5, borderRadius: '18px', height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Recent Activity
            </Typography>
            {recentActivity.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No recent activity yet.
              </Typography>
            )}
            {recentActivity.map((event, i) => {
              const Icon = event.icon;
              return (
                <Box key={i}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.25 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: `${event.color}1A`,
                        flexShrink: 0,
                      }}
                    >
                      <Icon sx={{ fontSize: 18, color: event.color }} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
                        {event.label}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                        <ScheduleIcon sx={{ fontSize: 12, color: '#94A3B8' }} />
                        <Typography variant="caption" color="text.secondary">
                          {event.detail} · {event.date}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  {i < recentActivity.length - 1 && <Divider />}
                </Box>
              );
            })}
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ mt: 2.5 }}>
        <DemoSimulationPanel />
      </Box>
    </Box>
  );
}
