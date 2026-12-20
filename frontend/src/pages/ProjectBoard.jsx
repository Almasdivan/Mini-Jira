import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import api from '../api/axios';
import TicketModal from '../components/TicketModal';
import { useAuth } from '../context/AuthContext';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import { Checkbox, ListItemText } from '@mui/material';

const STATUSES = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];
const STATUS_LABELS = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'In Review',
  DONE: 'Done',
};
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const PRIORITY_COLORS = {
  LOW: 'default',
  MEDIUM: 'info',
  HIGH: 'warning',
  CRITICAL: 'error',
};


export default function ProjectBoard() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();
  const canCreateTicket = ['ADMIN', 'MANAGER', 'QA'].includes(user?.role);

  const [project, setProject] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Ticket Dialog
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    status: 'TODO',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const [allUsers, setAllUsers] = useState([]);
  const [membersOpen, setMembersOpen] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [savingMembers, setSavingMembers] = useState(false);

  const canManageMembers = ['ADMIN', 'MANAGER'].includes(user?.role);

  const fetchBoardData = async () => {
    try {
      const [projRes, ticketsRes] = await Promise.all([
        api.get(`/projects/${id}/`),
        api.get(`/tickets/?project=${id}`),
      ]);
      setProject(projRes.data);
      const tData = ticketsRes.data;
      setTickets(Array.isArray(tData) ? tData : tData.results || []);
    } catch {
      setError('Failed to load project board.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoardData();
  }, [id]);

  const handleOpen = () => {
    setForm({ title: '', description: '', priority: 'MEDIUM', status: 'TODO' });
    setFormError('');
    setOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/tickets/', {
        ...form,
        project: id,
      });
      setOpen(false);
      fetchBoardData();
    } catch (err) {
      const data = err.response?.data;
      setFormError(data ? JSON.stringify(data) : 'Could not create ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await api.patch(`/tickets/${ticketId}/`, { status: newStatus });
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
      );
    } catch {
      setError('Failed to update ticket status.');
    }
  };

  const handleOpenMembers = async () => {
    setMembersOpen(true);
    // Pre-select current project members (handles both ID array and object array)
    const currentIds = (project?.members || []).map((m) =>
      typeof m === 'object' ? m.id : m
    );
    setSelectedMembers(currentIds);

    try {
      const res = await api.get('/auth/users/');
      const uData = res.data;
      setAllUsers(Array.isArray(uData) ? uData : uData.results || []);
    } catch {
      setError('Failed to load users list.');
    }
  };

  const handleSaveMembers = async () => {
    setSavingMembers(true);
    try {
      await api.patch(`/projects/${id}/`, { member_ids: selectedMembers });
      setMembersOpen(false);
      fetchBoardData(); // refresh project data
    } catch {
      setError('Failed to update project members.');
    } finally {
      setSavingMembers(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/')}
        sx={{ mb: 2 }}
      >
        Back to Projects
      </Button>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            {project?.name}{' '}
            {project?.key && <Chip label={project.key} color="primary" size="small" />}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {project?.description}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {canManageMembers && (
            <Button
              variant="outlined"
              startIcon={<GroupAddIcon />}
              onClick={handleOpenMembers}
            >
              Manage Members
            </Button>
          )}
          {canCreateTicket && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpen}>
              New Ticket
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 2,
          alignItems: 'start',
        }}
      >
        {STATUSES.map((status) => {
          const columnTickets = tickets.filter((t) => t.status === status);
          return (
            <Paper
              key={status}
              elevation={0}
              sx={{
                p: 2,
                bgcolor: '#f4f5f7',
                minHeight: '60vh',
                borderRadius: 2,
                minWidth: 0,
              }}
            >
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                {STATUS_LABELS[status]} ({columnTickets.length})
              </Typography>

              {columnTickets.map((ticket) => (
                <Card key={ticket.id} elevation={1} sx={{ mb: 2 }}>
                  <CardContent sx={{ pb: '12px !important' }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" fontWeight="bold">
                        {ticket.ticket_key || `#${ticket.id}`}
                      </Typography>
                      <Chip
                        label={ticket.priority}
                        size="small"
                        color={PRIORITY_COLORS[ticket.priority] || 'default'}
                      />
                    </Box>

                    <Typography
                      variant="body1"
                      fontWeight="bold"
                      gutterBottom
                      sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                      onClick={() => setSelectedTicketId(ticket.id)}
                    >
                      {ticket.title}
                    </Typography>

                    <TextField
                      select
                      size="small"
                      fullWidth
                      label="Status"
                      value={ticket.status}
                      onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                      sx={{ mt: 1 }}
                    >
                      {STATUSES.map((s) => (
                        <MenuItem key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </MenuItem>
                      ))}
                    </TextField>
                  </CardContent>
                </Card>
              ))}
            </Paper>
          );
        })}
      </Box>

      {/* Create Ticket Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create New Ticket</DialogTitle>
        <Box component="form" onSubmit={handleCreate}>
          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}
            <TextField
              label="Title"
              fullWidth
              margin="normal"
              required
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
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
            <TextField
              select
              label="Priority"
              fullWidth
              margin="normal"
              value={form.priority}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, priority: e.target.value }))
              }
            >
              {PRIORITIES.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Status"
              fullWidth
              margin="normal"
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
            >
              {STATUSES.map((s) => (
                <MenuItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <TicketModal
        open={Boolean(selectedTicketId)}
        ticketId={selectedTicketId}
        onClose={() => setSelectedTicketId(null)}
      />

      <Dialog open={membersOpen} onClose={() => setMembersOpen(false)} fullWidth maxWidth="xs">
      <DialogTitle sx={{color:"black"}}>Manage Project Members</DialogTitle>
      <DialogContent dividers>
        {allUsers.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Loading users...
          </Typography>
        ) : (
          allUsers.map((u) => {
            const isChecked = selectedMembers.includes(u.id);
            return (
              <Box
                key={u.id}
                onClick={() => {
                  setSelectedMembers((prev) =>
                    prev.includes(u.id)
                      ? prev.filter((id) => id !== u.id)
                      : [...prev, u.id]
                  );
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 1,
                  borderRadius: 1,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: '#f4f5f7' },
                }}
              >
                <Checkbox checked={isChecked} sx={{ p: 0.5, mr: 1 }} />
                <ListItemText primary={u.username} secondary={u.role} />
              </Box>
            );
          })
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={() => setMembersOpen(false)}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSaveMembers}
          disabled={savingMembers}
        >
          {savingMembers ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>

    </Container>
  );
}