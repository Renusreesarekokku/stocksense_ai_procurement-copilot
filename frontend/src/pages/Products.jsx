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
  Grid,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useApp } from '../context/AppContext';
import DataTable from '../components/DataTable';
import { formatCurrency } from '../utils/stockStatus';

export default function Products() {
  const { enrichedInventory, handleAddProduct } = useApp();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    product_id: '',
    product_name: '',
    category: '',
    unit: 'pcs',
    cost_price: '',
  });

  const columns = [
    { id: 'product_id', label: 'ID' },
    { id: 'product_name', label: 'Name' },
    { id: 'category', label: 'Category' },
    { id: 'unit', label: 'Unit' },
    { id: 'cost_price', label: 'Cost' },
    { id: 'current_stock', label: 'Stock' },
  ];

  const submit = async () => {
    setLoading(true);
    try {
      await handleAddProduct({ ...form, cost_price: parseFloat(form.cost_price) });
      setOpen(false);
      setForm({ product_id: '', product_name: '', category: '', unit: 'pcs', cost_price: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Products
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Add Product
        </Button>
      </Box>

      <DataTable
        columns={columns}
        rows={enrichedInventory}
        searchKeys={['product_id', 'product_name', 'category']}
        getRowId={(r) => r.product_id}
        renderCell={(id, row) => {
          if (id === 'cost_price') return formatCurrency(row.cost_price);
          return row[id];
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: '16px', minWidth: 480 } }}>
        <DialogTitle>Add Product</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {['product_id', 'product_name', 'category', 'unit', 'cost_price'].map((field) => (
              <Grid item xs={12} sm={6} key={field}>
                <TextField
                  fullWidth
                  label={field.replace('_', ' ')}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={loading}>
            {loading ? 'Saving...' : 'Add Product'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
