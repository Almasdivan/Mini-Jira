import { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Chip,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleCloseMenu();
    logout();
    navigate('/login');
  };

  const formatRole = (role) => {
    if (!role) return '';
    if (role === 'QA') return 'QA';
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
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

        {/* Right Side: Profile Icon Dropdown (only when logged in) */}
        {user && (
          <Box>
            <Tooltip title="Account">
                <IconButton onClick={handleOpenMenu} size="small" sx={{ p: 0.25 }}>
                    <Avatar
                    sx={{
                        width: 34,
                        height: 34,
                        bgcolor: 'rgba(255,255,255,0.2)',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        border: '1.5px solid rgba(255,255,255,0.5)',
                    }}
                    >
                    {user.username?.charAt(0).toUpperCase()}
                    </Avatar>
                </IconButton>
                </Tooltip>

                <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleCloseMenu}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                slotProps={{
                    paper: {
                    elevation: 4,
                    sx: {
                        mt: 1,
                        minWidth: 180,
                        borderRadius: 2,
                        border: '1px solid #e0e0e0',
                    },
                    },
                }}
                >
                <Box sx={{ px: 2, py: 1.25 }}>
                    <Typography variant="body2" fontWeight={700} color="text.primary" noWrap>
                    {user.username}
                    </Typography>
                    <Chip
                    label={formatRole(user.role)}
                    size="small"
                    sx={{
                        mt: 0.5,
                        height: 20,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        bgcolor: '#e3f2fd',
                        color: '#1565c0',
                    }}
                    />
                </Box>
                <Divider />
                <MenuItem
                    onClick={handleLogout}
                    sx={{ py: 1, px: 2, fontSize: '0.875rem', color: 'error.main' }}
                >
                    <ListItemIcon sx={{ minWidth: 32 }}>
                    <LogoutIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    Logout
                </MenuItem>
                </Menu>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}