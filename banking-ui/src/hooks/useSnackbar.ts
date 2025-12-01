import { useState, useCallback, useEffect } from "react";

export type SnackbarType = "success" | "error";

export interface SnackbarMessage {
  id: string;
  type: SnackbarType;
  text: string;
  duration?: number;
}

export const useSnackbar = () => {
  const [queue, setQueue] = useState<SnackbarMessage[]>([]);
  const [current, setCurrent] = useState<SnackbarMessage | null>(null);

  useEffect(() => {
    if (!current && queue.length > 0) {
      setCurrent(queue[0]);
      setQueue((q) => q.slice(1));
    }
  }, [queue, current]);

  useEffect(() => {
    if (!current) return;
    const duration = current.duration ?? 4000;
    const t = setTimeout(() => setCurrent(null), duration);
    return () => clearTimeout(t);
  }, [current]);

  const push = useCallback((type: SnackbarType, text: string, duration?: number) => {
    const msg: SnackbarMessage = {
      id: Math.random().toString(36).slice(2, 9),
      type,
      text,
      duration,
    };
    setQueue((q) => [...q, msg]);
  }, []);

  const showSuccess = useCallback((text: string, duration?: number) => push("success", text, duration), [push]);
  const showError = useCallback((text: string, duration?: number) => push("error", text, duration), [push]);

  const dismiss = useCallback(() => {
    setCurrent(null);
  }, []);

  return {
    showSuccess,
    showError,
    current,
    dismiss,
  };
};

