import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { DashboardPage } from '../pages/DashboardPage';
import { useAuth } from '../context/AuthContext';
import { NeonButtonGroup } from '../pages/ButtonGroup';
import ChatLayout from '../pages/ChatPage/ChatLayout';
import { ProjectAgents } from '../pages/AgentPage/ProjectAgents';
// import { ChatRouteGuard } from './pages/ChatPage/ChatRouteGuard';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/buttons" element={<NeonButtonGroup />} />
      {/* <Route path="/Project/:projectId/Agents" element={<ProjectAgents />} /> */}
      <Route path="/Project/:projectId/Agents" element={<ProjectAgents />} />
      <Route path="/Project/:projectId/Agents/:agentId/Chat" element={<ChatLayout />} />

      {/* <Route path="/Project/:projectId/Agents/:agentId/Chat" element={<ChatRouteGuard />} /> */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } 
      />
      {/* <Route 
        path="/Chat" 
        element={
          <ProtectedRoute>
            <ChatLayout />
          </ProtectedRoute>
        } 
      /> */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};