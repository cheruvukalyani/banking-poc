import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useSnackbar } from "../hooks/useSnackbar";
import { useNavigate } from "react-router-dom";
import { apiSystem2 } from "../api";
import Snackbar from "../Components/Snackbar";
import { CustomerLayout, AdminLayout } from "../Components/Layout";
import type { Card } from "../types";

const formatIndianRupee = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { showError, current, dismiss } = useSnackbar();
  const navigate = useNavigate();
  const [card, setCard] = useState<Card | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const cardNumber = user?.cardNumber;
  const isCustomer = user?.role === "customer";
  const isAdmin = user?.role === "superadmin";

  useEffect(() => {
    if (user && user.role === "customer" && !cardNumber) {
      navigate("/customer/dashboard");
    }
  }, [user, cardNumber, navigate]);

  useEffect(() => {
    const loadCard = async () => {
      if (!cardNumber || !isCustomer) return;
      setIsLoading(true);
      try {
        const cardRes = await apiSystem2.get<Card>(`/api/cards/${cardNumber}`);
        setCard(cardRes.data);
      } catch (error) {
        console.error(error);
        showError("Failed to load card details");
      } finally {
        setIsLoading(false);
      }
    };
    loadCard();
  }, [cardNumber, isCustomer, showError]);

  const getInitials = (): string => {
    if (user?.role === "superadmin") {
      return "SA";
    }
    if (user?.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return "CU";
  };

  const getDisplayName = (): string => {
    if (user?.role === "superadmin") {
      return "Super Admin";
    }
    return user?.username || "Customer";
  };

  if (!user) return null;

  if (user.role === "customer" && !cardNumber) {
    return null;
  }

  const profileContent = (
    <>
      <div className="page-content">
        <div className="content-card">
          <div className="profile-header">
            <div className="profile-avatar-large">
              {getInitials()}
            </div>
            <div className="profile-info">
              <div className="profile-name">{getDisplayName()}</div>
              <div className="profile-role">
                {user.role === "superadmin" ? "Super Administrator" : "Customer"}
              </div>
            </div>
          </div>

          {isCustomer && card && (
            <div className="profile-section">
              <h3 className="profile-section-title">Card Details</h3>
              <div className="profile-detail-item">
                <span className="profile-detail-label">Card Number:</span>
                <span className="profile-detail-value">{card.cardNumber}</span>
              </div>
              <div className="profile-detail-item">
                <span className="profile-detail-label">Balance:</span>
                <span className="profile-detail-value">{formatIndianRupee(card.balance)}</span>
              </div>
            </div>
          )}

          {isCustomer && !card && !isLoading && (
            <div className="profile-section">
              <p>No card registered yet.</p>
            </div>
          )}

          {isAdmin && (
            <div className="profile-section">
              <h3 className="profile-section-title">Admin Capabilities</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div className="profile-detail-item">
                  <span className="profile-detail-label">• View All Transactions</span>
                  <span className="profile-detail-value">Monitor all system transactions</span>
                </div>
                <div className="profile-detail-item">
                  <span className="profile-detail-label">• System Statistics</span>
                  <span className="profile-detail-value">Access real-time system metrics</span>
                </div>
                <div className="profile-detail-item">
                  <span className="profile-detail-label">• Transaction Management</span>
                  <span className="profile-detail-value">Track and analyze transaction data</span>
                </div>
                <div className="profile-detail-item">
                  <span className="profile-detail-label">• System Monitoring</span>
                  <span className="profile-detail-value">Oversee banking system operations</span>
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="loading">Loading profile...</div>
          )}
        </div>
      </div>
      <Snackbar message={current} onDismiss={dismiss} />
    </>
  );

  if (user.role === "superadmin") {
    return <AdminLayout>{profileContent}</AdminLayout>;
  }

  return <CustomerLayout>{profileContent}</CustomerLayout>;
};

export default ProfilePage;

