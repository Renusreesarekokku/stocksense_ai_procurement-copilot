export const STATUS = {
  HEALTHY: 'healthy',
  LOW: 'low',
  CRITICAL: 'critical',
  OUT: 'out',
};

export function getStockStatus(currentStock, reorderPoint) {
  const stock = Number(currentStock) || 0;
  const rop = Number(reorderPoint) || 0;

  if (stock === 0) return STATUS.OUT;
  if (rop <= 0) {
    if (stock < 20) return STATUS.CRITICAL;
    if (stock < 50) return STATUS.LOW;
    return STATUS.HEALTHY;
  }
  if (stock <= rop * 0.5) return STATUS.CRITICAL;
  if (stock <= rop) return STATUS.LOW;
  return STATUS.HEALTHY;
}

export const statusConfig = {
  [STATUS.HEALTHY]: { label: 'Healthy', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
  [STATUS.LOW]: { label: 'Low Stock', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  [STATUS.CRITICAL]: { label: 'Critical', color: '#EF4444', bg: 'rgba(239,68,68,0.15)' },
  [STATUS.OUT]: { label: 'Out of Stock', color: '#94A3B8', bg: 'rgba(148,163,184,0.12)' },
};

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(value || 0);
}
