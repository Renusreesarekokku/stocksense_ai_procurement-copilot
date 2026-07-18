import { Box, Typography, Paper, Switch, FormControlLabel, Divider } from '@mui/material';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const { refreshAll } = useApp();

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>
        Settings
      </Typography>

      <Paper sx={{ p: 3, borderRadius: '18px', maxWidth: 600 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Application Preferences
        </Typography>
        <FormControlLabel control={<Switch defaultChecked />} label="Enable reorder point notifications" />
        <FormControlLabel control={<Switch defaultChecked />} label="Auto-refresh dashboard after actions" />
        <FormControlLabel control={<Switch defaultChecked />} label="Show AI recommendation popups" />
        <Divider sx={{ my: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Backend API: http://127.0.0.1:8000
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Click refresh in the top navbar to sync all data from the server.
        </Typography>
      </Paper>
    </Box>
  );
}
