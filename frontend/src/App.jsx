import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addressService } from '../services/addressService.js';
import AddressList from '../components/addressList.jsx';
import AddressForm from '../components/addressForm.jsx';
import FilterPopover, { getSortSummary } from '../components/FilterPopover.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';

export function App() {
  const queryClient = useQueryClient();
  const [currentScreen, setCurrentScreen] = useState('listar'); // 'listar' | 'criar' | 'editar'
  const [addressEdit, setAddressEdit] = useState(null);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('criado_em');
  const [order, setOrder] = useState('desc');

  const [page, setPage] = useState(1);
  const itemsByPage = 6;

  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setPage(1);
  };

  const {
    data: paginationData = { results: [], total: 0 },
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['addresses', searchTerm, page, sortBy, order],
    queryFn: () => addressService.getAll(searchTerm, page, itemsByPage, sortBy, order),
  });

  const handleSortChange = (newSortBy, newOrder) => {
    setSortBy(newSortBy);
    setOrder(newOrder);
    setPage(1);
  };

  const addresses = paginationData.results ?? [];
  const totalRecords = paginationData.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalRecords / itemsByPage));
  const nextPageExist = page * itemsByPage < totalRecords;

  // DELETE
  const deleteMutation = useMutation({
    mutationFn: addressService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setAddressToDelete(null);
      if (addresses.length === 1 && page > 1) {
        setPage((old) => Math.max(old - 1, 1));
      }
      showToast('success', 'Endereço excluído com sucesso.');
    },
    onError: (err) => {
      setAddressToDelete(null);
      showToast('error', err.message || 'Não foi possível excluir o endereço.');
    },
  });

  // CREATE
  const createMutation = useMutation({
    mutationFn: addressService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setCurrentScreen('listar');
      setPage(1);
      showToast('success', 'Endereço cadastrado com sucesso.');
    },
  });

  // UPDATE
  const updateMutation = useMutation({
    mutationFn: addressService.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setCurrentScreen('listar');
      showToast('success', 'Endereço atualizado com sucesso.');
    },
  });

  const saveForm = (dataForm) => {
    if (currentScreen === 'editar' && addressEdit) {
      updateMutation.mutate({
        id: addressEdit.id,
        data: dataForm,
      });
      return;
    }
    createMutation.mutate(dataForm);
  };

  const openCreateScreen = () => {
    createMutation.reset();
    updateMutation.reset();
    setAddressEdit(null);
    setCurrentScreen('criar');
  };

  const initEdit = (address) => {
    createMutation.reset();
    updateMutation.reset();
    setAddressEdit(address);
    setCurrentScreen('editar');
  };

  const formSubmitError =
    currentScreen === 'editar'
      ? updateMutation.error?.message || ''
      : createMutation.error?.message || '';

  const isFormSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="ambient-backdrop min-h-dvh text-slate-100 flex flex-col">
      {/* Toast de feedback */}
      {toast && (
        <div
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className="fixed top-5 right-5 z-40 max-w-sm"
        >
          <div
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-xl border ${
              toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-400/30 text-rose-100'
                : 'bg-emerald-950/90 border-emerald-400/30 text-emerald-100'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Fechar notificação"
              className="text-current/70 hover:text-current cursor-pointer ml-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex-1 flex flex-col gap-8">
        {/* Cabeçalho */}
        <header className="space-y-2 text-center sm:text-left">

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-[-0.03em] leading-tight">
            Gerenciador de Endereços
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Busque, ordene e organize seus endereços cadastrados em uma visualização limpa e rápida.
          </p>
        </header>

        {/* Tela de Listagem */}
        {currentScreen === 'listar' && (
          <div className="space-y-6">
            {/* Barra de busca + Filtros na linha superior, botão Criar abaixo do input */}
            <section
              aria-label="Busca, filtros e ações"
              className="relative z-20 rounded-2xl glass-surface glass-surface-specular p-4 sm:p-5 space-y-3.5"
            >
              {/* Linha 1: Input de busca + Botão de Filtros ao lado */}
              <div className="flex flex-row items-center gap-3">
                <div className="relative flex-1">
                  <label htmlFor="address-search" className="sr-only">
                    Buscar endereço por apelido, cidade, bairro ou rua
                  </label>
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    id="address-search"
                    type="search"
                    placeholder="Buscar por apelido, cidade, bairro, rua ou CEP..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="w-full min-h-[46px] pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/75 border border-white/[0.1] text-sm text-slate-100 placeholder:text-slate-500 transition-colors hover:border-white/[0.18] focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Limpar busca"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>

                <FilterPopover
                  currentSort={sortBy}
                  currentOrder={order}
                  onSortChange={handleSortChange}
                />
              </div>

              {/* Linha 2: Botão de criar abaixo do input + resumo discreto de ordenação/total */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={openCreateScreen}
                  data-testid="create-address-button"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080b14] sm:w-auto w-full"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Adicionar Novo Endereço
                </button>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07]">
                    <span className="text-slate-500">Ordenação:</span>
                    <span className="text-slate-200 font-medium">{getSortSummary(sortBy, order)}</span>
                  </span>
                  {!isLoading && !error && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] tabular-nums">
                      {totalRecords} {totalRecords === 1 ? 'endereço' : 'endereços'}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Estado de Erro */}
            {error ? (
              <section
                role="alert"
                className="rounded-2xl glass-surface p-8 text-center space-y-4 border-rose-500/25"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-white">
                    Não foi possível carregar os endereços
                  </h2>
                  <p className="text-sm text-slate-400">
                    {error.message || 'Verifique se o servidor backend está em execução e tente novamente.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Tentar novamente
                </button>
              </section>
            ) : (
              <>
                <AddressList
                  addresses={addresses}
                  isLoading={isLoading}
                  searchTerm={searchTerm}
                  onClearSearch={handleClearSearch}
                  onCreateClick={openCreateScreen}
                  onEditClick={initEdit}
                  onDeleteClick={(address) => setAddressToDelete(address)}
                />

                {/* Paginação */}
                {!isLoading && totalRecords > 0 && (
                  <nav
                    aria-label="Paginação de endereços"
                    className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2"
                  >
                    <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
                      Página <span className="text-slate-100 font-medium">{page}</span> de{' '}
                      <span className="text-slate-100 font-medium">{totalPages}</span>
                      {' · '}
                      {totalRecords} {totalRecords === 1 ? 'registro' : 'registros'}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPage((old) => Math.max(old - 1, 1))}
                        disabled={page === 1}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.1] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                      >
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
                          <polyline points="15 18 9 12 15 6" />
                        </svg>
                        Anterior
                      </button>

                      <button
                        type="button"
                        onClick={() => setPage((old) => old + 1)}
                        disabled={!nextPageExist}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.1] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                      >
                        Próxima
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
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>
        )}

        {/* Tela de Criação / Edição */}
        {(currentScreen === 'criar' || currentScreen === 'editar') && (
          <AddressForm
            onSave={saveForm}
            addressExist={addressEdit}
            onCancel={() => setCurrentScreen('listar')}
            isSubmitting={isFormSubmitting}
            submitError={formSubmitError}
          />
        )}
      </main>

      {/* Modal de confirmação de exclusão */}
      <ConfirmDeleteModal
        address={addressToDelete}
        isPending={deleteMutation.isPending}
        onCancel={() => setAddressToDelete(null)}
        onConfirm={(id) => deleteMutation.mutate(id)}
      />
    </div>
  );
}
