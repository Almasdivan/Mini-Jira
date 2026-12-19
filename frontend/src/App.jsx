import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Button, Container, CssBaseline, Typography } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import ProjectsDashboard from './pages/ProjectsDashboard';
import ProjectBoard from './pages/ProjectBoard';

function TempDashboard() {
  const { user, logout } = useAuth();
  return (
    <Container sx={{ mt: 6 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.username} ({user?.role})
      </Typography>
      <Button variant="outlined" color="error" onClick={logout}>
        Logout
      </Button>
    </Container>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navbar />
                <ProjectsDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <Navbar />
                <ProjectBoard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}