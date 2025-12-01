import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useSnackbar } from "../hooks/useSnackbar";
import Snackbar from "../Components/Snackbar";

const LoginPage: React.FC = () => {
  const [view, setView] = useState<"admin" | "customer">("admin");

  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [customerUsername, setCustomerUsername] = useState("");
  const [customerPassword, setCustomerPassword] = useState("");

  const { loginAsAdmin, loginAsCustomer } = useAuth();
  const navigate = useNavigate();

  const { showSuccess, showError, current, dismiss } = useSnackbar();

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (adminUsername !== "admin" || adminPassword !== "admin") {
      showError("Invalid username or password");
      return;
    }
    
    loginAsAdmin();
    showSuccess("Logged in as super admin");
    setTimeout(() => {
      navigate("/admin/dashboard");
    }, 500);
  };

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (customerUsername !== "cust1" || customerPassword !== "pass") {
      showError("Invalid username or password");
      return;
    }

    loginAsCustomer(customerUsername);
    showSuccess("Logged in as customer");
    setTimeout(() => {
      navigate("/customer/dashboard");
    }, 500);
  };
  
  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Simple Banking POC</h1>
        <p className="login-subtitle">Sign in as Super Admin or Customer</p>

        <div className="login-section">
          {view === "admin" ? (
            <>
              <h3 className="login-section-title">Super Admin Login</h3>
              <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="form-input"
                placeholder="Enter your admin username"
                autoFocus
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="form-input"
                placeholder="Enter your admin password"
                required
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-block">
              Login as Super Admin
            </button>
              </form>

              <div style={{ marginTop: 12, textAlign: "center" }}>
                <small>
                  Not an admin? <button type="button" className="link-like" onClick={() => setView("customer")}>Customer login</button>
                </small>
              </div>
            </>
          ) : (
            <>
              <h3 className="login-section-title">Customer Login</h3>
              <form onSubmit={handleCustomerLogin}>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    value={customerUsername}
                    onChange={(e) => setCustomerUsername(e.target.value)}
                    className="form-input"
                    placeholder="Enter your username"
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    value={customerPassword}
                    onChange={(e) => setCustomerPassword(e.target.value)}
                    className="form-input"
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block">Login as Customer</button>
              </form>

              <div style={{ marginTop: 12, textAlign: "center" }}>
                <small>
                  Need admin access? <button type="button" className="link-like" onClick={() => setView("admin")}>Go to Super Admin login</button>
                </small>
              </div>
            </>
          )}
        </div>
      </div>
      <Snackbar message={current} onDismiss={dismiss} />
    </div>
  );
};

export default LoginPage;
