import { Box, Typography, Paper, Grid, Chip } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HistoryIcon from '@mui/icons-material/History';
import TimelineIcon from '@mui/icons-material/Timeline';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import CalculateIcon from '@mui/icons-material/Calculate';
import StoreIcon from '@mui/icons-material/Store';
import SavingsIcon from '@mui/icons-material/Savings';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useApp } from '../context/AppContext';

const steps = [
  { label: 'Sales History', icon: HistoryIcon, color: '#2563EB', desc: 'Historical weekly sales pulled per product' },
  { label: 'Weighted Moving Average Forecast', icon: TimelineIcon, color: '#0891B2', desc: 'Recent weeks weighted more heavily' },
  { label: 'Current Inventory', icon: Inventory2Icon, color: '#16A34A', desc: 'Live stock levels from warehouse' },
  { label: 'Reorder Point Calculation', icon: CalculateIcon, color: '#D97706', desc: '(Avg. daily demand × lead time) + safety stock' },
  { label: 'Supplier Comparison', icon: StoreIcon, color: '#7C3AED', desc: 'Price, lead time & reliability scored' },
  { label: 'Cost Optimization', icon: SavingsIcon, color: '#DB2777', desc: 'Lowest total cost path selected' },
  { label: 'AI Recommendation', icon: SmartToyIcon, color: '#2563EB', desc: 'Final order quantity & supplier suggested' },
];

export default function AIDecisionEngine() {
  const { recommendations } = useApp();

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 1 }}>
        AI Decision Engine
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        How StockSense turns sales history into a procurement recommendation — step by step.
      </Typography>

      <Paper sx={{ p: 3, borderRadius: '18px', mb: 3 }}>
        <Grid container spacing={1} alignItems="stretch" wrap="nowrap" sx={{ overflowX: 'auto', pb: 1 }}>
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <Box key={step.label} sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                <Box
                  sx={{
                    width: 168,
                    p: 2,
                    borderRadius: '14px',
                    bgcolor: `${step.color}0D`,
                    border: `1px solid ${step.color}33`,
                    textAlign: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      mx: 'auto',
                      mb: 1,
                      borderRadius: '10px',
                      bgcolor: `${step.color}1A`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon sx={{ color: step.color, fontSize: 20 }} />
                  </Box>
                  <Typography variant="body2" fontWeight={700} sx={{ mb: 0.5, lineHeight: 1.2 }}>
                    {step.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2, display: 'block' }}>
                    {step.desc}
                  </Typography>
                </Box>
                {i < steps.length - 1 && <ArrowForwardIcon sx={{ mx: 0.5, color: '#CBD5E1', flexShrink: 0 }} />}
              </Box>
            );
          })}
        </Grid>
      </Paper>

      <Typography variant="h6" sx={{ mb: 2 }}>
        Live Calculations
      </Typography>
      <Grid container spacing={2.5}>
        {recommendations.map((rec) => {
          const avgDaily = rec.average_daily_demand || 0;
          const leadTime = rec.lead_time_days || 0;
          const safetyStock = rec.safety_stock || 0;
          const reorderPoint = rec.reorder_point || 0;
          return (
            <Grid item xs={12} md={6} key={rec.product_id}>
              <Paper sx={{ p: 2.5, borderRadius: '18px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ flex: 1 }}>
                    {rec.product_name}
                  </Typography>
                  <Chip label={`Order ${rec.recommended_qty} units`} size="small" color="primary" />
                </Box>

                <Box sx={{ fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 2, bgcolor: '#F8FAFC', borderRadius: '12px', p: 2 }}>
                  <Typography component="div" variant="body2" sx={{ fontFamily: 'inherit' }}>
                    Average Daily Sales = <b>{avgDaily}</b>
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ fontFamily: 'inherit' }}>
                    Lead Time = <b>{leadTime} days</b>
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ fontFamily: 'inherit' }}>
                    Safety Stock = <b>{safetyStock}</b>
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ fontFamily: 'inherit', color: '#2563EB' }}>
                    Reorder Point = ({avgDaily} × {leadTime}) + {safetyStock} = <b>{Math.ceil(reorderPoint)}</b>
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ fontFamily: 'inherit', mt: 1 }}>
                    Current Stock = <b>{rec.current_stock}</b>
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ fontFamily: 'inherit', color: '#16A34A', mt: 1 }}>
                    Recommendation: Order <b>{rec.recommended_qty} units</b>
                  </Typography>
                </Box>

                {rec.supplier && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
                    Best supplier: <b>{rec.supplier.supplier_name}</b> — score{' '}
                    {Math.round(rec.supplier.composite_score * 100)}%, {rec.supplier.lead_time_days}-day lead time,{' '}
                    ₹{rec.supplier.supplier_price}/unit
                  </Typography>
                )}
              </Paper>
            </Grid>
          );
        })}
        {recommendations.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: '18px' }}>
              <Typography color="text.secondary">
                No live calculations right now — all products are above their reorder point.
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
