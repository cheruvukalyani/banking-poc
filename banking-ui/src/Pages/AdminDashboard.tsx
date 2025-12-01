import React, { useEffect, useState } from "react";
import { apiSystem2 } from "../api";
import TransactionsTable from "../Components/TransactionTable";
import Snackbar from "../Components/Snackbar";
import { AdminLayout } from "../Components/Layout";
import type { Transaction } from "../types";
import { useSnackbar } from "../hooks/useSnackbar";

const formatIndianRupee = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const AdminDashboard: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const { showError, showSuccess, current, dismiss } = useSnackbar();

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await apiSystem2.get<Transaction[]>("/api/transactions");
      setTransactions(res.data);
      showSuccess("Transactions refreshed successfully");
    } catch (error) {
      console.error(error);
      showError("Failed to load transactions");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const successful = transactions.filter(t => t.status === "SUCCESS");
  const failed = transactions.filter(t => t.status === "FAILED");
  const totalAmount = transactions
    .filter(t => t.status === "SUCCESS")
    .reduce((sum, t) => sum + (t.type === "TOPUP" || t.type === "topup" ? t.amount : -t.amount), 0);

  const recentTransactions = transactions.slice(0, 5);
  const displayedTransactions = showAllTransactions ? transactions : recentTransactions;

  return (
    <AdminLayout>
      <div className="page-content">
        <div className="content-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 className="page-title">Super Admin Dashboard</h2>
            <button 
              onClick={loadTransactions} 
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="profile-section" style={{ marginBottom: "2rem" }}>
            <h3 className="profile-section-title">System Statistics</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
              <div className="info-card">
                <div className="info-card-label">Total Transactions</div>
                <div className="info-card-value" style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                  {transactions.length}
                </div>
              </div>
              <div className="info-card">
                <div className="info-card-label">Successful</div>
                <div className="info-card-value" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#10b981" }}>
                  {successful.length}
                </div>
              </div>
              <div className="info-card">
                <div className="info-card-label">Failed</div>
                <div className="info-card-value" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#ef4444" }}>
                  {failed.length}
                </div>
              </div>
              <div className="info-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: "250px" }}>
                <div className="info-card-label">Net Transaction Value</div>
                <div className="info-card-value" style={{ 
                  fontSize: "1.3rem", 
                  fontWeight: "bold", 
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                  lineHeight: "1.3"
                }}>
                  {formatIndianRupee(totalAmount)}
                </div>
              </div>
            </div>
          </div>

          <div className="profile-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 className="section-title">All Transactions</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", fontWeight: "500" }}>
                  {showAllTransactions 
                    ? `Showing all ${transactions.length} ${transactions.length === 1 ? 'transaction' : 'transactions'}`
                    : `Showing ${recentTransactions.length} of ${transactions.length} ${transactions.length === 1 ? 'transaction' : 'transactions'}`
                  }
                </div>
                {transactions.length > recentTransactions.length && !showAllTransactions && (
                  <button
                    onClick={() => setShowAllTransactions(true)}
                    className="btn btn-primary"
                    style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}
                  >
                    View All
                  </button>
                )}
                {showAllTransactions && (
                  <button
                    onClick={() => setShowAllTransactions(false)}
                    className="btn btn-secondary"
                    style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}
                  >
                    Show Less
                  </button>
                )}
              </div>
            </div>
            <div 
              className="transactions-scroll-container"
              style={{ 
                maxHeight: showAllTransactions ? "none" : "none",
                overflowY: showAllTransactions ? "visible" : "visible",
                overflowX: "auto",
                border: "1px solid var(--border-color)",
                borderRadius: "var(--radius-md)",
                position: "relative"
              }}
            >
              {displayedTransactions.length > 0 ? (
                <TransactionsTable transactions={displayedTransactions} />
              ) : (
                <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
                  No transactions found in the database
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Snackbar message={current} onDismiss={dismiss} />
    </AdminLayout>
  );
};

export default AdminDashboard;
