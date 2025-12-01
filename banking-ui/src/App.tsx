import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import LoginPage from "./Pages/Login";
import CustomerDashboard from "./Pages/CustomerDashboard";
import AdminDashboard from "./Pages/AdminDashboard";
import TopupPage from "./Pages/TopupPage";
import WithdrawPage from "./Pages/WithdrawPage";
import ProfilePage from "./Pages/ProfilePage";
import type { Role } from "./types";

interface PrivateRouteProps {
  children: React.ReactElement;
  role?: Role;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, role }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/login" replace />;

  return children;
};

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/customer/dashboard"
        element={
          <PrivateRoute role="customer">
            <CustomerDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/customer/topup"
        element={
          <PrivateRoute role="customer">
            <TopupPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/customer/withdraw"
        element={
          <PrivateRoute role="customer">
            <WithdrawPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/customer/profile"
        element={
          <PrivateRoute role="customer">
            <ProfilePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <PrivateRoute role="superadmin">
            <AdminDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/profile"
        element={
          <PrivateRoute role="superadmin">
            <ProfilePage />
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

export default App;
