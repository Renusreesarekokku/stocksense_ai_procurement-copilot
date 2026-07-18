import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Badge,
  Typography,
  Tooltip,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory2';
import StoreIcon from '@mui/icons-material/Store';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SettingsIcon from '@mui/icons-material/Settings';
import CategoryIcon from '@mui/icons-material/Category';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useApp } from '../context/AppContext';

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 72;

const navItems = [
  { path: '/', label: 'Dashboard', icon: DashboardIcon },
  { path: '/inventory', label: 'Inventory', icon: InventoryIcon, badgeKey: 'inventory' },
  { path: '/products', label: 'Products', icon: CategoryIcon },
  { path: '/suppliers', label: 'Suppliers', icon: StoreIcon },
  { path: '/sales', label: 'Sales', icon: PointOfSaleIcon },
  { path: '/purchase-orders', label: 'Purchase Orders', icon: ShoppingCartIcon },
  { path: '/analytics', label: 'Analytics', icon: AnalyticsIcon },
  { path: '/recommendations', label: 'AI Recommendations', icon: SmartToyIcon, badgeKey: 'recommendations' },
  { path: '/ai-engine', label: 'AI Decision Engine', icon: AccountTreeIcon },
  { path: '/approvals', label: 'Approval Center', icon: CheckCircleIcon, badgeKey: 'approvals' },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { badges } = useApp();
  const width = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
          bgcolor: '#FFFFFF',
          borderRight: '1px solid rgba(15,23,42,0.06)',
          transition: 'width 0.3s ease',
          overflowX: 'hidden',
        },
      }}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {!collapsed && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0F172A' }}>
              StockSense
            </Typography>
            <Typography variant="caption" sx={{ color: '#2563EB', fontWeight: 600 }}>
              AI Procurement Copilot
            </Typography>
          </Box>
        )}
        <IconButton onClick={onToggle} sx={{ color: '#64748B' }}>
          {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>

      <List sx={{ px: 1 }}>
        {navItems.map(({ path, label, icon: Icon, badgeKey }) => {
          const active = location.pathname === path;
          const badgeCount = badgeKey ? badges[badgeKey] : 0;
          const button = (
            <ListItemButton
              key={path}
              onClick={() => navigate(path)}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                bgcolor: active ? 'rgba(37,99,235,0.08)' : 'transparent',
                border: active ? '1px solid rgba(37,99,235,0.25)' : '1px solid transparent',
                '&:hover': { bgcolor: 'rgba(37,99,235,0.06)' },
              }}
            >
              <ListItemIcon sx={{ minWidth: collapsed ? 0 : 40, color: active ? '#2563EB' : '#64748B' }}>
                <Badge badgeContent={badgeCount || null} color="error" max={99}>
                  <Icon />
                </Badge>
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: active ? 600 : 500,
                    color: active ? '#0F172A' : '#475569',
                  }}
                />
              )}
            </ListItemButton>
          );
          return collapsed ? (
            <Tooltip key={path} title={label} placement="right">
              {button}
            </Tooltip>
          ) : (
            button
          );
        })}
      </List>
    </Drawer>
  );
}

export { DRAWER_WIDTH, COLLAPSED_WIDTH };
