import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Sidebar, { DRAWER_WIDTH, COLLAPSED_WIDTH } from './Sidebar';
import TopNavbar from './TopNavbar';

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const margin = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(180deg, #EEF2FB 0%, #F3F6FC 40%, #F8FAFC 100%)' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: `${margin}px`,
          transition: 'margin 0.3s ease',
          minWidth: 0,
        }}
      >
        <TopNavbar />
        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
