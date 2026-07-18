import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useMemo, useState } from 'react';

export default function DataTable({
  columns,
  rows,
  searchKeys = [],
  renderCell,
  getRowId = (row) => row.id,
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((row) =>
      searchKeys.some((key) => String(row[key] ?? '').toLowerCase().includes(q))
    );
  }, [rows, search, searchKeys]);

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      <TextField
        size="small"
        placeholder="Search..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: '#64748B' }} />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2, minWidth: 280 }}
      />
      <TableContainer
        sx={{
          borderRadius: '16px',
          border: '1px solid rgba(15,23,42,0.08)',
          maxHeight: 520,
        }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.id}>{col.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((row) => (
              <TableRow
                key={getRowId(row)}
                hover
                sx={{
                  '&:hover': { bgcolor: 'rgba(59,130,246,0.06)' },
                  transition: 'background 0.2s',
                }}
              >
                {columns.map((col) => (
                  <TableCell key={col.id}>
                    {renderCell ? renderCell(col.id, row) : row[col.id]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 8, 15, 25]}
        sx={{ color: '#64748B' }}
      />
    </Box>
  );
}

export function StatusBadge({ status, config }) {
  const cfg = config[status] || config.healthy;
  return (
    <Chip
      label={cfg.label}
      size="small"
      sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600, border: `1px solid ${cfg.color}33` }}
    />
  );
}
