// src/routes/index.jsx
// import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';

// Pages
import LLMModelsPage from '../pages/LLMModelsPage/LLMModelPage';
import EmbeddingModelsPage from '../pages/EmbeddingModelPage/EmbeddingModelPage';
import VectorDBsPage from '../pages/VectorDBPage/VectorDBPage';
import UsersPage from '../pages/UsersPage/UsersPage';
import ProjectsPage from '../pages/ProjectPage/ProjectPage';
import NotFoundPage from '../pages/NotFoundPage/NotFoundPage';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { DashboardPage } from '../pages/DashboardPage';
import { NeonButtonGroup } from '../pages/ButtonGroup';
import ChatLayout from '../pages/ChatPage/ChatLayout';
import { ProjectAgents } from '../pages/AgentPage/ProjectAgents';

export const AppRoutes = () => {
    return (
        // <Routes>
        //     {/* Redirect root to default section */}
        //     {/* <Route path="/" element={<Navigate to="/projects" replace />} /> */}

        //     <Route path="/" element={<LandingPage />} />
        //     <Route path="/login" element={<LoginPage />} />
        //     <Route path="/signup" element={<SignupPage />} />
        //     <Route path="/buttons" element={<NeonButtonGroup />} />
        //     {/* <Route path="/Project/:projectId/Agents" element={<ProjectAgents />} /> */}
        //     <Route path="/Project/:projectId/Agents" element={<ProjectAgents />} />
        //     <Route path="/Project/:projectId/Agents/:agentId/Chat" element={<ChatLayout />} />

        //     {/* <Route path="/Project/:projectId/Agents/:agentId/Chat" element={<ChatRouteGuard />} /> */}
        //     {/* <Route

        //         element={
        //             <ProtectedRoute>
        //                 <DashboardPage />
        //             </ProtectedRoute>
        //         }
        //     /> */}

        //     {/* All app pages share the sidebar + navbar layout */}
        //     <Route path="/dashboard" element={<AppLayout />}>
        //         <Route path="/models/llm" element={<LLMModelsPage />} />
        //         <Route path="/models/embedding" element={<EmbeddingModelsPage />} />
        //         <Route path="/vector-dbs" element={<VectorDBsPage />} />
        //         <Route path="/users" element={<UsersPage />} />
        //         <Route path="/projects" element={<ProjectsPage />} />

        //         {/* Keep your existing chat route inside the shell too if desired */}
        //         {/* <Route path="/projects/:projectId/agents/:agentId/chat" element={<ChatLayout />} /> */}
        //     </Route>

        //     <Route path="*" element={<NotFoundPage />} />
        // </Routes>



        <Routes>
            {/* ================= PUBLIC / STANDALONE ROUTES ================= */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/buttons" element={<NeonButtonGroup />} />

            {/* ================= PROJECT ROUTES ================= */}
            
            <Route path="/Project/:projectId/Agents" element={<ProjectAgents />} />
            <Route
                path="/dashboard/Project/:projectId/Agents/:agentId/Chat"
                element={<ChatLayout />}
            />

            {/* ================= APP SHELL (Sidebar + Navbar) — ONLY /dashboard/* ================= */}
            <Route path="/dashboard" element={<AppLayout />}>
                <Route index element={<Navigate to="overview" replace />} />

                <Route path="Project/:projectId/Agents" element={<ProjectAgents />} />
                {/* <Route path="Project/:projectId/Agents/:agentId/Chat" element={<ChatLayout />} */}
                {/* /> */}


                <Route path="overview" element={<DashboardPage />} />
                <Route path="models/llm" element={<LLMModelsPage />} />
                <Route path="models/embedding" element={<EmbeddingModelsPage />} />
                <Route path="vector-dbs" element={<VectorDBsPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="projects" element={<ProjectsPage />} />
            </Route>

            {/* ================= FALLBACK ================= */}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
};