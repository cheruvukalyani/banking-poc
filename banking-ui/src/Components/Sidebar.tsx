import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import RemoveCircleIcon from "@mui/icons-material/RemoveCircle";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import type { User } from "../types";

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  if (user.role === "customer") {
    return (
      <div className="sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Customer Menu</h2>
        </div>
        <nav className="sidebar-nav">
          <button
            className={`sidebar-item ${isActive("/customer/dashboard") ? "active" : ""}`}
            onClick={() => handleNavigation("/customer/dashboard")}
          >
            <DashboardIcon className="sidebar-icon" />
            <span>Dashboard</span>
          </button>
          <button
            className={`sidebar-item ${isActive("/customer/topup") ? "active" : ""}`}
            onClick={() => handleNavigation("/customer/topup")}
          >
            <AccountBalanceWalletIcon className="sidebar-icon" />
            <span>Topup</span>
          </button>
          <button
            className={`sidebar-item ${isActive("/customer/withdraw") ? "active" : ""}`}
            onClick={() => handleNavigation("/customer/withdraw")}
          >
            <RemoveCircleIcon className="sidebar-icon" />
            <span>Withdraw</span>
          </button>
          <div className="sidebar-divider"></div>
          <button
            className={`sidebar-item ${isActive("/customer/profile") ? "active" : ""}`}
            onClick={() => handleNavigation("/customer/profile")}
          >
            <PersonIcon className="sidebar-icon" />
            <span>Profile</span>
          </button>
          <button
            className={`sidebar-item sidebar-item-logout`}
            onClick={onLogout}
          >
            <LogoutIcon className="sidebar-icon" />
            <span>Logout</span>
          </button>
        </nav>
      </div>
    );
  }

  if (user.role === "superadmin") {
    return (
      <div className="sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Admin Menu</h2>
        </div>
        <nav className="sidebar-nav">
          <button
            className={`sidebar-item ${isActive("/admin/dashboard") ? "active" : ""}`}
            onClick={() => handleNavigation("/admin/dashboard")}
          >
            <DashboardIcon className="sidebar-icon" />
            <span>Dashboard</span>
          </button>
          <div className="sidebar-divider"></div>
          <button
            className={`sidebar-item ${isActive("/admin/profile") ? "active" : ""}`}
            onClick={() => handleNavigation("/admin/profile")}
          >
            <PersonIcon className="sidebar-icon" />
            <span>Profile</span>
          </button>
          <button
            className={`sidebar-item sidebar-item-logout`}
            onClick={onLogout}
          >
            <LogoutIcon className="sidebar-icon" />
            <span>Logout</span>
          </button>
        </nav>
      </div>
    );
  }

  return null;
};

export default Sidebar;

