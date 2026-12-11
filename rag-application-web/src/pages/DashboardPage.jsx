import React, { useState, useEffect } from 'react';
import { Box, Container, Grid, Typography, TextField, InputAdornment, Snackbar, Alert, CircularProgress } from '@mui/material';
import { Search, Add, Refresh } from '@mui/icons-material';
// import { Navbar } from '../components/common/Navbar';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectDialog } from '../components/projects/ProjectDialog';
import { ProjectDetailsDialog } from '../components/projects/ProjectDetailsDialog';
import { NeonButton } from '../components/common/NeonButton';
// import { useAuth } from '../context/AuthContext';
import { ProjectService } from '../services/projectService';
import { useNavigate } from 'react-router-dom';
import { fetchProjects } from '../redux/ProjectSlice';
import { useDispatch, useSelector } from 'react-redux';

export const DashboardPage = () => {
  // const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // const [projects, setProjects] = useState([]);
  const { items: projects, loadings,  error } = useSelector((state) => state.projects);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Load projects on mount
  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      showSnackbar(error, 'error');
    }
  }, [error]);

  // const loadProjects = async () => {
  //   setLoading(true);
  //   try {
  //     const data = await ProjectService.getAllProjects();
  //     // console.table(data)
  //     setProjects(data?.data);
  //   } catch (error) {
  //     console.error('Error loading projects:', error);
  //     showSnackbar('Failed to load projects', 'error');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleOpenProjectAgents = (project) => {
    navigate(`/dashboard/Project/${project.id}/Agents`);
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Create project
  const handleCreateProject = async (projectData) => {
    try {
      const newProject = await ProjectService.createProject(projectData);
      console.log(newProject)
      // setProjects([newProject?.data, ...projects]);
      showSnackbar('Project created successfully!');
    } catch (error) {
      console.error('Error creating project:', error);
      showSnackbar('Failed to create project', 'error');
    }
  };

  // Update project
  const handleUpdateProject = async (id, projectData) => {
    try {
      const updatedProject = await ProjectService.updateProject(id, projectData);
      // setProjects(projects.map(p => p.id === id ? updatedProject : p));
      showSnackbar('Project updated successfully!');
      setEditingProject(null);
    } catch (error) {
      console.error('Error updating project:', error);
      showSnackbar('Failed to update project', 'error');
    }
  };

  // Delete project
  const handleDeleteProject = async (id) => {
    try {
      await ProjectService.deleteProject(id);
      // setProjects(projects.filter(p => p.id !== id));
      showSnackbar('Project deleted successfully!');
    } catch (error) {
      console.error('Error deleting project:', error);
      showSnackbar('Failed to delete project', 'error');
    }
  };

  // View project details
  const handleViewProject = (project) => {
    setSelectedProject(project);
    setOpenDetailsDialog(true);
  };

  // Edit project
  const handleEditProject = (project) => {
    setEditingProject(project);
    setOpenDialog(true);
  };

  // Open create dialog
  const handleOpenCreateDialog = () => {
    setEditingProject(null);
    setOpenDialog(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingProject(null);
  };

  // Filter projects
  const filteredProjects = Array.isArray(projects) 
  ? projects.filter(p => 
      p.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  : [];
  //   const filteredProjects = projects.filter(p => 
  //   p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //   p.description.toLowerCase().includes(searchTerm.toLowerCase())
  // );

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'radial-gradient(circle at 20% 20%, #0a1f2e 0%, #03070f 100%)', 
      p: 3 
    }}>
      <Container maxWidth="xl">
        {/* <Navbar /> */}
        
        {/* Search and Create */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={8}>
            <TextField 
              fullWidth 
              placeholder="Search projects..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: '#00e5ff' }} />
                  </InputAdornment>
                ),
                style: { 
                  borderRadius: 40, 
                  backgroundColor: 'rgba(255,255,255,0.03)' 
                }
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <NeonButton 
              fullWidth 
              variant="contained" 
              startIcon={<Add />} 
              onClick={handleOpenCreateDialog}
              sx={{ 
                height: '100%', 
                minHeight: '56px',
                background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                boxShadow: '0 0 20px #00e5ff44',
                '&:hover': {
                  boxShadow: '0 0 40px #00e5ff66',
                }
              }}
            >
              New Project
            </NeonButton>
            
          </Grid>
          <Grid item xs={12} md={4}>
            <NeonButton variant="contained" intent="refresh" startIcon={<Refresh />}
              sx={{ 
                height: '100%', 
                minHeight: '56px'
              }}
              onClick={() => dispatch(fetchProjects())}
            >
              Refresh
            </NeonButton>
            
          </Grid>
        </Grid>

        {/* Loading State */}
        {loadings ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#00e5ff' }} />
          </Box>
        ) : (
          /* Project List */
          // <Grid container spacing={3}>
          //   {filteredProjects.map((project) => (
          //     <Grid item xs={12} sm={6} md={4} key={project.id}>
          //       <ProjectCard 
          //         project={project}
          //         onEdit={handleEditProject}
          //         onDelete={handleDeleteProject}
          //         onView={handleViewProject}
          //       />
          //     </Grid>
          //   ))}
          //   {filteredProjects.length === 0 && (
          //     <Grid item xs={12}>
          //       <Typography align="center" sx={{ color: 'rgba(255,255,255,0.5)', py: 8 }}>
          //         {projects.length === 0 ? 'No projects yet. Create your first project!' : 'No projects found matching your search.'}
          //       </Typography>
          //     </Grid>
          //   )}
          // </Grid>
          <Grid container spacing={3}>
            {filteredProjects.map((project) => (
              <Grid item xs={12} sm={6} md={4} key={project.id}>
                <ProjectCard
                  project={project}
                  onSelect={handleOpenProjectAgents}
                  onEdit={handleEditProject}
                  onDelete={handleDeleteProject}
                  onView={handleViewProject}
                />
              </Grid>
            ))}
            {filteredProjects.length === 0 && (
              <Grid item xs={12}>
                <Typography align="center" sx={{ color: 'rgba(255,255,255,0.5)', py: 8 }}>
                  {projects.length === 0
                    ? 'No projects yet. Create your first project!'
                    : 'No projects found matching your search.'}
                </Typography>
              </Grid>
            )}
          </Grid>
        )}

        

        {/* Create/Edit Project Dialog */}
        <ProjectDialog 
          open={openDialog}
          onClose={handleCloseDialog}
          onCreate={handleCreateProject}
          onUpdate={handleUpdateProject}
          project={editingProject}
          userId={1}
        />

        {/* Project Details Dialog */}
        <ProjectDetailsDialog 
          open={openDetailsDialog}
          onClose={() => setOpenDetailsDialog(false)}
          project={selectedProject}
        />

        {/* Snackbar for notifications */}
        <Snackbar 
          open={snackbar.open} 
          autoHideDuration={6000} 
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity={snackbar.severity}
            sx={{ 
              bgcolor: 'rgba(10, 20, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${snackbar.severity === 'success' ? '#69f0ae' : '#ff6b6b'}`,
              color: '#e0f7fa'
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};



