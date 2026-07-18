import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2563EB', light: '#3B82F6', dark: '#1D4ED8' },
    secondary: { main: '#64748B' },
    success: { main: '#16A34A', light: '#22C55E' },
    warning: { main: '#D97706', light: '#F59E0B' },
    error: { main: '#DC2626', light: '#EF4444' },
    background: { default: '#EEF2F9', paper: '#FFFFFF' },
    text: { primary: '#0F172A', secondary: '#64748B' },
    divider: 'rgba(15,23,42,0.08)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(180deg, #EEF2FB 0%, #F3F6FC 40%, #F8FAFC 100%)',
          scrollbarColor: '#CBD5E1 #F8FAFC',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#FFFFFF',
          border: '1px solid rgba(15,23,42,0.06)',
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.04)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, padding: '10px 20px', boxShadow: 'none' },
        containedPrimary: {
          background: '#2563EB',
          boxShadow: '0 1px 2px rgba(37,99,235,0.3)',
          '&:hover': {
            background: '#1D4ED8',
            boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
          },
        },
        outlined: {
          borderColor: 'rgba(15,23,42,0.15)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { backgroundColor: '#F8FAFC', fontWeight: 600, color: '#64748B' },
        root: { borderBottom: '1px solid rgba(15,23,42,0.06)' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  },
});

export default theme;
