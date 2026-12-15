// src/pages/EmbeddingModelsPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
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
  Memory as MemoryIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { EmbeddingModelService } from '../../services/EmbeddingModelService';
import { selectUserId } from '../../redux/UserSlice';
import { toast } from '../../components/toast/ToastProvider';

/* ---------- helpers ---------- */
const emptyForm = { name: '', provider: '' };

const extractError = (err) =>
  err?.response?.data?.detail ||
  err?.response?.data?.message ||
  err?.message ||
  'Something went wrong';

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
};

const EmbeddingModelsPage = () => {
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

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  /* ---------- load ---------- */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await EmbeddingModelService.getAllEmbeddingModels();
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
      [r.name, r.provider, String(r.user_id)]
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
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id ?? row.embedding_model_id ?? row._id);
    setForm({
      name: row.name ?? '',
      provider: row.provider ?? '',
    });
    setFormErrors({});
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
    if (!form.provider.trim()) e.provider = 'Provider is required';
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
      provider: form.provider.trim(),
      user_id: Number(userId),
    };

    setSaving(true);
    try {
      if (editingId == null) {
        await EmbeddingModelService.createEmbeddingModel(payload);
        toast.success('Embedding Model created');
      } else {
        await EmbeddingModelService.updateEmbeddingModel(editingId, payload);
        toast.success('Embedding Model updated');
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
    const id = deleteTarget.id ?? deleteTarget.embedding_model_id ?? deleteTarget._id;
    setDeleting(true);
    try {
      await EmbeddingModelService.deleteEmbeddingModel(id);
      toast.success('Embedding Model deleted');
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
            <MemoryIcon sx={{ color: '#00ff88' }} />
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
              Embedding Models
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
            New Embedding Model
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
              {['Name', 'Provider', 'Status', 'Created', 'Actions'].map((h) => (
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
                    {search
                      ? 'No matches for your search.'
                      : 'No Embedding Models yet — create one to get started.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paged.map((row) => {
                const id = row.id ?? row.embedding_model_id ?? row._id;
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
                    <TableCell>
                      <Chip
                        label={row.provider}
                        size="small"
                        sx={{
                          maxWidth: 240,
                          fontSize: '0.72rem',
                          background: 'rgba(0,229,255,0.1)',
                          color: '#00e5ff',
                          border: '1px solid rgba(0,229,255,0.25)',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={
                          <CheckCircleIcon
                            sx={{ fontSize: '14px !important', color: '#00ff88 !important' }}
                          />
                        }
                        label={row.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          fontSize: '0.72rem',
                          background: row.isActive
                            ? 'rgba(0,255,136,0.08)'
                            : 'rgba(255,255,255,0.06)',
                          color: row.isActive ? '#00ff88' : 'rgba(255,255,255,0.5)',
                          border: row.isActive
                            ? '1px solid rgba(0,255,136,0.25)'
                            : '1px solid rgba(255,255,255,0.15)',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.8rem' }}>
                      {formatDate(row.created_at)}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => openEdit(row)}
                          sx={{
                            color: 'rgba(255,255,255,0.6)',
                            '&:hover': { color: '#00e5ff' },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTarget(row)}
                          sx={{
                            color: 'rgba(255,255,255,0.6)',
                            '&:hover': { color: '#ff5c8a' },
                          }}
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
          {editingId == null ? 'New Embedding Model' : 'Edit Embedding Model'}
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
              label="Provider"
              fullWidth
              required
              placeholder="e.g. openai, cohere, huggingface"
              value={form.provider}
              onChange={(e) => setForm((f) => ({ ...f, provider: e.target.value }))}
              error={!!formErrors.provider}
              helperText={formErrors.provider}
            />
            {/* userId is sent silently in the payload — no input needed */}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            onClick={closeDialog}
            disabled={saving}
            sx={{ color: 'rgba(255,255,255,0.7)' }}
          >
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
        <DialogTitle sx={{ color: '#ff5c8a', fontWeight: 700 }}>
          Delete Embedding Model?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action
            cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            sx={{ color: 'rgba(255,255,255,0.7)' }}
          >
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
    </Box>
  );
};

export default EmbeddingModelsPage;