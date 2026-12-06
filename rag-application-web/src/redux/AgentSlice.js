import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AgentService } from '../services/AgentService';

export const fetchAgents = createAsyncThunk('agents/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await AgentService.getAllAgents();
    return res?.data?.data ?? res?.data ?? [];
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to load agents');
  }
});

export const createAgent = createAsyncThunk('agents/create', async (payload, { rejectWithValue }) => {
  try {
    const res = await AgentService.createAgent(payload);
    return res?.data?.data ?? res?.data;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to create agent');
  }
});

export const updateAgent = createAsyncThunk(
  'agents/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await AgentService.updateAgent(id, data);
      return res?.data?.data ?? res?.data;
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || 'Failed to update agent');
    }
  }
);

export const deleteAgent = createAsyncThunk('agents/delete', async (id, { rejectWithValue }) => {
  try {
    await AgentService.deleteAgent(id);
    return id;
  } catch (err) {
    return rejectWithValue(err?.response?.data?.message || 'Failed to delete agent');
  }
});

const agentSlice = createSlice({
  name: 'agents',
  initialState: {
    items: [],
    loading: false,
    saving: false,
    error: null,
    selectedId: null,
  },
  reducers: {
    selectAgent: (state, action) => {
      state.selectedId = action.payload;
    },
    clearAgentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchAgents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAgents.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload || [];
      })
      .addCase(fetchAgents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // CREATE
      .addCase(createAgent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createAgent.fulfilled, (state, action) => {
        state.saving = false;
        if (action.payload) state.items.unshift(action.payload);
      })
      .addCase(createAgent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      // UPDATE
      .addCase(updateAgent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAgent.fulfilled, (state, action) => {
        state.saving = false;
        const idx = state.items.findIndex(
          (a) => String(a.id ?? a._id) === String(action.payload?.id ?? action.payload?._id)
        );
        if (idx !== -1) state.items[idx] = { ...state.items[idx], ...action.payload };
      })
      .addCase(updateAgent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      // DELETE
      .addCase(deleteAgent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(deleteAgent.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter(
          (a) => String(a.id ?? a._id) !== String(action.payload)
        );
        if (String(state.selectedId) === String(action.payload)) state.selectedId = null;
      })
      .addCase(deleteAgent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { selectAgent, clearAgentError } = agentSlice.actions;
export default agentSlice.reducer;