import { useState, useCallback } from 'react';

export interface ToastData {
  id: string;
  title: string;
  message: string;
  points?: number;
  milestoneBonus?: number;
  rankChange?: {
    oldRank: number | null;
    newRank: number | null;
  };
  type?: 'success' | 'info' | 'warning' | 'error';
  duration?: number;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const showToast = useCallback((toast: Omit<ToastData, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastData = {
      id,
      type: 'success',
      duration: 4000,
      ...toast
    };

    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  return {
    toasts,
    showToast,
    hideToast,
    clearAll
  };
}
