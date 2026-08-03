import React, { useState } from 'react';
import { Box, Container, Grid, Typography, TextField, InputAdornment } from '@mui/material';
import { Search, Add } from '@mui/icons-material';
import { Navbar } from '../components/common/Navbar';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectDialog } from '../components/projects/ProjectDialog';
import { NeonButton } from '../components/common/NeonButton';
import { useAuth } from '../context/AuthContext';

export const DashboardPage = () => {
  const { user, addProject } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);

  const projects = user?.projects || [];
  
  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateProject = (projectName) => {
    addProject(projectName);
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'radial-gradient(circle at 20% 20%, #0a1f2e 0%, #03070f 100%)', 
      p: 3 
    }}>
      <Container maxWidth="xl">
        <Navbar />
        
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
              onClick={() => setOpenDialog(true)}
              sx={{ 
                height: '100%', 
                minHeight: '56px',
                background: 'linear-gradient(45deg, #00e5ff, #0091ea)',
                boxShadow: '0 0 20px #00e5ff',
                '&:hover': {
                  boxShadow: '0 0 40px #00e5ff',
                }
              }}
            >
              New Project
            </NeonButton>
          </Grid>
        </Grid>

        {/* Project List */}
        <Grid container spacing={3}>
          {filteredProjects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <ProjectCard project={project} />
            </Grid>
          ))}
          {filteredProjects.length === 0 && (
            <Grid item xs={12}>
              <Typography align="center" sx={{ color: 'rgba(255,255,255,0.5)', py: 8 }}>
                {projects.length === 0 ? 'No projects yet. Create your first project!' : 'No projects found.'}
              </Typography>
            </Grid>
          )}
        </Grid>

        {/* Create Project Dialog */}
        <ProjectDialog 
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          onCreate={handleCreateProject}
        />
      </Container>
    </Box>
  );
};