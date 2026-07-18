import { Box, Typography, Chip } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { motion } from 'framer-motion';

export default function CriticalAlertCard({ product }) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      sx={{
        p: 2,
        borderRadius: '14px',
        background: 'rgba(220,38,38,0.05)',
        border: '1px solid rgba(220,38,38,0.25)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <WarningAmberIcon sx={{ color: '#DC2626', fontSize: 26 }} />
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#991B1B' }}>
              {product.product_name}
            </Typography>
            <Chip
              label="Immediate Action Required"
              size="small"
              sx={{
                bgcolor: 'rgba(220,38,38,0.12)',
                color: '#991B1B',
                fontWeight: 600,
                fontSize: '0.65rem',
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#B91C1C' }}>
            Stock: {product.current_stock} units · Reorder point: {Math.ceil(product.reorder_point)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
