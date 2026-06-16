import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import VisitorEntry from './pages/VisitorEntry';
import VisitorExit from './pages/VisitorExit';
import VisitorHistory from './pages/VisitorHistory';
import Settings from './pages/Settings';
import { Loader2 } from 'lucide-react';

// Authentication Guard Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-900">
        <Loader2 className="animate-spin text-brand-500" size={32} />
      </div>
    );
  }

  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public login portal */}
          <Route path="/login" element={<Login />} />

          {/* Secure authenticated portals */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/entry" 
            element={
              <ProtectedRoute>
                <VisitorEntry />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/exit" 
            element={
              <ProtectedRoute>
                <VisitorExit />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/history" 
            element={
              <ProtectedRoute>
                <VisitorHistory />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } 
          />

          {/* Redirect index path-spills to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
