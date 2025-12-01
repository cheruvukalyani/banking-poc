import React from "react";
import type { SnackbarMessage } from "../hooks/useSnackbar";

interface SnackbarProps {
  message: SnackbarMessage | null;
  onDismiss: () => void;
}

const Snackbar: React.FC<SnackbarProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div className={`snackbar snackbar-${message.type}`} role="status" aria-live="polite">
      <div className="snackbar-text">{message.text}</div>
      <button
        className="snackbar-close"
        onClick={onDismiss}
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  );
};

export default Snackbar;

