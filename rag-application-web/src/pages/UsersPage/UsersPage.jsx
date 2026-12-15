// src/pages/UsersPage.jsx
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
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  Email as EmailIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { UserService } from '../../services/UserService';
import { selectUserId } from '../../redux/UserSlice';
import { selectPageAccent } from '../../redux/ThemeSlice';
import { toast } from '../../components/toast/ToastProvider';

/* ---------- constants ---------- */
const ROLES = ['Admin', 'User', 'Viewer', 'Editor'];

const emptyForm = { name: '', username: '', email: '', role: 'User' };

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

const UsersPage = () => {
  /* ---------- redux ---------- */
  const userId = useSelector(selectUserId);
  const accent = useSelector(selectPageAccent('users')); // neon orange

  /* ---------- state ---------- */
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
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
      const res = await UserService.getAllUsers();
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
      [r.name, r.username, r.email, r.role]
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
    setEditingId(row.id ?? row.user_id ?? row._id);
    setForm({
      name: row.name ?? '',
      username: row.username ?? '',
      email: row.email ?? '',
      role: row.role ?? 'User',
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
    if (!form.username.trim()) e.username = 'Username is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      e.email = 'Enter a valid email address';
    if (!form.role) e.role = 'Role is required';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ---------- save ---------- */
  const handleSave = async () => {
    if (!validate()) return;

    // isSuperAdmin is never set from the UI — always false on create/update
    const payload = {
      name: form.name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      role: form.role,
      isSuperAdmin: false,
    };

    setSaving(true);
    try {
      if (editingId == null) {
        await UserService.createUser(payload);
        toast.success('User created');
      } else {
        await UserService.updateUser(editingId, payload);
        toast.success('User updated');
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
    const id = deleteTarget.id ?? deleteTarget.user_id ?? deleteTarget._id;
    setDeleting(true);
    try {
      await UserService.deleteUser(id);
      toast.success('User deleted');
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
            <PeopleIcon sx={{ color: accent }} />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                background: `linear-gradient(45deg, ${accent}, #00e5ff)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Users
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
              background: `linear-gradient(45deg, ${accent}, #00e5ff)`,
              color: '#000',
              fontWeight: 700,
              boxShadow: `0 0 20px ${accent}66`,
              '&:hover': {
                background: `linear-gradient(45deg, ${accent}, #00e5ff)`,
                boxShadow: `0 0 30px ${accent}b3`,
              },
            }}
          >
            New User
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
              {['Name', 'Username', 'Email', 'Role', 'Status', 'Created', 'Actions'].map(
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
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} sx={{ color: accent }} />
                </TableCell>
              </TableRow>
            ) : paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                    {search ? 'No matches for your search.' : 'No Users yet — create one to get started.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paged.map((row) => {
                const id = row.id ?? row.user_id ?? row._id;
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
                      {row.name}
                    </TableCell>
                    <TableCell sx={{ color: 'rgba(255,255,255,0.75)', fontFamily: 'monospace', fontSize: '0.8rem' }}>
                      @{row.username}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<EmailIcon sx={{ fontSize: '14px !important', color: `${accent} !important` }} />}
                        label={row.email}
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
                        label={row.role}
                        size="small"
                        sx={{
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
            background: `linear-gradient(45deg, ${accent}, #00e5ff)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {editingId == null ? 'New User' : 'Edit User'}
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
              label="Username"
              fullWidth
              required
              placeholder="e.g. ragnar"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              error={!!formErrors.username}
              helperText={formErrors.username}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon fontSize="small" sx={{ color: `${accent}99` }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Email"
              fullWidth
              required
              type="email"
              placeholder="user@example.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={!!formErrors.email}
              helperText={formErrors.email}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon fontSize="small" sx={{ color: `${accent}99` }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="Role"
              fullWidth
              required
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              error={!!formErrors.role}
              helperText={formErrors.role}
              SelectProps={{ native: false }}
            >
              {ROLES.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
            {/* isSuperAdmin is intentionally not exposed in the UI — always sent as false */}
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
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} sx={{ color: '#000' }} /> : null}
            sx={{
              background: `linear-gradient(45deg, ${accent}, #00e5ff)`,
              color: '#000',
              fontWeight: 700,
              '&:hover': {
                background: `linear-gradient(45deg, ${accent}, #00e5ff)`,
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
          Delete User?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This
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

export default UsersPage;