import React, { useState } from "react";
import { apiSystem2 } from "../api";
import axios from "axios";

interface CardEntryFormProps {
  onSuccess: (cardNumber: string) => void;
  showSuccess?: (text: string, duration?: number) => void;
  showError?: (text: string, duration?: number) => void;
}

interface CardResponse {
  success: boolean;
  message: string;
  cardNumber?: string;
  balance?: number;
}

const CardEntryForm: React.FC<CardEntryFormProps> = ({ 
  onSuccess, 
  showSuccess, 
  showError 
}) => {
  const [cardNumber, setCardNumber] = useState("");
  const [pin, setPin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isNewCard, setIsNewCard] = useState<boolean | null>(null);

  const validateCardNumber = (card: string): boolean => {
    const sanitized = card.replace(/\s+/g, "");
    return /^\d{16}$/.test(sanitized) && sanitized.startsWith("4");
  };

  const validatePin = (pin: string): boolean => {
    return /^\d{4,6}$/.test(pin);
  };

  const handleCardNumberBlur = async () => {
    const sanitized = cardNumber.replace(/\s+/g, "");
    if (!validateCardNumber(sanitized)) {
      return;
    }

    try {
      const response = await apiSystem2.get(`/api/cards/${sanitized}`);
      setIsNewCard(false); // Card exists
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setIsNewCard(true); // Card doesn't exist
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const sanitizedCard = cardNumber.replace(/\s+/g, "");

    if (!validateCardNumber(sanitizedCard)) {
      showError?.("Card number must be exactly 16 digits and start with '4'");
      setIsLoading(false);
      return;
    }

    if (!validatePin(pin)) {
      showError?.("PIN must be 4-6 digits");
      setIsLoading(false);
      return;
    }

    try {
      if (isNewCard) {
        const response = await apiSystem2.post<CardResponse>("/api/cards/register", {
          cardNumber: sanitizedCard,
          pin: pin,
        });

        if (response.data.success) {
          showSuccess?.(response.data.message || "Card registered successfully");
          onSuccess(sanitizedCard);
        } else {
          showError?.(response.data.message || "Failed to register card");
        }
      } else {
        const response = await apiSystem2.post<CardResponse>("/api/cards/verify", {
          cardNumber: sanitizedCard,
          pin: pin,
        });

        if (response.data.success) {
          showSuccess?.(response.data.message || "Card verified successfully");
          onSuccess(sanitizedCard);
        } else {
          showError?.(response.data.message || "Invalid PIN or card not found");
        }
      }
    } catch (error) {
      console.error("Card operation error:", error);
      let errorMessage = "An error occurred";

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
          errorMessage = "Cannot connect to the server. Please ensure the service is running.";
        } else {
          errorMessage = error.message || "An error occurred";
        }
      }

      showError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCardNumber = (value: string): string => {
    const numbers = value.replace(/\s+/g, "").replace(/\D/g, "");
    return numbers.match(/.{1,4}/g)?.join(" ") || numbers;
  };

  return (
    <div className="form-card">
      <h3 className="form-title">Enter Your Card Details</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Card Number</label>
          <input
            type="text"
            value={formatCardNumber(cardNumber)}
            onChange={(e) => {
              const numbers = e.target.value.replace(/\s+/g, "").replace(/\D/g, "");
              if (numbers.length <= 16) {
                setCardNumber(numbers);
                setIsNewCard(null); // Reset when card number changes
              }
            }}
            onBlur={handleCardNumberBlur}
            className="form-input"
            placeholder="4123 4567 8901 2345"
            required
            maxLength={19} // 16 digits + 3 spaces
            autoFocus
          />
          <p className="form-help-text">
            Card number must be 16 digits starting with '4'
          </p>
          {isNewCard === true && (
            <p className="form-help-text" style={{ color: "var(--primary-color)", fontWeight: 500 }}>
              New card detected. It will be registered.
            </p>
          )}
          {isNewCard === false && (
            <p className="form-help-text" style={{ color: "var(--success-color)", fontWeight: 500 }}>
              Existing card detected. Please enter your PIN to verify.
            </p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">PIN</label>
          <input
            type="password"
            value={pin}
            onChange={(e) => {
              const numbers = e.target.value.replace(/\D/g, "");
              if (numbers.length <= 6) {
                setPin(numbers);
              }
            }}
            className="form-input"
            placeholder="Enter your PIN (4-6 digits)"
            required
            minLength={4}
            maxLength={6}
          />
          <p className="form-help-text">
            PIN must be 4-6 digits
          </p>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary btn-block"
          disabled={isLoading}
        >
          {isLoading 
            ? "Processing..." 
            : isNewCard 
              ? "Register Card" 
              : "Verify & Continue"}
        </button>
      </form>
    </div>
  );
};

export default CardEntryForm;

