import React from 'react';

function formatCep(cep) {
  if (!cep) return '';
  const digits = String(cep).replace(/\D/g, '');
  if (digits.length === 8) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return cep;
}

function AddressSkeletonGrid() {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full"
      aria-busy="true"
      aria-label="Carregando endereços"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl glass-surface p-5 space-y-4 animate-pulse"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-32 rounded-lg bg-white/[0.08]" />
            <div className="h-6 w-24 rounded-full bg-white/[0.06]" />
          </div>
          <div className="space-y-2.5">
            <div className="h-4 w-4/5 rounded bg-white/[0.07]" />
            <div className="h-3.5 w-3/5 rounded bg-white/[0.05]" />
            <div className="h-3.5 w-2/3 rounded bg-white/[0.05]" />
          </div>
          <div className="pt-4 border-t border-white/[0.07] flex gap-2">
            <div className="h-9 flex-1 rounded-xl bg-white/[0.06]" />
            <div className="h-9 flex-1 rounded-xl bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AddressList({
  addresses,
  isLoading,
  searchTerm,
  onClearSearch,
  onCreateClick,
  onEditClick,
  onDeleteClick,
}) {
  if (isLoading) {
    return <AddressSkeletonGrid />;
  }

  if (addresses.length === 0) {
    return (
      <section
        className="relative w-full rounded-2xl glass-surface glass-surface-specular px-6 py-14 text-center flex flex-col items-center justify-center gap-4"
        aria-live="polite"
      >
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>

        <div className="space-y-1.5 max-w-md">
          <h2 className="text-lg font-semibold text-white tracking-tight">
            {searchTerm ? 'Nenhum endereço encontrado' : 'Você ainda não tem endereços cadastrados'}
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            {searchTerm
              ? `Não encontramos resultados para "${searchTerm}". Tente outro termo ou limpe a busca.`
              : 'Comece cadastrando seu primeiro endereço para organizá-los por apelido, cidade ou CEP.'}
          </p>
        </div>

        {searchTerm ? (
          <button
            type="button"
            onClick={onClearSearch}
            className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-indigo-200 bg-indigo-500/15 border border-indigo-400/30 hover:bg-indigo-500/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            Limpar busca
          </button>
        ) : (
          <button
            type="button"
            onClick={onCreateClick}
            className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            + Adicionar primeiro endereço
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Lista de endereços"
      data-testid="address-grid"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full"
    >
      {addresses.map((address) => {
        const displayTitle = address.apelido?.trim() || 'Endereço';
        const formattedCep = formatCep(address.cep);

        return (
          <article
            key={address.id}
            data-testid={`address-card-${address.id}`}
            className="relative group flex flex-col rounded-2xl glass-surface glass-surface-specular p-5 transition-all duration-200 hover:border-indigo-400/30 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(0,0,0,0.6)]"
          >
            {/* Header do card */}
            <header className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-400/20 flex items-center justify-center text-indigo-300 shrink-0">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <h3
                  className="text-base font-semibold text-white tracking-tight truncate"
                  title={displayTitle}
                >
                  {displayTitle}
                </h3>
              </div>

              {formattedCep && (
                <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium tabular-nums bg-white/[0.05] text-slate-300 border border-white/[0.08]">
                  {formattedCep}
                </span>
              )}
            </header>

            {/* Corpo do endereço */}
            <div className="space-y-2.5 text-sm flex-1">
              <div>
                <p className="text-slate-100 font-medium leading-snug">
                  {address.rua}, {address.numero}
                </p>
                {address.complemento && (
                  <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                    {address.complemento}
                  </p>
                )}
              </div>

              <div className="pt-1 space-y-1 text-slate-400 text-xs leading-relaxed">
                <p>
                  <span className="text-slate-300">{address.bairro}</span>
                  {' · '}
                  {address.cidade}, {address.estado}
                </p>
                <p className="text-slate-500">{address.pais}</p>
              </div>
            </div>

            {/* Ações */}
            <footer className="mt-5 pt-4 border-t border-white/[0.07] flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onEditClick(address)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-slate-200 bg-white/[0.05] border border-white/[0.08] hover:bg-indigo-500/20 hover:text-indigo-100 hover:border-indigo-400/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                Editar
              </button>

              <button
                type="button"
                onClick={() => onDeleteClick(address)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-rose-300 bg-rose-500/[0.08] border border-rose-500/20 hover:bg-rose-500/20 hover:text-rose-200 hover:border-rose-400/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <svg
                  className="w-3.5 h-3.5"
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
                </svg>
                Excluir
              </button>
            </footer>
          </article>
        );
      })}
    </section>
  );
}
