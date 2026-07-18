import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  LinearProgress,
  Chip,
  Divider,
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/stockStatus';

function expectedDelivery(leadTimeDays) {
  if (!leadTimeDays) return '—';
  const d = new Date();
  d.setDate(d.getDate() + leadTimeDays);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AIRecommendations() {
  const { recommendations, handleCreatePO } = useApp();
  const [loadingId, setLoadingId] = useState(null);
  const [cardStatus, setCardStatus] = useState({}); // product_id -> 'approved' | 'rejected'

  const generatePO = async (rec) => {
    setLoadingId(rec.product_id);
    try {
      await handleCreatePO({
        product_id: rec.product_id,
        supplier_id: rec.supplier?.supplier_id,
        quantity: rec.recommended_qty,
      });
      setCardStatus((prev) => ({ ...prev, [rec.product_id]: 'approved' }));
    } finally {
      setLoadingId(null);
    }
  };

  const approve = (id) => setCardStatus((prev) => ({ ...prev, [id]: 'approved' }));
  const reject = (id) => setCardStatus((prev) => ({ ...prev, [id]: 'rejected' }));

  const visible = recommendations.filter((r) => cardStatus[r.product_id] !== 'rejected');

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 1 }}>
        AI Recommendations
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Intelligent procurement suggestions based on demand forecast, reorder points, and supplier scoring.
      </Typography>

      <Grid container spacing={2.5}>
        {visible.map((rec, i) => {
          const status = cardStatus[rec.product_id];
          const supplierScorePct = rec.supplier ? Math.round(rec.supplier.composite_score * 100) : null;

          return (
            <Grid item xs={12} md={6} key={rec.product_id}>
              <Paper
                component={motion.div}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                sx={{
                  p: 2.5,
                  borderRadius: '18px',
                  border: status === 'approved' ? '1px solid rgba(22,163,74,0.35)' : '1px solid rgba(37,99,235,0.15)',
                  position: 'relative',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      bgcolor: 'rgba(37,99,235,0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SmartToyIcon sx={{ color: '#2563EB' }} />
                  </Box>
                  <Typography variant="h6" fontWeight={700} sx={{ flex: 1 }}>
                    {rec.product_name}
                  </Typography>
                  <Chip label={`${rec.confidence}% confidence`} size="small" color="primary" />
                  {status === 'approved' && (
                    <Chip label="Approved" size="small" sx={{ bgcolor: 'rgba(22,163,74,0.12)', color: '#166534' }} />
                  )}
                </Box>

                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Current Stock</Typography>
                    <Typography fontWeight={700}>{rec.current_stock}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Forecasted Demand</Typography>
                    <Typography fontWeight={700}>{rec.forecast}/week</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Reorder Point</Typography>
                    <Typography fontWeight={700}>{Math.ceil(rec.reorder_point)}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Recommended Order Qty</Typography>
                    <Typography fontWeight={700} sx={{ color: '#2563EB' }}>{rec.recommended_qty} units</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Recommended Supplier</Typography>
                    <Typography fontWeight={700}>{rec.supplier?.supplier_name || '—'}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Supplier Score</Typography>
                    <Typography fontWeight={700}>{supplierScorePct !== null ? `${supplierScorePct}%` : '—'}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Expected Delivery</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocalShippingIcon sx={{ fontSize: 15, color: '#64748B' }} />
                      <Typography fontWeight={700} fontSize="0.875rem">{expectedDelivery(rec.supplier?.lead_time_days || rec.lead_time_days)}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Est. Cost</Typography>
                    <Typography fontWeight={700}>{formatCurrency(rec.estimated_cost)}</Typography>
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <Typography variant="caption" color="text.secondary">Est. Savings</Typography>
                    <Typography fontWeight={700} sx={{ color: '#16A34A' }}>{formatCurrency(rec.savings)}</Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ mb: 1.5 }} />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  Reason
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {rec.ai_reason}
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={rec.confidence}
                  sx={{ mb: 2, borderRadius: 4, height: 6, bgcolor: 'rgba(37,99,235,0.1)' }}
                />

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant={status === 'approved' ? 'contained' : 'outlined'}
                    color="success"
                    size="small"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => approve(rec.product_id)}
                    disabled={status === 'approved'}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<CancelIcon />}
                    onClick={() => reject(rec.product_id)}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<ShoppingCartCheckoutIcon />}
                    onClick={() => generatePO(rec)}
                    disabled={loadingId === rec.product_id}
                    sx={{ ml: 'auto' }}
                  >
                    {loadingId === rec.product_id ? 'Generating...' : 'Generate Purchase Order'}
                  </Button>
                </Box>
              </Paper>
            </Grid>
          );
        })}
        {visible.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: '18px' }}>
              <Typography color="text.secondary">
                No AI recommendations at this time. All stock levels are healthy.
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
