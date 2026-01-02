import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from './components/ui/sonner';

import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { StarterLoan } from './pages/StarterLoan';
import { MyLoans } from './pages/MyLoans';
import { Coaching } from './pages/Coaching';
import { Repayments } from './pages/Repayments';
import { Contingency } from './pages/Contingency';
import { AgentHub } from './pages/AgentHub';
import { AdminDashboard } from './pages/AdminDashboard';
import { Settings } from './pages/Settings';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-slate-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['borrower', 'agent', 'admin']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/apply-loan"
            element={
              <ProtectedRoute allowedRoles={['borrower']}>
                <StarterLoan />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/my-loans"
            element={
              <ProtectedRoute allowedRoles={['borrower']}>
                <MyLoans />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/coaching"
            element={
              <ProtectedRoute allowedRoles={['borrower']}>
                <Coaching />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/repayments"
            element={
              <ProtectedRoute allowedRoles={['borrower']}>
                <Repayments />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/contingency"
            element={
              <ProtectedRoute allowedRoles={['borrower']}>
                <Contingency />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/agent-hub"
            element={
              <ProtectedRoute allowedRoles={['agent']}>
                <AgentHub />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={['borrower', 'agent', 'admin']}>
                <Settings />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
