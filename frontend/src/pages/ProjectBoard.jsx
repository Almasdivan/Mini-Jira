import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ListItemText,
  MenuItem,
  Paper,
  TextField,
  Typography,
  Divider,
  IconButton,
  Menu,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import api from '../api/axios';
import TicketModal from '../components/TicketModal';
import { useAuth } from '../context/AuthContext';
import MoreVertIcon from '@mui/icons-material/MoreVert';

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
  const canManageMembers = ['ADMIN', 'MANAGER'].includes(user?.role);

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

  // Manage Members Dialog
  const [allUsers, setAllUsers] = useState([]);
  const [membersOpen, setMembersOpen] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [savingMembers, setSavingMembers] = useState(false);

  // Three-dot "Move to" menu state
const [menuAnchorEl, setMenuAnchorEl] = useState(null);
const [menuTicket, setMenuTicket] = useState(null);

const handleOpenTicketMenu = (e, ticket) => {
  e.stopPropagation(); // prevent opening TicketModal
  setMenuAnchorEl(e.currentTarget);
  setMenuTicket(ticket);
};

const handleCloseTicketMenu = () => {
  setMenuAnchorEl(null);
  setMenuTicket(null);
};

const handleMoveTicket = (newStatus) => {
  if (menuTicket) {
    handleStatusChange(menuTicket.id, newStatus);
  }
  handleCloseTicketMenu();
};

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
      fetchBoardData();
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
    <Container maxWidth="xl" sx={{ py: 3, textAlign: 'left' }}>
      {/* Top-Left Minimal Back Button */}
      <Box sx={{ mb: 1.5 }}>
        <Button
          size="small"
          startIcon={<ArrowBackIcon fontSize="small" />}
          onClick={() => navigate('/')}
          sx={{
            textTransform: 'none',
            color: 'text.secondary',
            fontWeight: 500,
            px: 1,
            '&:hover': { bgcolor: 'rgba(0,0,0,0.04)', color: 'primary.main' },
          }}
        >
          Back to Projects
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Project Header Section */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 2,
          border: '1px solid #e0e0e0',
          bgcolor: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h5" fontWeight={700} color="text.primary">
              {project?.name}
            </Typography>
            <Chip
              label={project?.key}
              size="small"
              color="primary"
              sx={{ fontWeight: 700, height: 24 }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {project?.description}
          </Typography>
        </Box>

        {/* Right Actions */}
        <Box sx={{ display: 'flex', gap: 1.5, flexShrink: 0 }}>
          {canManageMembers && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<GroupAddIcon />}
              onClick={handleOpenMembers}
              sx={{ textTransform: 'none', fontWeight: 600, px: 2 }}
            >
              Manage Members
            </Button>
          )}
          {canCreateTicket && (
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={handleOpen}
              sx={{ textTransform: 'none', fontWeight: 600, px: 2, boxShadow: 'none' }}
            >
              New Ticket
            </Button>
          )}
        </Box>
      </Paper>

      {/* Kanban Board Columns */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        {STATUSES.map((status) => {
          const colTickets = tickets.filter((t) => t.status === status);

          return (
            <Box
              key={status}
              sx={{
                bgcolor: '#eef1f5',
                borderRadius: 2,
                p: 1.5,
                minHeight: 420,
                border: '1px solid #e2e6ea',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              {/* Column Header */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 0.5,
                  pb: 1,
                  borderBottom: '2px solid #d5dbe3',
                }}
              >
                <Typography
                  variant="subtitle2"
                  fontWeight={700}
                  sx={{ color: '#334155', letterSpacing: 0.2 }}
                >
                  {STATUS_LABELS[status]}
                </Typography>
                <Chip
                  label={colTickets.length}
                  size="small"
                  sx={{
                    height: 20,
                    minWidth: 24,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    bgcolor: '#ffffff',
                    color: '#475569',
                    border: '1px solid #d5dbe3',
                  }}
                />
              </Box>

              {/* Tickets inside this column */}
              {colTickets.length === 0 ? (
                <Typography
                  variant="caption"
                  color="text.disabled"
                  sx={{ textAlign: 'center', py: 4 }}
                >
                  No tickets
                </Typography>
              ) : (
                colTickets.map((ticket) => (
                  <Paper
                    key={ticket.id}
                    elevation={0}
                    onClick={() => setSelectedTicketId(ticket.id)}
                    sx={{
                      p: 1.75,
                      borderRadius: 1.5,
                      border: '1px solid #dde2e7',
                      bgcolor: '#ffffff',
                      cursor: 'pointer',
                      transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
                      '&:hover': {
                        borderColor: '#1976d2',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      },
                    }}
                  >
                    {/* Ticket Key + Priority + Three-dot menu */}
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                      >
                        {ticket.key || `${project?.key}-${ticket.id}`}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Chip
                          label={ticket.priority}
                          size="small"
                          color={PRIORITY_COLORS[ticket.priority] || 'default'}
                          sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                        />
                        <IconButton
                          size="small"
                          onClick={(e) => handleOpenTicketMenu(e, ticket)}
                          sx={{ p: 0.25, color: 'text.secondary' }}
                          aria-label="Ticket options"
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Ticket Title */}
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color="text.primary"
                      sx={{ textAlign: 'left', lineHeight: 1.4 }}
                    >
                      {ticket.title}
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          );
        })}
      </Box>

      {/* Three-dot "Move to" Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleCloseTicketMenu}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            elevation: 3,
            sx: { minWidth: 160, borderRadius: 1.5, border: '1px solid #e0e0e0' },
          },
        }}
      >
        <Typography
          variant="caption"
          fontWeight={700}
          color="text.secondary"
          sx={{ px: 2, py: 0.75, display: 'block',fontWeight:"bold" }}
        >
          Move to
        </Typography>
        <Divider sx={{ mb: 0.5 }} />
        {STATUSES.filter((s) => s !== menuTicket?.status).map((targetStatus) => (
          <MenuItem
            key={targetStatus}
            onClick={() => handleMoveTicket(targetStatus)}
            sx={{ fontSize: '0.85rem', py: 0.75, gap: 1 }}
          >
            {STATUS_LABELS[targetStatus]}
          </MenuItem>
        ))}
      </Menu>

      {/* Create Ticket Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ pb: 1,color: "black" }}>Create New Ticket</DialogTitle>
        <form onSubmit={handleCreate}>
          <DialogContent sx={{ pt: '8px !important', pb: 1 }}>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}
            <TextField
              fullWidth
              required
              margin="dense"
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              margin="dense"
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <TextField
              select
              fullWidth
              margin="dense"
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PRIORITIES.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              margin="dense"
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUSES.map((s) => (
                <MenuItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOpen(false)} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{ textTransform: 'none' }}
            >
              {submitting ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Manage Members Dialog */}
      <Dialog
        open={membersOpen}
        onClose={() => setMembersOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ pb: 1 }}>Manage Project Members</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <TextField
            select
            fullWidth
            margin="dense"
            label="Members"
            SelectProps={{
              multiple: true,
              value: selectedMembers,
              onChange: (e) => setSelectedMembers(e.target.value),
              renderValue: (selected) =>
                allUsers
                  .filter((u) => selected.includes(u.id))
                  .map((u) => u.username)
                  .join(', '),
            }}
          >
            {allUsers.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                <Checkbox checked={selectedMembers.includes(u.id)} />
                <ListItemText primary={u.username} secondary={u.role} />
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setMembersOpen(false)}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveMembers}
            disabled={savingMembers}
            sx={{ textTransform: 'none' }}
          >
            {savingMembers ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Ticket Details Modal */}
      {selectedTicketId && (
        <TicketModal
          ticketId={selectedTicketId}
          open={Boolean(selectedTicketId)}
          onClose={() => setSelectedTicketId(null)}
          onUpdated={fetchBoardData}
        />
      )}
    </Container>
  );
}