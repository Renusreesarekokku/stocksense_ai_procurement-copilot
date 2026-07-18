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
  MenuItem,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { useApp } from '../context/AppContext';
import DataTable, { StatusBadge } from '../components/DataTable';
import { statusConfig } from '../utils/stockStatus';

export default function InventoryPage() {
  const { enrichedInventory, handleUpdateStock } = useApp();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ mode: 'set', value: '' });

  const columns = [
    { id: 'product_id', label: 'ID' },
    { id: 'product_name', label: 'Product' },
    { id: 'current_stock', label: 'Stock' },
    { id: 'reorder_point', label: 'Reorder Point' },
    { id: 'status', label: 'Status' },
    { id: 'actions', label: 'Actions' },
  ];

  const openEdit = (row) => {
    setSelected(row);
    setForm({ mode: 'set', value: row.current_stock });
    setOpen(true);
  };

  const submit = async () => {
    setLoading(true);
    try {
      const val = parseInt(form.value, 10);
      if (form.mode === 'set') {
        await handleUpdateStock(selected.product_id, { current_stock: val });
      } else {
        await handleUpdateStock(selected.product_id, { adjustment: val });
      }
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>
        Inventory Management
      </Typography>

      <DataTable
        columns={columns}
        rows={enrichedInventory}
        searchKeys={['product_id', 'product_name']}
        getRowId={(r) => r.product_id}
        renderCell={(id, row) => {
          if (id === 'status') return <StatusBadge status={row.status} config={statusConfig} />;
          if (id === 'reorder_point') return Math.ceil(row.reorder_point);
          if (id === 'actions')
            return (
              <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(row)}>
                Update Stock
              </Button>
            );
          return row[id];
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: '16px' } }}>
        <DialogTitle>Update Stock — {selected?.product_name}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2, minWidth: 400 }}>
          <TextField select label="Mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
            <MenuItem value="set">Set absolute stock</MenuItem>
            <MenuItem value="adjust">Adjust by amount</MenuItem>
          </TextField>
          <TextField
            label={form.mode === 'set' ? 'New stock level' : 'Adjustment (+/-)'}
            type="number"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={loading}>
            {loading ? 'Updating...' : 'Update Stock'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
