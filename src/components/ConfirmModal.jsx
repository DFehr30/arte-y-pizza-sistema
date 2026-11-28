import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Trash2, X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title = 'Confirmar acción',
  message = '',
  detail = '',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger', // 'danger' | 'warning' | 'primary'
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = variant === 'danger';
  const isWarning = variant === 'warning';

  const iconBoxClass = isDanger
    ? 'bg-red-100 text-red-700'
    : isWarning
    ? 'bg-amber-100 text-amber-700'
    : 'bg-emerald-100 text-[#1B4332]';

  const confirmBtnClass = isDanger
    ? 'bg-red-600 hover:bg-red-700 text-white'
    : isWarning
    ? 'bg-amber-600 hover:bg-amber-700 text-white'
    : 'bg-[#1B4332] hover:bg-[#143326] text-white';

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4 border border-stone-200"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}>
              {isDanger ? (
                <Trash2 className="w-5 h-5" />
              ) : isWarning ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <h3 className="font-extrabold text-gray-900 text-base leading-snug">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-full hover:bg-stone-100 text-gray-500"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
          <p>{message}</p>
          {detail && (
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-gray-800 font-semibold">
              {detail}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold transition"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-sm transition ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
