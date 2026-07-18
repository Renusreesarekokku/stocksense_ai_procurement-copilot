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
  Chip,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useApp } from '../context/AppContext';
import DataTable from '../components/DataTable';

const statusColors = {
  Pending: { bg: 'rgba(245,158,11,0.15)', color: '#F59E0B' },
  Delivered: { bg: 'rgba(34,197,94,0.15)', color: '#22C55E' },
  Cancelled: { bg: 'rgba(239,68,68,0.15)', color: '#EF4444' },
};

export default function PurchaseOrders() {
  const { purchaseOrders, products, suppliers, handleCreatePO, handleGeneratePO, handleApprovePO } = useApp();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [form, setForm] = useState({ product_id: '', supplier_id: '', quantity: '' });

  const approve = async (id) => {
    setApprovingId(id);
    try {
      await handleApprovePO(id);
    } finally {
      setApprovingId(null);
    }
  };

  const enriched = purchaseOrders.map((po) => ({
    ...po,
    product_name: products.find((p) => p.product_id === po.product_id)?.product_name || po.product_id,
    supplier_name: suppliers.find((s) => s.supplier_id === po.supplier_id)?.supplier_name || po.supplier_id,
  }));

  const columns = [
    { id: 'purchase_order_id', label: 'PO ID' },
    { id: 'product_name', label: 'Product' },
    { id: 'supplier_name', label: 'Supplier' },
    { id: 'quantity', label: 'Qty' },
    { id: 'order_date', label: 'Order Date' },
    { id: 'expected_delivery', label: 'Delivery' },
    { id: 'status', label: 'Status' },
    { id: 'actions', label: 'Actions' },
  ];

  const submit = async () => {
    setLoading(true);
    try {
      await handleCreatePO({
        product_id: form.product_id,
        supplier_id: form.supplier_id || undefined,
        quantity: form.quantity ? parseInt(form.quantity, 10) : undefined,
      });
      setOpen(false);
      setForm({ product_id: '', supplier_id: '', quantity: '' });
    } finally {
      setLoading(false);
    }
  };

  const autoGenerate = async () => {
    setLoading(true);
    try {
      await handleGeneratePO({ auto_select_supplier: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h5" fontWeight={700}>
          Purchase Orders
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<AutoFixHighIcon />} onClick={autoGenerate} disabled={loading}>
            AI Generate POs
          </Button>
          <Button variant="contained" startIcon={<AddShoppingCartIcon />} onClick={() => setOpen(true)}>
            Create Purchase Order
          </Button>
        </Box>
      </Box>

      <DataTable
        columns={columns}
        rows={enriched}
        searchKeys={['purchase_order_id', 'product_name', 'supplier_name', 'status']}
        getRowId={(r) => r.purchase_order_id}
        renderCell={(id, row) => {
          if (id === 'status') {
            const cfg = statusColors[row.status] || statusColors.Pending;
            return (
              <Chip label={row.status} size="small" sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600 }} />
            );
          }
          if (id === 'actions') {
            if (row.status !== 'Pending') return '—';
            return (
              <Button
                size="small"
                variant="outlined"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={() => approve(row.purchase_order_id)}
                disabled={approvingId === row.purchase_order_id}
              >
                {approvingId === row.purchase_order_id ? 'Approving...' : 'Approve'}
              </Button>
            );
          }
          return row[id];
        }}
      />

      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: '16px' } }}>
        <DialogTitle>Create Purchase Order</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2, minWidth: 420 }}>
          <TextField
            select
            label="Product"
            value={form.product_id}
            onChange={(e) => setForm({ ...form, product_id: e.target.value })}
          >
            {products.map((p) => (
              <MenuItem key={p.product_id} value={p.product_id}>
                {p.product_name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Supplier (optional — AI picks best)"
            value={form.supplier_id}
            onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
          >
            <MenuItem value="">Auto-select best supplier</MenuItem>
            {suppliers.map((s) => (
              <MenuItem key={s.supplier_id} value={s.supplier_id}>
                {s.supplier_name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Quantity (optional — AI recommends)"
            type="number"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit} disabled={loading || !form.product_id}>
            {loading ? 'Creating...' : 'Create PO'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
