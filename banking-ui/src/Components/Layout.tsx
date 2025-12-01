import React from "react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "../hooks/useSnackbar";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();

  const handleLogout = () => {
    showSuccess("Logged out successfully");
    setTimeout(() => {
      logout();
      navigate("/login");
    }, 500);
  };

  if (!user || user.role !== "superadmin") return null;

  return (
    <div className="app-layout">
      <Sidebar user={user} onLogout={handleLogout} />
      <div className="main-content">
        <div className="content-wrapper">
          {children}
        </div>
      </div>
    </div>
  );
};

export const CustomerLayout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();

  const handleLogout = () => {
    showSuccess("Logged out successfully");
    setTimeout(() => {
      logout();
      navigate("/login");
    }, 500);
  };

  if (!user || user.role !== "customer") return null;

  const hasCard = !!user.cardNumber;

  if (!hasCard) {
    return (
      <div className="app-layout">
        <div className="main-content" style={{ marginLeft: 0 }}>
          <div className="content-wrapper">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar user={user} onLogout={handleLogout} />
      <div className="main-content">
        <div className="content-wrapper">
          {children}
        </div>
      </div>
    </div>
  );
};

