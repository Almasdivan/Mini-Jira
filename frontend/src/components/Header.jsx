import { AppBar, Toolbar, Typography, Box, Chip, Button } from '@mui/material';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ bgcolor: '#1976d2', borderBottom: '1px solid rgba(255,255,255,0.12)' }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Logo + Brand Name */}
        <Box
          onClick={() => navigate(user ? '/' : '/login')}
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
        >
          <ViewKanbanIcon sx={{ color: '#fff', fontSize: 28, mr: 1 }} />
          <Typography
            variant="h6"
            sx={{ color: '#fff', fontWeight: 700, letterSpacing: 0.4 }}
          >
            DevBoard
          </Typography>
        </Box>

        {/* Right Side: User Info & Logout (only when logged in) */}
        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="body2" sx={{ color: '#fff' }}>
              {user.username}
            </Typography>
            <Chip
              label={user.role}
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                color: '#fff',
                fontWeight: 600,
              }}
            />
            <Button
              variant="outlined"
              size="small"
              onClick={handleLogout}
              sx={{
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.6)',
                '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)' },
              }}
            >
              Logout
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}