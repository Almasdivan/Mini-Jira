import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ProjectsDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dialog state
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', key: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const canCreateProject = ['ADMIN', 'MANAGER'].includes(user?.role);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects/');
      setProjects(Array.isArray(data) ? data : data.results || []);
    } catch {
      setError('Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/projects/', {
        ...form,
        key: form.key.toUpperCase().trim(),
      });
      setOpen(false);
      setForm({ name: '', key: '', description: '' });
      fetchProjects();
    } catch (err) {
      const data = err.response?.data;
      setFormError(data ? JSON.stringify(data) : 'Could not create project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpen = () => {
    setForm({ name: '', key: '', description: '' });
    setFormError('');
    setOpen(true);
 };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Projects
        </Typography>
        {canCreateProject && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpen}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            New Project
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : projects.length === 0 ? (
        <Alert severity="info">
          No projects yet.{canCreateProject ? ' Click "New Project" to create one.' : ''}
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <Card elevation={2} sx={{ height: '100%' }}>
                <CardActionArea
                  sx={{ height: '100%', p: 1 }}
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 1.5,
                        mb: 1,
                      }}
                    >
                      <Typography variant="h6" fontWeight={600} sx={{ lineHeight: 1.3 }}>
                        {project.name}
                      </Typography>
                      <Chip
                        label={project.key}
                        size="small"
                        color="primary"
                        sx={{ fontWeight: 600, flexShrink: 0 }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'left' }}>
                      {project.description || 'No description provided.'}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Project Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{color:"black" }}>Create New Project</DialogTitle>
        <Box component="form" onSubmit={handleCreate}>
          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}
            <TextField
              label="Project Name"
              fullWidth
              margin="normal"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />
            <TextField
              label="Project Key (e.g., MJ, WEB)"
              fullWidth
              margin="normal"
              required
              inputProps={{ maxLength: 10 }}
              value={form.key}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, key: e.target.value.toUpperCase() }))
              }
            />
            <TextField
              label="Description"
              fullWidth
              margin="normal"
              multiline
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
}