import React, { useEffect, useRef } from 'react';

export default function ConfirmDeleteModal({ address, isPending, onCancel, onConfirm }) {
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    if (!address) return;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isPending) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [address, isPending, onCancel]);

  if (!address) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      onClick={() => {
        if (!isPending) onCancel();
      }}
    >
      <div
        className="relative w-full max-w-md rounded-2xl glass-surface glass-surface-specular p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/25 flex items-center justify-center text-rose-400 shrink-0">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </div>
          <div className="space-y-1">
            <h2 id="delete-modal-title" className="text-lg font-semibold text-white tracking-tight">
              Excluir endereço?
            </h2>
            <p id="delete-modal-description" className="text-sm text-slate-400 leading-relaxed">
              Você está prestes a remover{' '}
              <span className="text-slate-200 font-medium">
                {address.apelido || `${address.rua}, ${address.numero}`}
              </span>
              . Esta ação não pode ser desfeita.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isPending}
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.06] border border-white/[0.08] hover:bg-white/[0.1] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => onConfirm(address.id)}
            data-testid="confirm-delete-button"
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-white bg-rose-600 hover:bg-rose-500 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            {isPending ? 'Excluindo...' : 'Excluir endereço'}
          </button>
        </div>
      </div>
    </div>
  );
}
