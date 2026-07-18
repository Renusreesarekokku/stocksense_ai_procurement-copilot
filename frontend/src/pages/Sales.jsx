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
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import { useApp } from '../context/AppContext';
import DataTable from '../components/DataTable';

export default function Sales() {
  const { sales, products, handleRecordSale } = useApp();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ product_id: '', quantity_sold: '' });

  const enrichedSales = sales.map((s) => ({
    ...s,
    product_name: products.find((p) => p.product_id === s.product_id)?.product_name || s.product_id,
  }));

  const columns = [
    { id: 'sales_id', label: 'Sale ID' },
    { id: 'sales_date', label: 'Date' },
    { id: 'product_name', label: 'Product' },
    { id: 'quantity_sold', label: 'Quantity' },
  ];

  const submit = async () => {
    setLoading(true);
    try {
      await handleRecordSale({
        product_id: form.product_id,
        quantity_sold: parseInt(form.quantity_sold, 10),
      });
      setOpen(false);
      setForm({ product_id: '', quantity_sold: '' });
    } catch (err) {
      /* toast handled in context */
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Sales
        </Typography>
        <Button variant="contained" startIcon={<PointOfSaleIcon />} onClick={() => setOpen(true)}>
          Record Sale
        </Button>
      </Box>

      <DataTable
        columns={columns}
        rows={enrichedSales}
        searchKeys={['sales_id', 'product_name']}
        getRowId={(r) => r.sales_id}
      />

      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: '16px' } }}>
        <DialogTitle>Record Sale</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2, minWidth: 400 }}>
          <TextField
            select
            label="Product"
            value={form.product_id}
            onChange={(e) => setForm({ ...form, product_id: e.target.value })}
          >
            {products.map((p) => (
              <MenuItem key={p.product_id} value={p.product_id}>
                {p.product_name} ({p.product_id})
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Quantity Sold"
            type="number"
            value={form.quantity_sold}
            onChange={(e) => setForm({ ...form, quantity_sold: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={loading || !form.product_id}>
            {loading ? 'Recording...' : 'Record Sale'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
