import { create } from 'zustand';

export interface ToastItem {
  id: string;
  message: string;
  kind?: 'info' | 'success' | 'warning' | 'error';
}

interface ToastStore {
  toasts: ToastItem[];
  push: (message: string, kind?: 'info' | 'success' | 'warning' | 'error') => void;
  dismiss: (id: string) => void;
}

let toastSeq = 0;

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  push: (message, kind = 'info') => {
    const id = `t-${Date.now()}-${++toastSeq}`;
    set((s) => ({ toasts: [...s.toasts, { id, message, kind }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
