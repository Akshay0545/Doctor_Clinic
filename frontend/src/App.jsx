import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import PatientDashboard from './pages/PatientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminSubmissionDetail from './pages/AdminSubmissionDetail';
// import TailwindTest from './components/TailwindTest';

const AppRoutes = () => {
  const { isAuthenticated, isAdmin, isPatient } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={
          isAuthenticated ? (
            <Navigate to={isAdmin ? "/admin/dashboard" : "/patient/dashboard"} replace />
          ) : (
            <Login />
          )
        } 
      />
      
      {/* Protected Routes */}
      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute requiredRole="patient">
            <Layout>
              <PatientDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/admin/submissions/:id"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminSubmissionDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      {/* Default redirect */}
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? (isAdmin ? "/admin/dashboard" : "/patient/dashboard") : "/login"} replace />
        }
      />
      
      {/* Catch all route */}
      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? (isAdmin ? "/admin/dashboard" : "/patient/dashboard") : "/login"} replace />
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Temporary Tailwind Test - Remove this after confirming CSS works */}
      {/* <div className="p-4">
        <TailwindTest />
      </div> */}
      
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </div>
  );
}

export default App;