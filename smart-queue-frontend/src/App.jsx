import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

// Pages
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import UserDashboard  from "./pages/UserDashboard";
import JoinQueue      from "./pages/JoinQueue";
import MyTokens       from "./pages/MyTokens";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCounters  from "./pages/AdminCounters";
import AdminQueue     from "./pages/AdminQueue";
import AdminUsers     from "./pages/AdminUsers";

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login"    element={!user ? <Login />    : <Navigate to={user.roles?.includes("ROLE_ADMIN") ? "/admin/dashboard" : "/dashboard"} />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />

        {/* User routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute><UserDashboard /></ProtectedRoute>
        } />
        <Route path="/queue/join" element={
          <ProtectedRoute><JoinQueue /></ProtectedRoute>
        } />
        <Route path="/queue/my-tokens" element={
          <ProtectedRoute><MyTokens /></ProtectedRoute>
        } />

        {/* Admin routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/counters" element={
          <ProtectedRoute adminOnly><AdminCounters /></ProtectedRoute>
        } />
        <Route path="/admin/queue" element={
          <ProtectedRoute adminOnly><AdminQueue /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="/" element={
          user
            ? <Navigate to={user.roles?.includes("ROLE_ADMIN") ? "/admin/dashboard" : "/dashboard"} />
            : <Navigate to="/login" />
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
};

const App = () => (
  <Router>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </Router>
);

export default App;
