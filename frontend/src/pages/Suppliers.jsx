import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useApp } from '../context/AppContext';
import DataTable from '../components/DataTable';

export default function Suppliers() {
  const { suppliers, handleAddSupplier } = useApp();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ supplier_id: '', supplier_name: '' });

  const columns = [
    { id: 'supplier_id', label: 'ID' },
    { id: 'supplier_name', label: 'Supplier Name' },
  ];

  const submit = async () => {
    setLoading(true);
    try {
      await handleAddSupplier(form);
      setOpen(false);
      setForm({ supplier_id: '', supplier_name: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Suppliers
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Supplier
        </Button>
      </Box>

      <DataTable
        columns={columns}
        rows={suppliers}
        searchKeys={['supplier_id', 'supplier_name']}
        getRowId={(r) => r.supplier_id}
      />

      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: '16px' } }}>
        <DialogTitle>Add Supplier</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2, minWidth: 400 }}>
          <TextField
            label="Supplier ID"
            value={form.supplier_id}
            onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
          />
          <TextField
            label="Supplier Name"
            value={form.supplier_name}
            onChange={(e) => setForm({ ...form, supplier_name: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={loading}>
            {loading ? 'Saving...' : 'Add Supplier'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
