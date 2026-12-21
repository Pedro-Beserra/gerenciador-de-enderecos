import * as React from 'react';
import { useState, useEffect } from 'react';

const EMPTY_FORM = {
  apelido: '',
  cep: '',
  pais: 'Brasil',
  estado: '',
  cidade: '',
  bairro: '',
  rua: '',
  numero: '',
  complemento: '',
};

function formatCepInput(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 8);
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}

const INPUT_CLASS =
  'w-full min-h-[44px] rounded-xl bg-slate-950/70 border border-white/[0.1] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors hover:border-white/[0.18] focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30';

const INPUT_ERROR_CLASS =
  'w-full min-h-[44px] rounded-xl bg-slate-950/70 border border-rose-400/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-400/30';

export default function AddressForm({
  onSave,
  addressExist,
  onCancel,
  isSubmitting = false,
  submitError = '',
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (addressExist) {
      setFormData({
        apelido: addressExist.apelido ?? '',
        cep: formatCepInput(addressExist.cep ?? ''),
        pais: addressExist.pais ?? '',
        estado: addressExist.estado ?? '',
        cidade: addressExist.cidade ?? '',
        bairro: addressExist.bairro ?? '',
        rua: addressExist.rua ?? '',
        numero: addressExist.numero ?? '',
        complemento: addressExist.complemento ?? '',
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setFieldErrors({});
  }, [addressExist]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'cep' ? formatCepInput(value) : value;
    setFormData((prev) => ({ ...prev, [name]: nextValue }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validate = () => {
    const errors = {};
    const required = [
      ['cep', 'Informe o CEP.'],
      ['pais', 'Informe o país.'],
      ['estado', 'Informe o estado.'],
      ['cidade', 'Informe a cidade.'],
      ['bairro', 'Informe o bairro.'],
      ['rua', 'Informe a rua.'],
      ['numero', 'Informe o número.'],
    ];

    for (const [key, message] of required) {
      if (!String(formData[key] ?? '').trim()) {
        errors[key] = message;
      }
    }

    const cepDigits = String(formData.cep ?? '').replace(/\D/g, '');
    if (cepDigits.length > 0 && cepDigits.length !== 8) {
      errors.cep = 'O CEP deve conter exatamente 8 dígitos.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    onSave({
      ...formData,
      cep: String(formData.cep).replace(/\D/g, ''),
      apelido: formData.apelido.trim(),
      pais: formData.pais.trim(),
      estado: formData.estado.trim(),
      cidade: formData.cidade.trim(),
      bairro: formData.bairro.trim(),
      rua: formData.rua.trim(),
      numero: formData.numero.trim(),
      complemento: formData.complemento.trim(),
    });
  };

  return (
    <section className="w-full max-w-2xl mx-auto">
      <div className="mb-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-lg px-1 py-1"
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
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Voltar para endereços
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative rounded-2xl glass-surface glass-surface-specular p-6 sm:p-8 space-y-6"
      >
        <header className="space-y-1 border-b border-white/[0.08] pb-5">
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            {addressExist ? 'Editar endereço' : 'Novo endereço'}
          </h2>
          <p className="text-sm text-slate-400">
            Preencha os dados de localização abaixo. Campos marcados com * são obrigatórios.
          </p>
        </header>

        {submitError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-4 py-3 text-sm text-rose-200"
          >
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Apelido */}
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="field-apelido" className="block text-xs font-medium text-slate-300">
              Apelido <span className="text-slate-500">(opcional)</span>
            </label>
            <input
              id="field-apelido"
              name="apelido"
              type="text"
              placeholder="Ex: Casa, Trabalho, Escritório"
              value={formData.apelido}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </div>

          {/* CEP */}
          <div className="space-y-1.5">
            <label htmlFor="field-cep" className="block text-xs font-medium text-slate-300">
              CEP <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-cep"
              name="cep"
              type="text"
              inputMode="numeric"
              placeholder="00000-000"
              value={formData.cep}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.cep)}
              aria-describedby={fieldErrors.cep ? 'error-cep' : undefined}
              className={fieldErrors.cep ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.cep && (
              <p id="error-cep" className="text-xs text-rose-300">
                {fieldErrors.cep}
              </p>
            )}
          </div>

          {/* País */}
          <div className="space-y-1.5">
            <label htmlFor="field-pais" className="block text-xs font-medium text-slate-300">
              País <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-pais"
              name="pais"
              type="text"
              placeholder="Ex: Brasil"
              value={formData.pais}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.pais)}
              aria-describedby={fieldErrors.pais ? 'error-pais' : undefined}
              className={fieldErrors.pais ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.pais && (
              <p id="error-pais" className="text-xs text-rose-300">
                {fieldErrors.pais}
              </p>
            )}
          </div>

          {/* Estado */}
          <div className="space-y-1.5">
            <label htmlFor="field-estado" className="block text-xs font-medium text-slate-300">
              Estado <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-estado"
              name="estado"
              type="text"
              placeholder="Ex: SP"
              value={formData.estado}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.estado)}
              aria-describedby={fieldErrors.estado ? 'error-estado' : undefined}
              className={fieldErrors.estado ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.estado && (
              <p id="error-estado" className="text-xs text-rose-300">
                {fieldErrors.estado}
              </p>
            )}
          </div>

          {/* Cidade */}
          <div className="space-y-1.5">
            <label htmlFor="field-cidade" className="block text-xs font-medium text-slate-300">
              Cidade <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-cidade"
              name="cidade"
              type="text"
              placeholder="Ex: São Paulo"
              value={formData.cidade}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.cidade)}
              aria-describedby={fieldErrors.cidade ? 'error-cidade' : undefined}
              className={fieldErrors.cidade ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.cidade && (
              <p id="error-cidade" className="text-xs text-rose-300">
                {fieldErrors.cidade}
              </p>
            )}
          </div>

          {/* Bairro */}
          <div className="space-y-1.5">
            <label htmlFor="field-bairro" className="block text-xs font-medium text-slate-300">
              Bairro <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-bairro"
              name="bairro"
              type="text"
              placeholder="Ex: Bela Vista"
              value={formData.bairro}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.bairro)}
              aria-describedby={fieldErrors.bairro ? 'error-bairro' : undefined}
              className={fieldErrors.bairro ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.bairro && (
              <p id="error-bairro" className="text-xs text-rose-300">
                {fieldErrors.bairro}
              </p>
            )}
          </div>

          {/* Número */}
          <div className="space-y-1.5">
            <label htmlFor="field-numero" className="block text-xs font-medium text-slate-300">
              Número <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-numero"
              name="numero"
              type="text"
              placeholder="Ex: 1000"
              value={formData.numero}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.numero)}
              aria-describedby={fieldErrors.numero ? 'error-numero' : undefined}
              className={fieldErrors.numero ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.numero && (
              <p id="error-numero" className="text-xs text-rose-300">
                {fieldErrors.numero}
              </p>
            )}
          </div>

          {/* Rua */}
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="field-rua" className="block text-xs font-medium text-slate-300">
              Rua / Logradouro <span className="text-indigo-400">*</span>
            </label>
            <input
              id="field-rua"
              name="rua"
              type="text"
              placeholder="Ex: Avenida Paulista"
              value={formData.rua}
              onChange={handleChange}
              required
              aria-invalid={Boolean(fieldErrors.rua)}
              aria-describedby={fieldErrors.rua ? 'error-rua' : undefined}
              className={fieldErrors.rua ? INPUT_ERROR_CLASS : INPUT_CLASS}
            />
            {fieldErrors.rua && (
              <p id="error-rua" className="text-xs text-rose-300">
                {fieldErrors.rua}
              </p>
            )}
          </div>

          {/* Complemento */}
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor="field-complemento" className="block text-xs font-medium text-slate-300">
              Complemento <span className="text-slate-500">(opcional)</span>
            </label>
            <input
              id="field-complemento"
              name="complemento"
              type="text"
              placeholder="Ex: Apto 42, Bloco B"
              value={formData.complemento}
              onChange={handleChange}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-white/[0.08]">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.06] border border-white/[0.08] hover:bg-white/[0.1] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            data-testid="submit-address-button"
            className="min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-400 shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] transition-all cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080b14]"
          >
            {isSubmitting
              ? 'Salvando...'
              : addressExist
                ? 'Salvar alterações'
                : 'Cadastrar endereço'}
          </button>
        </div>
      </form>
    </section>
  );
}
