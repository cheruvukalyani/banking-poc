import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useSnackbar } from "../hooks/useSnackbar";
import { useNavigate } from "react-router-dom";
import { apiSystem1 } from "../api";
import type { TransactionResponse } from "../types";
import axios from "axios";
import Snackbar from "../Components/Snackbar";
import { CustomerLayout } from "../Components/Layout";

const WithdrawPage: React.FC = () => {
  const { user } = useAuth();
  const { showError, showSuccess, current, dismiss } = useSnackbar();
  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const cardNumber = user?.cardNumber;

  useEffect(() => {
    if (user && user.role === "customer" && !cardNumber) {
      navigate("/customer/dashboard");
    }
  }, [user, cardNumber, navigate]);

  if (!user || user.role !== "customer") {
    return null;
  }

  if (!cardNumber) {
    return null;
  }

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const parsedAmount = parseFloat(amount);

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      showError("Please enter a valid positive amount.");
      setIsLoading(false);
      return;
    }

    if (!pin || pin.length < 4) {
      showError("Please enter a valid PIN (4-6 digits).");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        cardNumber,
        pin,
        amount: parsedAmount,
        type: "withdraw",
      };

      const res = await apiSystem1.post<TransactionResponse>("/transaction", payload);
      const data = res.data;
      
      if (data.success) {
        showSuccess(data.message || "Withdrawal successful!");
        setPin("");
        setAmount("");
        setTimeout(() => {
          navigate("/customer/dashboard");
        }, 1500);
      } else {
        showError(data.message || "Error performing withdrawal");
      }
    } catch (error) {
      console.error("Transaction error:", error);
      
      let errorMessage = "Error performing withdrawal";
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          const responseData = error.response.data;
          if (responseData && typeof responseData === 'object' && 'message' in responseData) {
            errorMessage = responseData.message as string;
          } else if (typeof responseData === 'string') {
            errorMessage = responseData;
          } else {
            errorMessage = `Error: ${error.response.status} ${error.response.statusText}`;
          }
        } else if (error.request) {
          errorMessage = "Cannot connect to the server. Please ensure the gateway service is running.";
        } else {
          errorMessage = error.message || "Error performing withdrawal";
        }
      }
      
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CustomerLayout>
      <div className="page-content">
        <div className="content-card">
          <h2 className="page-title">Withdraw Money</h2>
          <form onSubmit={handleTransaction}>
            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input
                type="text"
                value={cardNumber}
                readOnly
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="form-input"
                placeholder="Enter your PIN"
                required
                minLength={4}
                maxLength={6}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Amount</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="form-input"
                placeholder="0.00"
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-block"
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Withdraw"}
            </button>
          </form>
        </div>
      </div>
      <Snackbar message={current} onDismiss={dismiss} />
    </CustomerLayout>
  );
};

export default WithdrawPage;

