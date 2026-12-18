// src/pages/LLMModelsPage.jsx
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
  SmartToy as SmartToyIcon,
  CheckCircle as CheckCircleIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  VpnKey as KeyIcon,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { LLMModelService } from '../../services/LLMModelService';
import { selectUserId } from '../../redux/UserSlice';
import { selectPageAccent } from '../../redux/ThemeSlice';
import { toast } from '../../components/toast/ToastProvider';

/* ---------- helpers ---------- */
const emptyForm = { model_name: '', provider: '', api_key: '' };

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

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
};

const LLMModelsPage = () => {
  /* ---------- redux ---------- */
  const userId = useSelector(selectUserId);
  const accent = useSelector(selectPageAccent('llmModels')); // neon cyan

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

  /* ---------- load ---------- */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await LLMModelService.getAllLLMModels();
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
      [r.model_name, r.provider, String(r.user_id)]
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
    setEditingId(row.id ?? row.llm_model_id ?? row._id);
    setForm({
      model_name: row.model_name ?? '',
      provider: row.provider ?? '',
      api_key: '', // never prefill the real key from server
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
    if (!form.model_name.trim()) e.model_name = 'Model name is required';
    if (!form.provider.trim()) e.provider = 'Provider is required';
    // api_key required on create; optional on edit (keeps existing)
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
      model_name: form.model_name.trim(),
      provider: form.provider.trim(),
      user_id: Number(userId),
    };
    // include api_key only when provided (so edit doesn't wipe existing key)
    if (form.api_key.trim()) payload.api_key = form.api_key.trim();

    setSaving(true);
    try {
      if (editingId == null) {
        await LLMModelService.createLLMModel(payload);
        toast.success('LLM Model created');
      } else {
        await LLMModelService.updateLLMModel(editingId, payload);
        toast.success('LLM Model updated');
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
    const id = deleteTarget.id ?? deleteTarget.llm_model_id ?? deleteTarget._id;
    setDeleting(true);
    try {
      await LLMModelService.deleteLLMModel(id);
      toast.success('LLM Model deleted');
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
              background: `${accent}1a`,
              border: `1px solid ${accent}59`,
              boxShadow: `0 0 20px ${accent}40`,
            }}
          >
            <SmartToyIcon sx={{ color: accent }} />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                background: `linear-gradient(45deg, ${accent}, #00ff88)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              LLM Models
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
                '& fieldset': { borderColor: `${accent}40` },
                '&:hover fieldset': { borderColor: `${accent}73` },
                '&.Mui-focused fieldset': { borderColor: accent },
              },
            }}
          />
          <Tooltip title="Refresh">
            <IconButton
              onClick={load}
              disabled={loading}
              sx={{
                color: accent,
                border: `1px solid ${accent}4d`,
                background: `${accent}0f`,
                '&:hover': { background: `${accent}26` },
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
              background: `linear-gradient(45deg, ${accent}, #00ff88)`,
              color: '#000',
              fontWeight: 700,
              boxShadow: `0 0 20px ${accent}66`,
              '&:hover': {
                background: `linear-gradient(45deg, ${accent}, #00ff88)`,
                boxShadow: `0 0 30px ${accent}b3`,
              },
            }}
          >
            New LLM Model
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
          border: `1px solid ${accent}26`,
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ background: `${accent}0f` }}>
              {['Model Name', 'Provider', 'API Key', 'Status', 'Created', 'Actions'].map(
                (h) => (
                  <TableCell
                    key={h}
                    sx={{
                      color: 'rgba(255,255,255,0.7)',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      borderBottom: `1px solid ${accent}33`,
                    }}
                  >
                    {h}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} sx={{ color: accent }} />
                </TableCell>
              </TableRow>
            ) : paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                    {search
                      ? 'No matches for your search.'
                      : 'No LLM Models yet — create one to get started.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paged.map((row) => {
                const id = row.id ?? row.llm_model_id ?? row._id;
                return (
                  <TableRow
                    key={id}
                    hover
                    sx={{
                      '&:hover': { background: `${accent}0a` },
                      '& td': { borderBottom: '1px solid rgba(255,255,255,0.06)' },
                    }}
                  >
                    <TableCell sx={{ color: '#fff', fontWeight: 600 }}>
                      {row.model_name}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.provider}
                        size="small"
                        sx={{
                          maxWidth: 240,
                          fontSize: '0.72rem',
                          background: `${accent}14`,
                          color: accent,
                          border: `1px solid ${accent}40`,
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={
                          <KeyIcon
                            sx={{ fontSize: '14px !important', color: `${accent} !important` }}
                          />
                        }
                        label={maskKey(row.api_key ?? row.apiKey)}
                        size="small"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.72rem',
                          background: `${accent}14`,
                          color: accent,
                          border: `1px solid ${accent}40`,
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
                            '&:hover': { color: accent },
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
            '.MuiTablePagination-selectIcon': { color: accent },
            '.MuiIconButton-root': { color: accent },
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
            border: `1px solid ${accent}40`,
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            background: `linear-gradient(45deg, ${accent}, #00ff88)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {editingId == null ? 'New LLM Model' : 'Edit LLM Model'}
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Model Name"
              fullWidth
              required
              placeholder="e.g. gpt-4o, llama-3-70b"
              value={form.model_name}
              onChange={(e) => setForm((f) => ({ ...f, model_name: e.target.value }))}
              error={!!formErrors.model_name}
              helperText={formErrors.model_name}
            />
            <TextField
              label="Provider"
              fullWidth
              required
              placeholder="e.g. openai, anthropic, groq"
              value={form.provider}
              onChange={(e) => setForm((f) => ({ ...f, provider: e.target.value }))}
              error={!!formErrors.provider}
              helperText={formErrors.provider}
            />
            <TextField
              label="API Key"
              fullWidth
              required={editingId == null}
              type={showKey ? 'text' : 'password'}
              placeholder={
                editingId == null ? 'Enter API key' : 'Leave blank to keep existing key'
              }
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
                    <KeyIcon fontSize="small" sx={{ color: `${accent}99` }} />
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
                      {showKey ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {/* user_id is sent silently in the payload — no input needed */}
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
              background: `linear-gradient(45deg, ${accent}, #00ff88)`,
              color: '#000',
              fontWeight: 700,
              '&:hover': {
                background: `linear-gradient(45deg, ${accent}, #00ff88)`,
              },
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
          Delete LLM Model?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Are you sure you want to delete <strong>{deleteTarget?.model_name}</strong>? This
            action cannot be undone.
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
              '&:hover': {
                background: 'linear-gradient(45deg, #ff5c8a, #ff0088)',
              },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LLMModelsPage;