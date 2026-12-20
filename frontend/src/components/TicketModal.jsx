import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import api from '../api/axios';

const PRIORITY_COLORS = {
  LOW: 'default',
  MEDIUM: 'info',
  HIGH: 'warning',
  CRITICAL: 'error',
};

export default function TicketModal({ open, ticketId, onClose }) {
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDetails = async () => {
    if (!ticketId) return;
    setLoading(true);
    setError('');
    try {
      const [ticketRes, commentsRes] = await Promise.all([
        api.get(`/tickets/${ticketId}/`),
        api.get(`/tickets/comments/?ticket=${ticketId}`),
      ]);
      setTicket(ticketRes.data);
      const cData = commentsRes.data;
      setComments(Array.isArray(cData) ? cData : cData.results || []);
    } catch {
      setError('Failed to load ticket details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && ticketId) {
      fetchDetails();
    }
  }, [open, ticketId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/tickets/comments/`, {
        ticket: ticketId,
        body: newComment.trim(),
      });
      setNewComment('');
      fetchDetails();
    } catch {
      setError('Could not post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#000' }}>
            {ticket?.ticket_key || `#${ticketId}`}
          </Typography>
          {ticket?.priority && (
            <Chip
              label={ticket.priority}
              size="small"
              color={PRIORITY_COLORS[ticket.priority] || 'default'}
            />
          )}
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Typography variant="h6" fontWeight="bold" gutterBottom>
              {ticket?.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, whiteSpace: 'pre-wrap' }}>
              {ticket?.description || 'No description provided.'}
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              Comments ({comments.length})
            </Typography>

            <Box sx={{ maxHeight: 220, overflowY: 'auto', mb: 2 }}>
              {comments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No comments yet.
                </Typography>
              ) : (
                comments.map((comment) => (
                  <Box
                    key={comment.id}
                    sx={{ p: 1.5, mb: 1, bgcolor: '#f4f5f7', borderRadius: 1 }}
                  >
                    <Typography variant="caption" fontWeight="bold" display="block">
                        {comment.author_name ||
                            (typeof comment.author === 'object' ? comment.author?.username : comment.author) ||
                            'User'}
                    </Typography>
                    <Typography variant="body2">{comment.body || comment.content}</Typography>
                  </Box>
                ))
              )}
            </Box>

            <Box component="form" onSubmit={handleAddComment} sx={{ display: 'flex', gap: 1 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={submitting || !newComment.trim()}
              >
                Post
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}