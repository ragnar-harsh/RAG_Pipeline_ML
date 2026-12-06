// import { useEffect } from 'react';
// import { useParams } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { Box, Typography } from '@mui/material';
// import { fetchProjects } from '../../redux/ProjectSlice';

// export const ProjectAgents = () => {
//   const params = useParams();
//   // Fallback in case the route defines :id or :project_id instead of :projectId
//   const projectId = params.projectId ?? params.id ?? params.project_id;

//   const dispatch = useDispatch();
//   const projectsState = useSelector((state) => state.projects);
//   const projectList = Array.isArray(projectsState?.items)
//     ? projectsState.items
//     : Array.isArray(projectsState?.projects)
//     ? projectsState.projects
//     : [];

//   const project = projectList.find(
//     (item) => String(item.id ?? item._id) === String(projectId)
//   );

//   useEffect(() => {
//     if (projectId && projectList.length === 0 && !projectsState?.loading) {
//       dispatch(fetchProjects());
//     }
//   }, [dispatch, params, projectId, projectList.length, projectsState?.loading]);

//   // Support both `title` and `name` fields
//   const projectName = project?.title ?? project?.name ?? 'Unknown Project';

//   return (
//     <Box sx={{ p: 3 }}>
//       <Typography variant="h5" sx={{ color: '#e0f7fa' }}>
//         {projectName}
//       </Typography>
//       <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>
//         Project ID: {projectId ?? 'Not found in URL'}
//       </Typography>
//     </Box>
//   );
// };




import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Grid, Paper, Divider, IconButton, Tooltip, Alert, Snackbar, CircularProgress,
  Avatar, Chip, TextField,
} from '@mui/material';
import {
  Add as AddIcon,
  SmartToy as AgentIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Search as SearchIcon,
  Chat as ChatIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
} from '@mui/icons-material';

import { fetchProjects } from '../../redux/ProjectSlice';
import {
  fetchAgents, createAgent, updateAgent, deleteAgent, selectAgent, clearAgentError,
} from '../../redux/AgentSlice';
import AgentCard from './AgentCard';
import AgentFormDialog from './AgentFormDialog';
import ConfigPanel from './ConfigPanel'; // your existing component
import { ConfirmDialog } from '../../components/ConfirmDialog'; // see note below

// ---- helpers ----
const getUserId = (state) => {
  const u = state?.auth?.user ?? state?.user?.profile ?? state?.user;
  return u?.id ?? u?._id ?? state?.auth?.userId ?? 1;
};

const getId = (item) => item?.id ?? item?._id;

const glassSx = {
  background: 'rgba(20,20,30,0.55)',
  backdropFilter: 'blur(18px)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 3,
  boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
};

export const ProjectAgents = () => {
  const params = useParams();
  const projectId = params.projectId ?? params.id ?? params.project_id;

  const dispatch = useDispatch();
  const navigate = useNavigate()

  // ---- Projects (same pattern you already had) ----
  const projectsState = useSelector((state) => state.projects);
  const projectList = Array.isArray(projectsState?.items)
    ? projectsState.items
    : Array.isArray(projectsState?.projects)
    ? projectsState.projects
    : [];
  const project = projectList.find((p) => String(getId(p)) === String(projectId));
  const projectName = project?.title ?? project?.name ?? 'Unknown Project';

  // ---- Agents ----
  const { items: agents, loading, saving, error } = useSelector((s) => s.agents || {});
  const userId = useSelector(getUserId);

  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState({ open: false, mode: 'create', data: null });
  const [confirm, setConfirm] = useState({ open: false, data: null });
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });




  // ---- Bootstrap ----
  useEffect(() => {
    if (projectId && projectList.length === 0 && !projectsState?.loading) {
      dispatch(fetchProjects());
    }
  }, [dispatch, projectId, projectList.length, projectsState?.loading]);

  useEffect(() => {
    dispatch(fetchAgents());
  }, [dispatch]);

  useEffect(() => {
    if (error) setToast({ open: true, msg: error, severity: 'error' });
  }, [error]);

  // Keep selected agent in sync if list updates
  useEffect(() => {
    if (!selected) return;
    const fresh = agents.find((a) => String(getId(a)) === String(getId(selected)));
    if (!fresh) setSelected(null);
    else if (fresh !== selected) setSelected(fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agents]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && selected && !dialog.open && !confirm.open) {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, dialog.open, confirm.open]);



  const handleCloseDetail = () => setSelected(null);

  const handleSelectAgent = (agent) => {
    // clicking the already-selected agent deselects it
    setSelected((prev) =>
      prev && String(getId(prev)) === String(getId(agent)) ? null : agent
    );
  };




  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const scoped = agents.filter((a) => {
      // If backend returns project-scoped data, this is harmless.
      // If it returns everything, we still keep them because the backend
      // itself may scope by user. Frontend check is on project_id if present.
      if (a.project_id != null && projectId != null) {
        return String(a.project_id) === String(projectId);
      }
      return true;
    });
    if (!q) return scoped;
    return scoped.filter(
      (a) =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q)
    );
  }, [agents, search, projectId]);




  // ---- CRUD handlers ----
  const openCreate = () => setDialog({ open: true, mode: 'create', data: null });
  const openEdit = (agent) => setDialog({ open: true, mode: 'edit', data: agent });
  const closeDialog = () => setDialog((d) => ({ ...d, open: false }));

  const handleSubmit = async (form) => {
    const payload = {
      name: form.name,
      description: form.description,
      instructions: form.instructions,
      user_id: Number(userId),
      project_id: Number(projectId),
    };

    try {
      if (dialog.mode === 'edit' && dialog.data) {
        const result = await dispatch(
          updateAgent({ id: getId(dialog.data), data: payload })
        ).unwrap();
        setToast({ open: true, msg: 'Agent updated', severity: 'success' });
        if (selected && String(getId(selected)) === String(getId(dialog.data))) {
          setSelected(result);
        }
      } else {
        const result = await dispatch(createAgent(payload)).unwrap();
        setToast({ open: true, msg: 'Agent created', severity: 'success' });
        setSelected(result);
      }
      closeDialog();
    } catch (_) {
      /* error shown via toast from slice */
    }
  };

  const askDelete = (agent) => setConfirm({ open: true, data: agent });
  const closeConfirm = () => setConfirm({ open: false, data: null });

  const confirmDelete = async () => {
    const agent = confirm.data;
    if (!agent) return;
    try {
      await dispatch(deleteAgent(getId(agent))).unwrap();
      setToast({ open: true, msg: 'Agent deleted', severity: 'success' });
    } catch (_) {}
    closeConfirm();
  };

  // ---- Render ----
  return (
    <Box sx={{ p: { xs: 2, md: 3 }, minHeight: '100vh', position: 'relative' }}>
      {/* ambient neon glow */}
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background:
            'radial-gradient(circle at 15% 15%, rgba(0,229,255,0.10), transparent 45%), radial-gradient(circle at 85% 85%, rgba(255,0,229,0.10), transparent 45%)',
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <IconButton onClick={() => window.history.back()} sx={{ color: '#00e5ff' }}>
            <ArrowBackIcon />
          </IconButton>
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {projectName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
              Project ID: {projectId ?? '—'} · Agents: {filtered.length}
            </Typography>
          </Box>

          <TextField
            size="small"
            placeholder="Search agents…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'rgba(255,255,255,0.5)' }} />,
            }}
            sx={{
              width: { xs: '100%', sm: 260 },
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 2,
                '& fieldset': { borderColor: 'rgba(0,229,255,0.3)' },
                '&:hover fieldset': { borderColor: 'rgba(0,229,255,0.55)' },
                '&.Mui-focused fieldset': { borderColor: '#00e5ff' },
              },
            }}
          />

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
            sx={{
              background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
              color: '#000',
              fontWeight: 700,
              boxShadow: '0 0 20px rgba(0,229,255,0.5)',
              '&:hover': { boxShadow: '0 0 30px rgba(0,229,255,0.8)' },
            }}
          >
            New Agent
          </Button>
        </Box>

        {/* Body */}
        <Grid container spacing={3}>
          {/* Agents list */}
          <Grid item xs={12} lg={selected ? 5 : 12}>
            {loading ? (
              <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
                <CircularProgress sx={{ color: '#00e5ff' }} />
              </Box>
            ) : filtered.length === 0 ? (
              <Paper elevation={0} sx={{ ...glassSx, p: 5, textAlign: 'center' }}>
                <AgentIcon sx={{ fontSize: 56, color: 'rgba(0,229,255,0.4)', mb: 1 }} />
                <Typography variant="h6" sx={{ color: '#e0f7fa' }}>
                  No agents yet
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.55)', mb: 2 }}>
                  Create your first agent to start chatting with your documents.
                </Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate} sx={{
                  background: 'linear-gradient(45deg, #00e5ff, #0088ff)',
                  color: '#000', fontWeight: 700,
                }}>
                  Create Agent
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={2}>
                {filtered.map((agent) => (
                  <Grid item xs={12} sm={selected ? 12 : 6} md={selected ? 12 : 4} key={getId(agent)}>
                    <AgentCard
                      agent={agent}
                      isSelected={selected && String(getId(selected)) === String(getId(agent))}
                      // onSelect={setSelected}
                      onSelect={handleSelectAgent}   // 👈 changed from setSelected

                      onEdit={openEdit}
                      onDelete={askDelete}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>

          {/* Agent detail + Config panel */}
          {selected && (
            <Grid item xs={12} lg={7}>
              <Paper elevation={0} sx={{ ...glassSx, p: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar
                    sx={{
                      width: 52, height: 52,
                      background: 'linear-gradient(45deg, #00e5ff, #ff00e5)',
                      boxShadow: '0 0 24px rgba(0,229,255,0.5)',
                    }}
                  >
                    <AgentIcon />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="h6" noWrap sx={{ color: '#e0f7fa', fontWeight: 700 }}>
                      {selected.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
                      Agent ID: {getId(selected)} · Project: {selected.project_id ?? projectId}
                    </Typography>
                  </Box>
                  <Tooltip title="Edit">
                    <IconButton onClick={() => openEdit(selected)} sx={{ color: '#00e5ff' }}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton onClick={() => askDelete(selected)} sx={{ color: '#ff5c8a' }}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Close (Esc)">
                    <IconButton
                      onClick={handleCloseDetail}
                      sx={{
                        ml: 1,
                        color: '#fff',
                        background: 'rgba(255,0,229,0.12)',
                        border: '1px solid rgba(255,0,229,0.4)',
                        boxShadow: '0 0 14px rgba(255,0,229,0.25)',
                        '&:hover': {
                          background: 'rgba(255,0,229,0.22)',
                          boxShadow: '0 0 22px rgba(255,0,229,0.55)',
                        },
                      }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 1.5 }} />

                <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 0.5 }}>
                  Description
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.65)', mb: 2 }}>
                  {selected.description || '—'}
                </Typography>

                <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 0.5 }}>
                  Instructions
                </Typography>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    background: 'rgba(0,0,0,0.35)',
                    border: '1px solid rgba(0,229,255,0.15)',
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem',
                    color: 'rgba(255,255,255,0.75)',
                    maxHeight: 160,
                    overflow: 'auto',
                  }}
                >
                  {selected.instructions || '—'}
                </Box>

                <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
                  <Chip icon={<ChatIcon fontSize="small" />} label="Open Chat" onClick={() => {
                    // navigate to chat page, passing agentId + projectId
                    navigate(`./${getId(selected)}/Chat`);
                  }} sx={{
                    background: 'rgba(0,229,255,0.12)',
                    color: '#00e5ff',
                    border: '1px solid rgba(0,229,255,0.35)',
                    cursor: 'pointer',
                  }} />
                  <Chip icon={<SettingsIcon fontSize="small" />} label="Documents & Config below" sx={{
                    background: 'rgba(255,0,229,0.12)',
                    color: '#ff00e5',
                    border: '1px solid rgba(255,0,229,0.35)',
                  }} />
                </Box>
              </Paper>

              {/* Existing ConfigPanel — scoped per agent */}
              <Paper elevation={0} sx={{ ...glassSx, overflow: 'hidden' }}>
                <ConfigPanel
                  selectedAgent={getId(selected)}
                  agentName={selected.name}
                  projectId={projectId}
                  userId={userId}
                  onClose={() => {}}
                />
              </Paper>
            </Grid>
          )}
        </Grid>
      </Box>

      {/* Dialogs */}
      <AgentFormDialog
        open={dialog.open}
        mode={dialog.mode}
        initialData={dialog.data}
        saving={saving}
        onClose={closeDialog}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={confirm.open}
        title="Delete Agent?"
        message={`This will permanently remove "${confirm.data?.name || ''}". Documents attached to this agent may also be affected.`}
        confirmText="Delete"
        confirmColor="error"
        onCancel={closeConfirm}
        onConfirm={confirmDelete}
        loading={saving}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          sx={{
            background:
              toast.severity === 'error'
                ? 'rgba(255,60,90,0.15)'
                : 'rgba(0,229,255,0.15)',
            border: `1px solid ${toast.severity === 'error' ? 'rgba(255,60,90,0.4)' : 'rgba(0,229,255,0.4)'}`,
            color: '#fff',
            backdropFilter: 'blur(12px)',
          }}
        >
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProjectAgents;