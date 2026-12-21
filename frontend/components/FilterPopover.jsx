import React, { useState, useRef, useEffect } from 'react';

const SORT_OPTIONS = [
  { value: 'criado_em', label: 'Data de criação', defaultOrder: 'desc' },
  { value: 'atualizado_em', label: 'Última atualização', defaultOrder: 'desc' },
  { value: 'apelido', label: 'Ordem alfabética', defaultOrder: 'asc' },
];

export function getSortSummary(sortBy, order) {
  if (sortBy === 'apelido') {
    return order === 'asc' ? 'Alfabética (A–Z)' : 'Alfabética (Z–A)';
  }
  if (sortBy === 'atualizado_em') {
    return order === 'desc' ? 'Atualizados recentemente' : 'Atualizados há mais tempo';
  }
  return order === 'desc' ? 'Mais recentes' : 'Mais antigos';
}

export default function FilterPopover({ currentSort, currentOrder, onSortChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const isCustomSort = currentSort !== 'criado_em' || currentOrder !== 'desc';

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleFieldSelect = (field, defaultOrder) => {
    if (currentSort === field) {
      onSortChange(field, currentOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSortChange(field, defaultOrder);
    }
  };

  const handleOrderSelect = (newOrder) => {
    onSortChange(currentSort, newOrder);
  };

  const handleReset = () => {
    onSortChange('criado_em', 'desc');
    setIsOpen(false);
  };

  const isAlphabetic = currentSort === 'apelido';

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="address-filter-popover"
        data-testid="filter-button"
        className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080b14] ${
          isOpen || isCustomSort
            ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/40 shadow-[0_0_20px_-4px_rgba(99,102,241,0.35)]'
            : 'bg-slate-900/80 text-slate-200 border border-white/[0.1] hover:bg-slate-800/90 hover:border-white/[0.18]'
        }`}
      >
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="7" y1="12" x2="17" y2="12" />
          <line x1="10" y1="18" x2="14" y2="18" />
        </svg>
        <span>Filtros</span>
        {isCustomSort && (
          <span
            className="w-2 h-2 rounded-full bg-indigo-400"
            aria-label="Ordenação personalizada ativa"
          />
        )}
      </button>

      {isOpen && (
        <div
          id="address-filter-popover"
          role="region"
          aria-label="Opções de ordenação e filtro"
          className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-[#0f1525]/95 backdrop-blur-xl border border-white/[0.12] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.75)] glass-surface-specular p-4 z-50 origin-top-right"
        >
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.08]">
            <h3 className="text-sm font-semibold text-slate-100">Ordenar endereços</h3>
            {isCustomSort && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                Restaurar padrão
              </button>
            )}
          </div>

          <div className="space-y-2" role="group" aria-label="Critério de ordenação">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Critério
            </p>
            <div className="space-y-1.5">
              {SORT_OPTIONS.map((option) => {
                const active = currentSort === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleFieldSelect(option.value, option.defaultOrder)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                      active
                        ? 'bg-indigo-500/20 text-indigo-100 border border-indigo-400/30 font-medium'
                        : 'text-slate-300 border border-transparent hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    <span>{option.label}</span>
                    {active && (
                      <svg
                        className="w-4 h-4 text-indigo-300 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/[0.08] space-y-2" role="group" aria-label="Direção da ordenação">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Direção
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleOrderSelect('desc')}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  currentOrder === 'desc'
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]'
                }`}
              >
                {isAlphabetic ? 'Z → A' : 'Mais recentes'}
              </button>
              <button
                type="button"
                onClick={() => handleOrderSelect('asc')}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  currentOrder === 'asc'
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]'
                }`}
              >
                {isAlphabetic ? 'A → Z' : 'Mais antigos'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
