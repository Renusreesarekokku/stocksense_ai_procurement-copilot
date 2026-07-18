import { Box, Grid, Typography, Paper, Skeleton } from '@mui/material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/stockStatus';

const COLORS = ['#2563EB', '#16A34A', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#DB2777', '#65A30D'];

const gridProps = { strokeDasharray: '3 3', stroke: '#E2E8F0' };
const axisProps = { stroke: '#94A3B8', fontSize: 12 };
const tooltipStyle = { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10 };

function ChartCard({ title, children, height = 300 }) {
  return (
    <Paper sx={{ p: 2.5, borderRadius: '18px', height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <ResponsiveContainer width="100%" height={height}>
        {children}
      </ResponsiveContainer>
    </Paper>
  );
}

export default function Analytics() {
  const { loading, products, suppliers, sales, purchaseOrders, enrichedInventory, recommendations } = useApp();

  if (loading) {
    return (
      <Grid container spacing={2.5}>
        {[...Array(8)].map((_, i) => (
          <Grid item xs={12} md={6} key={i}>
            <Skeleton variant="rounded" height={340} />
          </Grid>
        ))}
      </Grid>
    );
  }

  // 1. Monthly Procurement Trend
  const procurementByMonth = purchaseOrders.reduce((acc, po) => {
    const month = po.order_date?.slice(0, 7) || 'Unknown';
    const product = products.find((p) => p.product_id === po.product_id);
    acc[month] = (acc[month] || 0) + (product?.cost_price || 0) * po.quantity;
    return acc;
  }, {});
  const procurementTrend = Object.entries(procurementByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({ month, amount }));

  // 2. Monthly Sales Trend
  const salesByMonth = sales.reduce((acc, s) => {
    const month = s.sales_date?.slice(0, 7) || 'Unknown';
    acc[month] = (acc[month] || 0) + s.quantity_sold;
    return acc;
  }, {});
  const salesTrend = Object.entries(salesByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, units]) => ({ month, units }));

  // 3. Inventory Distribution (by category)
  const stockByCategory = enrichedInventory.reduce((acc, i) => {
    const cat = i.category || 'Uncategorized';
    acc[cat] = (acc[cat] || 0) + (i.current_stock || 0);
    return acc;
  }, {});
  const inventoryDistribution = Object.entries(stockByCategory).map(([name, value]) => ({ name, value }));

  // 4. Supplier Performance (spend + order volume)
  const supplierStats = purchaseOrders.reduce((acc, po) => {
    const product = products.find((p) => p.product_id === po.product_id);
    const key = po.supplier_id;
    if (!acc[key]) acc[key] = { orders: 0, spend: 0 };
    acc[key].orders += 1;
    acc[key].spend += (product?.cost_price || 0) * po.quantity;
    return acc;
  }, {});
  const supplierPerformance = Object.entries(supplierStats).map(([id, v]) => ({
    name: suppliers.find((s) => s.supplier_id === id)?.supplier_name || id,
    spend: Math.round(v.spend),
    orders: v.orders,
  }));

  // 5. Category Wise Spend
  const spendByCategory = purchaseOrders.reduce((acc, po) => {
    const product = products.find((p) => p.product_id === po.product_id);
    const cat = product?.category || 'Uncategorized';
    acc[cat] = (acc[cat] || 0) + (product?.cost_price || 0) * po.quantity;
    return acc;
  }, {});
  const categorySpend = Object.entries(spendByCategory).map(([name, value]) => ({ name, value: Math.round(value) }));

  // 6. Top Selling Products
  const soldByProduct = sales.reduce((acc, s) => {
    acc[s.product_id] = (acc[s.product_id] || 0) + s.quantity_sold;
    return acc;
  }, {});
  const topSelling = Object.entries(soldByProduct)
    .map(([id, qty]) => ({ name: products.find((p) => p.product_id === id)?.product_name || id, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 8);

  // 7. Inventory Turnover (units sold / current stock, per category)
  const turnoverByCategory = {};
  Object.keys(stockByCategory).forEach((cat) => {
    const soldInCat = enrichedInventory
      .filter((i) => (i.category || 'Uncategorized') === cat)
      .reduce((sum, i) => sum + (soldByProduct[i.product_id] || 0), 0);
    const stock = stockByCategory[cat] || 1;
    turnoverByCategory[cat] = Math.round((soldInCat / stock) * 100) / 100;
  });
  const inventoryTurnover = Object.entries(turnoverByCategory).map(([name, ratio]) => ({ name, ratio }));

  // 8. Procurement Savings (top recommended products: cost vs estimated savings)
  const procurementSavings = recommendations
    .slice()
    .sort((a, b) => (b.savings || 0) - (a.savings || 0))
    .slice(0, 6)
    .map((r) => ({ name: r.product_name, cost: Math.round(r.estimated_cost || 0), savings: Math.round(r.savings || 0) }));

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Analytics
      </Typography>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <ChartCard title="Monthly Procurement Trend">
            <LineChart data={procurementTrend}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} />
              <Line type="monotone" dataKey="amount" name="Procurement Cost" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Monthly Sales Trend">
            <LineChart data={salesTrend}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="units" name="Units Sold" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Inventory Distribution">
            <PieChart>
              <Pie data={inventoryDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} label>
                {inventoryDistribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Supplier Performance">
            <BarChart data={supplierPerformance}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="name" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => (n === 'spend' ? formatCurrency(v) : v)} />
              <Legend />
              <Bar dataKey="spend" name="Total Spend" fill="#2563EB" radius={[8, 8, 0, 0]} />
              <Bar dataKey="orders" name="Order Count" fill="#0891B2" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Category Wise Spend">
            <BarChart data={categorySpend} layout="vertical">
              <CartesianGrid {...gridProps} />
              <XAxis type="number" {...axisProps} />
              <YAxis type="category" dataKey="name" {...axisProps} width={110} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="value" name="Spend" fill="#7C3AED" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Top Selling Products">
            <BarChart data={topSelling} layout="vertical">
              <CartesianGrid {...gridProps} />
              <XAxis type="number" {...axisProps} />
              <YAxis type="category" dataKey="name" {...axisProps} width={110} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="qty" name="Units Sold" fill="#DB2777" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Inventory Turnover">
            <BarChart data={inventoryTurnover}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="name" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="ratio" name="Turnover Ratio" fill="#65A30D" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <ChartCard title="Procurement Savings">
            <BarChart data={procurementSavings}>
              <CartesianGrid {...gridProps} />
              <XAxis dataKey="name" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="cost" name="Estimated Cost" fill="#94A3B8" radius={[8, 8, 0, 0]} />
              <Bar dataKey="savings" name="Estimated Savings" fill="#16A34A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );
}
