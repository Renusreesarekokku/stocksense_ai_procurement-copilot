import { useState } from 'react';
import { Box, Paper, Typography, Button, Grid, Chip } from '@mui/material';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useApp } from '../context/AppContext';
import { updateInventory } from '../utils/api';

export default function DemoSimulationPanel() {
  const { products, enrichedInventory, purchaseOrders, handleRecordSale, handleApprovePO, refreshAll } = useApp();
  const [busy, setBusy] = useState(null);

  const run = async (key, fn) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  const simulateLargeSale = () =>
    run('sale', async () => {
      const target = enrichedInventory.filter((i) => i.current_stock > 10)[0];
      if (!target) return;
      await handleRecordSale({
        product_id: target.product_id,
        quantity_sold: Math.max(10, Math.round(target.current_stock * 0.4)),
        sales_date: new Date().toISOString().slice(0, 10),
      });
    });

  const reduceInventory = () =>
    run('reduce', async () => {
      const target = enrichedInventory.filter((i) => i.current_stock > 5)[0];
      if (!target) return;
      await updateInventory(target.product_id, { adjustment: -Math.round(target.current_stock * 0.5) });
      await refreshAll();
    });

  const restock = () =>
    run('restock', async () => {
      const target = enrichedInventory.sort((a, b) => a.current_stock - b.current_stock)[0];
      if (!target) return;
      await updateInventory(target.product_id, { adjustment: 100 });
      await refreshAll();
    });

  const generateRecommendation = () => run('recommend', async () => refreshAll());

  const approveFirstPending = () =>
    run('approve', async () => {
      const pending = purchaseOrders.find((po) => po.status === 'Pending');
      if (!pending) return;
      await handleApprovePO(pending.purchase_order_id);
    });

  const actions = [
    { key: 'sale', label: 'Simulate Large Sale', icon: PlayCircleIcon, color: '#2563EB', onClick: simulateLargeSale },
    { key: 'reduce', label: 'Reduce Inventory', icon: TrendingDownIcon, color: '#D97706', onClick: reduceInventory },
    { key: 'restock', label: 'Restock', icon: Inventory2Icon, color: '#16A34A', onClick: restock },
    { key: 'recommend', label: 'Generate AI Recommendation', icon: SmartToyIcon, color: '#7C3AED', onClick: generateRecommendation },
    { key: 'approve', label: 'Approve PO', icon: CheckCircleIcon, color: '#0891B2', onClick: approveFirstPending },
  ];

  return (
    <Paper sx={{ p: 2.5, borderRadius: '18px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <LocalShippingIcon sx={{ color: '#2563EB' }} />
        <Typography variant="h6">Demo Simulation</Typography>
        <Chip label="Live Demo" size="small" sx={{ ml: 1, bgcolor: 'rgba(37,99,235,0.1)', color: '#1D4ED8' }} />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Trigger real backend events to showcase how the dashboard, inventory, and AI recommendations update live.
      </Typography>
      <Grid container spacing={1.5}>
        {actions.map(({ key, label, icon: Icon, color, onClick }) => (
          <Grid item xs={12} sm={6} md={4} lg={2.4} key={key}>
            <Button
              fullWidth
              variant="outlined"
              onClick={onClick}
              disabled={busy === key}
              startIcon={<Icon sx={{ color }} />}
              sx={{ justifyContent: 'flex-start', borderColor: `${color}55`, color: '#0F172A' }}
            >
              {busy === key ? 'Running...' : label}
            </Button>
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}
