import { configureStore } from '@reduxjs/toolkit';
import projectsReducer from './ProjectSlice';
import agentReducer from './AgentSlice';
import userReducer from './UserSlice';

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
    agents: agentReducer,
    user: userReducer,

  },
});