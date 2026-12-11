// src/pages/VectorDBsPage.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Snackbar,
  Chip,
  InputAdornment,
  TablePagination,
  Stack,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Storage as StorageIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  VpnKey as KeyIcon,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { VectorDbService } from '../../services/VectorDBService';
import { selectUserId } from '../../redux/UserSlice';
import { toast } from '../../components/toast/ToastProvider';

/* ---------- helpers ---------- */
const emptyForm = { name: '', description: '', endpoint: '', api_key: '' };

const extractError = (err) =>
  err?.response?.data?.detail ||
  err?.response?.data?.message ||
  err?.message ||
  'Something went wrong';

const maskKey = (key) => {
  if (!key) return '—';
  const str = String(key);
  return str.length <= 4 ? '••••' : `${'•'.repeat(8)}${str.slice(-4)}`;
};

const VectorDBsPage = () => {
  /* ---------- redux ---------- */
  const userId = useSelector(selectUserId);

  /* ---------- state ---------- */
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null => create
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  // const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  /* ---------- load ---------- */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await VectorDbService.getAllVectorDbs();
      const list = res?.data?.data ?? res?.data ?? [];
      setRows(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /* ---------- filtering + pagination ---------- */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.description, r.endpoint, String(r.user_id)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rows, search]);

  const paged = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]
  );

  useEffect(() => {
    if (page > 0 && page * rowsPerPage >= filtered.length) setPage(0);
  }, [filtered.length, page, rowsPerPage]);

  /* ---------- dialog ---------- */
  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormErrors({});
    setShowKey(false);
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id ?? row.vector_db_id ?? row._id);
    setForm({
      name: row.name ?? '',
      description: row.description ?? '',
      endpoint: row.endpoint ?? '',
      api_key: row.api_key ?? '', // never prefill a real key from server
    });
    setFormErrors({});
    setShowKey(false);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setDialogOpen(false);
  };

  /* ---------- validation ---------- */
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.endpoint.trim()) e.endpoint = 'Endpoint is required';
    // api_key required only when creating; optional on edit (keeps existing)
    if (editingId == null && !form.api_key.trim())
      e.api_key = 'API key is required';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ---------- save ---------- */
  const handleSave = async () => {
    if (!validate()) return;
    if (userId == null) {
      toast.error('No user id available — please log in again.', 'error');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      endpoint: form.endpoint.trim(),
      user_id: Number(userId),
    };
    // include api_key only when provided (so edit doesn't wipe existing key)
    if (form.api_key.trim()) payload.api_key = form.api_key.trim();

    setSaving(true);
    try {
      if (editingId == null) {
        await VectorDbService.createVectorDb(payload);
        toast.success('Vector DB created', 'Successfull');
      } else {
        await VectorDbService.updateVectorDb(editingId, payload);
        toast.success('Vector DB updated');
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  /* ---------- delete ---------- */
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id ?? deleteTarget.vector_db_id ?? deleteTarget._id;
    setDeleting(true);
    try {
      await VectorDbService.deleteVectorDb(id);
      toast.success('Vector DB deleted');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(extractError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  /* ---------- render ---------- */
  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,255,136,0.1)',
              border: '1px solid rgba(0,255,136,0.35)',
              boxShadow: '0 0 20px rgba(0,255,136,0.25)',
            }}
          >
            <StorageIcon sx={{ color: '#00ff88' }} />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(45deg, #00ff88, #00e5ff)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Vector DBs
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              {filtered.length} total
              {userId != null && ` · user #${userId}`}
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <TextField
            size="small"
            placeholder="Search…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.4)' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              flex: { xs: 1, sm: 'unset' },
              minWidth: { sm: 240 },
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.04)',
                '& fieldset': { borderColor: 'rgba(0,255,136,0.25)' },
                '&:hover fieldset': { borderColor: 'rgba(0,255,136,0.45)' },
                '&.Mui-focused fieldset': { borderColor: '#00ff88' },
              },
            }}
          />
          <Tooltip title="Refresh">
            <IconButton
              onClick={load}
              disabled={loading}
              sx={{
                color: '#00e5ff',
                border: '1px solid rgba(0,229,255,0.3)',
                background: 'rgba(0,229,255,0.06)',
                '&:hover': { background: 'rgba(0,229,255,0.15)' },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
            sx={{
              background: 'linear-gradient(45deg, #00ff88, #00e5ff)',
              color: '#000',
              fontWeight: 700,
              boxShadow: '0 0 20px rgba(0,255,136,0.4)',
              '&:hover': {
                background: 'linear-gradient(45deg, #00ff88, #00e5ff)',
                boxShadow: '0 0 30px rgba(0,255,136,0.7)',
              },
            }}
          >
            New Vector DB
          </Button>
        </Stack>
      </Box>

      {error && (
        <Alert
          severity="error"
          onClose={() => setError(null)}
          sx={{
            mb: 2,
            background: 'rgba(255,60,90,0.1)',
            border: '1px solid rgba(255,60,90,0.3)',
            '& .MuiAlert-icon': { color: '#ff5c8a' },
          }}
        >
          {error}
        </Alert>
      )}

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          background: 'rgba(20,20,30,0.65)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(0,255,136,0.15)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ background: 'rgba(0,255,136,0.06)' }}>
              {['Name', 'Description', 'Endpoint', 'API Key', 'Actions'].map((h) => (
                <TableCell
                  key={h}
                  sx={{
                    color: 'rgba(255,255,255,0.7)',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    borderBottom: '1px solid rgba(0,255,136,0.2)',
                  }}
                >
                  {h}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} sx={{ color: '#00ff88' }} />
                </TableCell>
              </TableRow>
            ) : paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                    {search ? 'No matches for your search.' : 'No Vector DBs yet — create one to get started.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paged.map((row) => {
                const id = row.id ?? row.vector_db_id ?? row._id;
                return (
                  <TableRow
                    key={id}
                    hover
                    sx={{
                      '&:hover': { background: 'rgba(0,255,136,0.04)' },
                      '& td': { borderBottom: '1px solid rgba(255,255,255,0.06)' },
                    }}
                  >
                    <TableCell sx={{ color: '#fff', fontWeight: 600 }}>{row.name}</TableCell>
                    <TableCell sx={{ color: 'rgba(255,255,255,0.65)', maxWidth: 220 }}>
                      <Typography variant="body2" noWrap title={row.description}>
                        {row.description || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.endpoint}
                        size="small"
                        sx={{
                          maxWidth: 240,
                          fontFamily: 'monospace',
                          fontSize: '0.72rem',
                          background: 'rgba(0,229,255,0.1)',
                          color: '#00e5ff',
                          border: '1px solid rgba(0,229,255,0.25)',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<KeyIcon sx={{ fontSize: '14px !important', color: '#00ff88 !important' }} />}
                        label={maskKey(row.api_key ?? row.apiKey)}
                        size="small"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.72rem',
                          background: 'rgba(0,255,136,0.08)',
                          color: '#00ff88',
                          border: '1px solid rgba(0,255,136,0.25)',
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => openEdit(row)}
                          sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#00e5ff' } }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTarget(row)}
                          sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#ff5c8a' } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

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
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{
            color: 'rgba(255,255,255,0.7)',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            '.MuiTablePagination-selectIcon': { color: '#00ff88' },
            '.MuiIconButton-root': { color: '#00ff88' },
          }}
        />
      </TableContainer>

      {/* Create / Edit dialog */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15,15,22,0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0,255,136,0.25)',
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(45deg, #00ff88, #00e5ff)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {editingId == null ? 'New Vector DB' : 'Edit Vector DB'}
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              fullWidth
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              error={!!formErrors.name}
              helperText={formErrors.name}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={2}
              maxRows={5}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
            <TextField
              label="Endpoint"
              fullWidth
              required
              placeholder="https://vector-db.example.com"
              value={form.endpoint}
              onChange={(e) => setForm((f) => ({ ...f, endpoint: e.target.value }))}
              error={!!formErrors.endpoint}
              helperText={formErrors.endpoint}
            />
            <TextField
              label="API Key"
              fullWidth
              required={editingId == null}
              type={showKey ? 'text' : 'password'}
              placeholder={editingId == null ? 'Enter API key' : 'Leave blank to keep existing key'}
              value={form.api_key}
              onChange={(e) => setForm((f) => ({ ...f, api_key: e.target.value }))}
              error={!!formErrors.api_key}
              helperText={
                formErrors.api_key ||
                (editingId != null ? 'Leave blank to keep the current key.' : '')
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <KeyIcon fontSize="small" sx={{ color: 'rgba(0,255,136,0.6)' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setShowKey((v) => !v)}
                      edge="end"
                      aria-label={showKey ? 'Hide API key' : 'Show API key'}
                    >
                      {showKey ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {/* userId is sent silently in the payload — no input needed */}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={closeDialog} disabled={saving} sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving || userId == null}
            startIcon={saving ? <CircularProgress size={16} sx={{ color: '#000' }} /> : null}
            sx={{
              background: 'linear-gradient(45deg, #00ff88, #00e5ff)',
              color: '#000',
              fontWeight: 700,
              '&:hover': { background: 'linear-gradient(45deg, #00ff88, #00e5ff)' },
            }}
          >
            {editingId == null ? 'Create' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        PaperProps={{
          sx: {
            background: 'rgba(15,15,22,0.98)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,60,90,0.35)',
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ color: '#ff5c8a', fontWeight: 700 }}>Delete Vector DB?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting} sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleDelete}
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} /> : null}
            sx={{
              background: 'linear-gradient(45deg, #ff5c8a, #ff0088)',
              color: '#fff',
              fontWeight: 700,
              '&:hover': { background: 'linear-gradient(45deg, #ff5c8a, #ff0088)' },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          sx={{
            background: toast.severity === 'error' ? 'rgba(255,60,90,0.15)' : 'rgba(0,255,136,0.15)',
            border: `1px solid ${toast.severity === 'error' ? 'rgba(255,60,90,0.4)' : 'rgba(0,255,136,0.4)'}`,
            color: '#fff',
            backdropFilter: 'blur(12px)',
          }}
        >
          {toast.msg}
        </Alert>
      </Snackbar> */}
    </Box>
  );
};

export default VectorDBsPage;