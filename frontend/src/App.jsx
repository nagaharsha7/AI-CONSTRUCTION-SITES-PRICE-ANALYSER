import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CostEstimator from './pages/CostEstimator';
import EstimateHistory from './pages/EstimateHistory';
import EstimateReport from './pages/EstimateReport';

// Layout Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Service
import authService from './services/auth';

// Protected Route Wrapper Component
function ProtectedRoute({ children }) {
  const isAuth = authService.isAuthenticated();
  const location = useLocation();

  if (!isAuth) {
    // Redirect to login page and preserve requested state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

// Inner Layout Router wrapper to toggle Sidebars
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAuth = authService.isAuthenticated();
  const location = useLocation();

  const isPublicPage = location.pathname === '/';
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // Toggle mobile sidebar
  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Dynamic Animated Gradient Mesh Background */}
      <div className="bg-mesh"></div>
      
      {/* Header Navbar */}
      <Navbar onMenuToggle={handleMenuToggle} />

      {/* Main Core Container */}
      <div className="flex flex-1 relative">
        {/* Navigation Sidebar (Only for authenticated private dashboard panels) */}
        {isAuth && !isAuthPage && !isPublicPage && (
          <Sidebar isOpen={sidebarOpen} onToggle={handleMenuToggle} />
        )}

        {/* Page contents wrapper */}
        <main className={`flex-1 px-6 py-8 transition-all duration-300 
          ${isAuth && !isAuthPage && !isPublicPage ? 'md:ml-64' : ''}`}
        >
          <div className="max-w-7xl mx-auto">
            <Routes>
              {/* Public portal */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Private routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/estimator" 
                element={
                  <ProtectedRoute>
                    <CostEstimator />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/history" 
                element={
                  <ProtectedRoute>
                    <EstimateHistory />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/report/:id" 
                element={
                  <ProtectedRoute>
                    <EstimateReport />
                  </ProtectedRoute>
                } 
              />

              {/* Fallback redirects */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: '#f8fafc',
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: 'Outfit, sans-serif',
            backdropFilter: 'blur(8px)',
          },
          success: {
            iconTheme: {
              primary: '#0ea5e9',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#f43f5e',
              secondary: '#fff',
            },
          }
        }}
      />
      <AppLayout />
    </Router>
  );
}
