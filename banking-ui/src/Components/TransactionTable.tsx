import React from "react";
import type { Transaction } from "../types";

interface Props {
  transactions: Transaction[];
}

const TransactionsTable: React.FC<Props> = ({ transactions }) => {
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const formatAmount = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatCardNumber = (cardNumber: string) => {
    return cardNumber.replace(/(\d{4})(?=\d)/g, '$1-');
  };

  const getStatusClass = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'success') return 'status-success';
    if (statusLower === 'failed') return 'status-failed';
    return 'status-pending';
  };

  const getTypeClass = (type: string) => {
    const typeLower = type.toLowerCase();
    if (typeLower === 'topup' || typeLower === 'TOPUP') return 'type-topup';
    if (typeLower === 'withdraw' || typeLower === 'WITHDRAW') return 'type-withdraw';
    return '';
  };

  const formatType = (type: string) => {
    const typeLower = type.toLowerCase();
    if (typeLower === 'topup' || typeLower === 'TOPUP') return 'Top-Up';
    if (typeLower === 'withdraw' || typeLower === 'WITHDRAW') return 'Withdraw';
    return type;
  };

  return (
    <div className="table-container">
      <table className="transactions-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Card Number</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Message</th>
            <th>Created At</th>
          </tr>
        </thead>
        <tbody>
          {transactions && transactions.length > 0 ? (
            transactions.map((t) => (
              <tr key={t.id}>
                <td className="transaction-id">#{t.id}</td>
                <td className="transaction-card-number">{formatCardNumber(t.cardNumber)}</td>
                <td>
                  <span className={`type-badge ${getTypeClass(t.type)}`}>
                    {formatType(t.type)}
                  </span>
                </td>
                <td>
                  <strong className={`transaction-amount ${(t.type === 'TOPUP' || t.type.toLowerCase() === 'topup') ? 'positive' : ''}`}>
                    {(t.type === 'TOPUP' || t.type.toLowerCase() === 'topup') ? '+' : '-'}{formatAmount(t.amount)}
                  </strong>
                </td>
                <td>
                  <span className={`status-badge ${getStatusClass(t.status)}`}>
                    {t.status}
                  </span>
                </td>
                <td className="transaction-message">
                  {t.message || '-'}
                </td>
                <td className="transaction-date">
                  {formatDate(t.createdAt)}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={7} className="empty-state">
                <div className="empty-state-text">No transactions found</div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionsTable;
