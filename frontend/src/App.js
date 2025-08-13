import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Sales from './pages/Sales';
import Customers from './pages/Customers';
import Invoices from './pages/Invoices';
import Login from './pages/Login';
import Register from './pages/Register';
import Workshop from './pages/Workshop';
import OfficeInventory from './pages/OfficeInventory';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const isAuthPage = ['/login', '/register'].includes(location.pathname);

  useEffect(() => {
    const checkAuth = async () => {
      console.log('Checking authentication...');
      const token = localStorage.getItem('token');
      console.log('Token exists:', !!token);
      
      if (!token) {
        console.log('No token found, setting unauthenticated state');
        setLoading(false);
        setIsAuthenticated(false);
        return;
      }

      try {
        console.log('Verifying token with server...');
        const { data } = await api.get('/auth/verify');
        console.log('Token verification successful:', data);
        setIsAuthenticated(true);
        setUser(data.user);
      } catch (err) {
        console.error('Auth check failed:', err);
        console.log('Error response:', err.response);
        console.log('Error request:', err.request);
        if (err.response) {
          console.log('Clearing auth state due to server response error');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          setUser(null);
        } else if (err.request) {
          console.log('Network error occurred, keeping current auth state');
        }
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();

    // Reduce the frequency of checks to every 30 seconds for debugging
    const verifyInterval = setInterval(checkAuth, 30000);
    console.log('Auth check interval set');

    return () => {
      console.log('Cleaning up auth check interval');
      clearInterval(verifyInterval);
    };
  }, []);

  const handleLogin = (token, userData) => {
    console.log('Handling login...', { userData });
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    console.log('Handling logout...');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {!isAuthPage && <Navbar user={user} onLogout={handleLogout} />}
      <div className="flex h-[calc(100vh-64px)]">
        {!isAuthPage && isAuthenticated && <Sidebar />}
        <div className={`flex-1 p-4 ${!isAuthPage && isAuthenticated ? 'ml-64' : ''}`}>
          <Routes>
            <Route path="/login" element={!isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
            <Route path="/register" element={!isAuthenticated ? <Register onRegister={handleLogin} /> : <Navigate to="/" />} />
            <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/customers" element={isAuthenticated ? <Customers /> : <Navigate to="/login" />} />
            <Route path="/sales" element={isAuthenticated ? <Sales /> : <Navigate to="/login" />} />
            <Route path="/invoices" element={isAuthenticated ? <Invoices /> : <Navigate to="/login" />} />
            <Route path="/workshop" element={isAuthenticated ? <Workshop /> : <Navigate to="/login" />} />
            <Route path="/office-inventory" element={isAuthenticated ? <OfficeInventory /> : <Navigate to="/login" />} />
          </Routes>
        </div>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}

export default function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}