"use client";

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/admin/kit';

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

type ToastTone = 'success' | 'error' | 'info' | 'warning';
type Toast = { id: number; tone: ToastTone; title: string; description?: string };
type ToastApi = {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
};

const ToastContext = React.createContext<ToastApi | null>(null);

const toastStyle: Record<ToastTone, { icon: typeof Info; cls: string }> = {
  success: { icon: CheckCircle2, cls: 'text-emerald-600' },
  error: { icon: AlertCircle, cls: 'text-red-600' },
  info: { icon: Info, cls: 'text-vf-blue' },
  warning: { icon: TriangleAlert, cls: 'text-amber-600' },
};

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

type ConfirmOptions = {
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
};
type ConfirmState = ConfirmOptions & { resolve: (ok: boolean) => void };
const ConfirmContext = React.createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);

export function AdminFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const [confirmState, setConfirmState] = React.useState<ConfirmState | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const counter = React.useRef(0);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const dismiss = React.useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = React.useCallback((tone: ToastTone, title: string, description?: string) => {
    const id = ++counter.current;
    setToasts((list) => [...list.slice(-3), { id, tone, title, description }]);
    window.setTimeout(() => dismiss(id), tone === 'error' ? 6000 : 3500);
  }, [dismiss]);

  const toastApi = React.useMemo<ToastApi>(() => ({
    success: (t, d) => push('success', t, d),
    error: (t, d) => push('error', t, d),
    info: (t, d) => push('info', t, d),
    warning: (t, d) => push('warning', t, d),
  }), [push]);

  const confirm = React.useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    setConfirmState({ ...options, resolve });
  }), []);

  const closeConfirm = (ok: boolean) => {
    confirmState?.resolve(ok);
    setConfirmState(null);
  };

  return (
    <ToastContext.Provider value={toastApi}>
      <ConfirmContext.Provider value={confirm}>
        {children}

        <Modal
          open={Boolean(confirmState)}
          onClose={() => closeConfirm(false)}
          size="sm"
          title={confirmState?.title ?? ''}
          footer={
            <>
              <Button variant="secondary" onClick={() => closeConfirm(false)}>{confirmState?.cancelLabel ?? 'Hủy'}</Button>
              <Button data-autofocus variant={confirmState?.tone === 'primary' ? 'primary' : 'danger'} onClick={() => closeConfirm(true)}>
                {confirmState?.confirmLabel ?? 'Xác nhận'}
              </Button>
            </>
          }
        >
          {confirmState?.description && <div className="text-sm leading-6 text-slate-600">{confirmState.description}</div>}
        </Modal>

        {mounted && createPortal(
          <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[1100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
            {toasts.map((toast) => {
              const { icon: Icon, cls } = toastStyle[toast.tone];
              return (
                <div key={toast.id} role={toast.tone === 'error' ? 'alert' : 'status'} className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/10">
                  <Icon size={18} className={cn('mt-0.5 shrink-0', cls)} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
                    {toast.description && <p className="mt-0.5 text-sm text-slate-500">{toast.description}</p>}
                  </div>
                  <button type="button" onClick={() => dismiss(toast.id)} aria-label="Đóng" className="-m-1 rounded p-1 text-slate-400 hover:text-slate-700"><X size={15} /></button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside AdminFeedbackProvider');
  return ctx;
}

export function useConfirm() {
  const ctx = React.useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used inside AdminFeedbackProvider');
  return ctx;
}

/** Extract a readable message from a failed API response. */
export async function readError(response: Response, fallback: string) {
  try {
    const body = await response.json() as { message?: string | string[] };
    if (Array.isArray(body.message)) return body.message[0] || fallback;
    return body.message || fallback;
  } catch {
    return fallback;
  }
}
