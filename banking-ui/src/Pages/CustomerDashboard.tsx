import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useSnackbar } from "../hooks/useSnackbar";
import { apiSystem2 } from "../api";
import CardEntryForm from "../Components/CardEntryForm";
import TransactionsTable from "../Components/TransactionTable";
import Snackbar from "../Components/Snackbar";
import { CustomerLayout } from "../Components/Layout";
import type { Card, Transaction } from "../types";

const formatIndianRupee = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const CustomerDashboard: React.FC = () => {
  const { user, setCustomerCard } = useAuth();
  const [card, setCard] = useState<Card | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const cardNumber = user?.cardNumber;

  const { showError, showSuccess, current, dismiss } = useSnackbar();

  const loadData = async () => {
    if (!cardNumber) return;
    try {
      const cardRes = await apiSystem2.get<Card>(`/api/cards/${cardNumber}`);
      setCard(cardRes.data);

      const txRes = await apiSystem2.get<Transaction[]>(
        `/api/cards/${cardNumber}/transactions`
      );
      setTransactions(txRes.data);
    } catch (error) {
      console.error(error);
      showError("Failed to load card details or transactions");
    }
  };

  useEffect(() => {
    loadData();
  }, [cardNumber]);

  const handleCardEntrySuccess = (cardNum: string) => {
    setCustomerCard(cardNum);
  };
  if (!user) return null;

  if (!cardNumber) {
    return (
      <CustomerLayout>
        <div className="page-content">
          <div className="content-card">
            <h2 className="page-title">Customer Dashboard</h2>
            <CardEntryForm 
              onSuccess={handleCardEntrySuccess}
              showSuccess={showSuccess}
              showError={showError}
            />
          </div>
          <Snackbar message={current} onDismiss={dismiss} />
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="page-content">
        <div className="content-card">
          <h2 className="page-title">Customer Dashboard</h2>

          {card ? (
            <div className="card-info">
              <div className="info-card">
                <div className="info-card-label">Card Number</div>
                <div className="info-card-value">{card.cardNumber}</div>
              </div>
              <div className="info-card">
                <div className="info-card-label">Balance</div>
                <div className="info-card-value">{formatIndianRupee(card.balance)}</div>
              </div>
            </div>
          ) : (
            <div className="loading">Loading card details...</div>
          )}

          <h3 className="section-title">Transaction History</h3>
          <TransactionsTable transactions={transactions} />
        </div>
      </div>
      <Snackbar message={current} onDismiss={dismiss} />
    </CustomerLayout>
  );
};

export default CustomerDashboard;
