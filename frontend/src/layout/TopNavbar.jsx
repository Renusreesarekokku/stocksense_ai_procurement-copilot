import { AppBar, Toolbar, Box, Typography, IconButton, Chip } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useApp } from '../context/AppContext';

export default function TopNavbar() {
  const { refreshAll, stats, loading } = useApp();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'rgba(248,250,252,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(15,23,42,0.06)',
        color: '#0F172A',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Procurement Command Center
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748B' }}>
            Real-time inventory intelligence powered by AI
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Chip
            label={`${stats.pendingApprovals} Pending`}
            size="small"
            sx={{ bgcolor: 'rgba(217,119,6,0.1)', color: '#B45309' }}
          />
          <Chip
            label={`${stats.lowStock} Low Stock`}
            size="small"
            sx={{ bgcolor: 'rgba(220,38,38,0.1)', color: '#B91C1C' }}
          />
          <IconButton onClick={refreshAll} disabled={loading} sx={{ color: '#64748B' }}>
            <RefreshIcon />
          </IconButton>
          <IconButton sx={{ color: '#64748B' }}>
            <NotificationsIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
