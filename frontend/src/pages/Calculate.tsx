import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Calculator,
  Package,
  Plane,
  Info,
  ChevronRight,
  DollarSign,
  Link,
  CheckCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { getExchangeRate, calculate, lookupProduct } from '../api/calculation';
import { useCalculationStore } from '../store/calculation.store';
import { formatBRL } from '../utils/format';
import Loader from '../components/UI/Loader';

type Step = 1 | 2 | 3;
type LookupStatus = 'idle' | 'loading' | 'success' | 'error';

export default function Calculate() {
  const navigate = useNavigate();
  const setResult = useCalculationStore((s) => s.setResult);
  const [step, setStep] = useState<Step>(1);

  const [form, setForm] = useState({
    productName: '',
    productUrl: '',
    priceUsd: '',
    quantity: '1',
    freightUsd: '20',
    regime: 'standard' as 'standard' | 'remessa_conforme',
    brazilPrice: '',
  });

  const [error, setError] = useState('');
  const [lookupStatus, setLookupStatus] = useState<LookupStatus>('idle');
  const [lookupMessage, setLookupMessage] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: rate, isLoading: loadingRate } = useQuery({
    queryKey: ['exchange-rate'],
    queryFn: getExchangeRate,
    staleTime: 30 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: calculate,
    onSuccess: (data) => {
      setResult(data);
      navigate('/result');
    },
    onError: (err: any) => {
      setError(err.response?.data?.error || 'Erro ao calcular. Tente novamente.');
    },
  });

  const updateField = (key: string, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Debounce: dispara busca 800ms após o usuário parar de digitar a URL
  useEffect(() => {
    const url = form.productUrl.trim();

    if (!url) {
      setLookupStatus('idle');
      setLookupMessage('');
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      setLookupStatus('loading');
      setLookupMessage('');

      try {
        const product = await lookupProduct(url);
        // Só preenche automaticamente se os campos ainda estiverem vazios
        setForm((f) => ({
          ...f,
          productName: f.productName.trim() ? f.productName : product.name,
          priceUsd: f.priceUsd.trim() ? f.priceUsd : String(product.priceUsd),
        }));
        setLookupStatus('success');
        setLookupMessage(`Produto encontrado (${product.source})`);
      } catch (err: any) {
        setLookupStatus('error');
        setLookupMessage(
          err?.response?.data?.error || 'Não foi possível buscar o produto. Preencha manualmente.',
        );
      }
    }, 800);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [form.productUrl]);

  const handleSubmit = () => {
    setError('');

    if (!form.productName.trim()) {
      setError('Informe o nome do produto.');
      return;
    }
    if (!form.priceUsd || Number(form.priceUsd) <= 0) {
      setError('Informe o preço em USD corretamente.');
      return;
    }

    mutation.mutate({
      productName: form.productName.trim(),
      productUrl: form.productUrl.trim() || undefined,
      priceUsd: Number(form.priceUsd),
      quantity: Number(form.quantity),
      freightUsd: Number(form.freightUsd),
      regime: form.regime,
      brazilPrice: form.brazilPrice ? Number(form.brazilPrice) : undefined,
      saveResult: true,
    });
  };

  const steps = [
    { n: 1, label: 'Produto' },
    { n: 2, label: 'Frete e Regime' },
    { n: 3, label: 'Comparativo' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold mb-2">
          Calculadora de <span className="gradient-text">Importação</span>
        </h1>
        <p className="text-gray-400">Preencha os dados abaixo para simular o custo total da importação.</p>
      </div>

      {/* Câmbio live */}
      {loadingRate ? (
        <div className="mb-6 text-sm text-gray-500">Carregando câmbio...</div>
      ) : rate ? (
        <div className="mb-6 flex items-center gap-2 text-sm bg-brand-500/10 border border-brand-500/20 rounded-xl px-4 py-3">
          <DollarSign className="w-4 h-4 text-brand-400 shrink-0" />
          <span className="text-gray-300">
            Câmbio atual:{' '}
            <span className="font-semibold text-brand-400">
              1 USD = {formatBRL(rate.ask)}
            </span>
            <span className="text-gray-500 ml-2">
              (mín. {formatBRL(rate.low)} · máx. {formatBRL(rate.high)})
            </span>
          </span>
        </div>
      ) : null}

      {/* Steps */}
      <div className="flex items-center gap-0 mb-8">
        {steps.map((s, idx) => (
          <div key={s.n} className="flex items-center flex-1">
            <button
              onClick={() => s.n < step && setStep(s.n as Step)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                step === s.n
                  ? 'text-brand-400'
                  : s.n < step
                  ? 'text-gray-300 cursor-pointer hover:text-white'
                  : 'text-gray-600 cursor-default'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                  step === s.n
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : s.n < step
                    ? 'border-gray-500 bg-dark-600 text-gray-300'
                    : 'border-gray-700 bg-dark-700 text-gray-600'
                }`}
              >
                {s.n}
              </span>
              <span className="hidden sm:block">{s.label}</span>
            </button>
            {idx < steps.length - 1 && (
              <div className={`flex-1 h-px mx-2 ${step > s.n ? 'bg-gray-600' : 'bg-gray-800'}`} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 1: Produto ───────────────────────────────────────── */}
      {step === 1 && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-5 h-5 text-brand-400" />
            <h2 className="font-semibold text-lg">Dados do Produto</h2>
          </div>

          {/* Campo URL com indicador de status */}
          <div>
            <label className="label flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5" />
              URL do Produto
              <span className="text-gray-600 font-normal text-xs">(cole para preencher automaticamente)</span>
            </label>
            <div className="relative">
              <input
                className="input-field pr-10"
                placeholder="https://www.amazon.com/dp/... ou ebay.com/itm/..."
                value={form.productUrl}
                onChange={(e) => updateField('productUrl', e.target.value)}
              />
              {/* Ícone de status dentro do campo */}
              <span className="absolute right-3 top-1/2 -translate-y-1/2">
                {lookupStatus === 'loading' && (
                  <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />
                )}
                {lookupStatus === 'success' && (
                  <CheckCircle className="w-4 h-4 text-green-400" />
                )}
                {lookupStatus === 'error' && (
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                )}
              </span>
            </div>
            {/* Mensagem de status */}
            {lookupStatus === 'success' && lookupMessage && (
              <p className="text-xs text-green-400 mt-1.5 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> {lookupMessage}
              </p>
            )}
            {lookupStatus === 'error' && lookupMessage && (
              <p className="text-xs text-orange-400 mt-1.5 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> {lookupMessage}
              </p>
            )}
            {lookupStatus === 'loading' && (
              <p className="text-xs text-yellow-400 mt-1.5">Buscando produto...</p>
            )}
          </div>

          <div>
            <label className="label">Nome do Produto *</label>
            <input
              className="input-field"
              placeholder="Ex: iPhone 15 Pro Max 256GB"
              value={form.productName}
              onChange={(e) => updateField('productName', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Preço em USD *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field pl-7"
                  placeholder="0.00"
                  value={form.priceUsd}
                  onChange={(e) => updateField('priceUsd', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">Quantidade</label>
              <input
                type="number"
                min="1"
                max="100"
                className="input-field"
                value={form.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
              />
            </div>
          </div>

          {/* Preview BRL */}
          {form.priceUsd && rate && (
            <div className="bg-dark-700 rounded-xl p-3 text-sm">
              <p className="text-gray-500">Valor estimado em BRL</p>
              <p className="text-xl font-bold text-brand-400">
                {formatBRL(Number(form.priceUsd) * Number(form.quantity) * rate.ask)}
              </p>
            </div>
          )}

          <button
            className="btn-primary w-full flex items-center justify-center gap-2"
            onClick={() => {
              if (!form.productName.trim() || !form.priceUsd) {
                setError('Preencha nome e preço do produto.');
                return;
              }
              setError('');
              setStep(2);
            }}
          >
            Próximo <ChevronRight className="w-4 h-4" />
          </button>
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        </div>
      )}

      {/* ── Step 2: Frete e Regime ────────────────────────────────── */}
      {step === 2 && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Plane className="w-5 h-5 text-brand-400" />
            <h2 className="font-semibold text-lg">Frete e Tributação</h2>
          </div>

          <div>
            <label className="label">Frete Internacional (USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field pl-7"
                value={form.freightUsd}
                onChange={(e) => updateField('freightUsd', e.target.value)}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              Valor cobrado pelo seller / serviço de redirecionamento (Aramex, MyUS, etc.)
            </p>
          </div>

          <div>
            <label className="label">Regime Tributário</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  value: 'standard',
                  label: 'Padrão (Regime Geral)',
                  desc: 'Até USD 50: sem II · Acima: 60% II + 20% ICMS',
                },
                {
                  value: 'remessa_conforme',
                  label: 'Remessa Conforme',
                  desc: 'Empresas cadastradas (Amazon, Shein…): até USD 50 sem II, acima 20% II + 20% ICMS',
                },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    form.regime === opt.value
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="regime"
                    value={opt.value}
                    checked={form.regime === opt.value}
                    onChange={(e) => updateField('regime', e.target.value)}
                    className="mt-0.5 accent-brand-500"
                  />
                  <div>
                    <p className="font-medium text-sm">{opt.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(1)}>
              Voltar
            </button>
            <button
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              onClick={() => { setError(''); setStep(3); }}
            >
              Próximo <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: Comparativo ───────────────────────────────────── */}
      {step === 3 && (
        <div className="card space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Calculator className="w-5 h-5 text-brand-400" />
            <h2 className="font-semibold text-lg">Comparativo (opcional)</h2>
          </div>

          <div className="flex items-start gap-2 bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
            <Info className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
            <p className="text-xs text-gray-400">
              Informe o preço que o produto custa no Brasil para o sistema calcular a economia real
              da importação.
            </p>
          </div>

          <div>
            <label className="label">Preço no Brasil (BRL) — opcional</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">R$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field pl-10"
                placeholder="0,00"
                value={form.brazilPrice}
                onChange={(e) => updateField('brazilPrice', e.target.value)}
              />
            </div>
          </div>

          {/* Resumo */}
          <div className="bg-dark-700 rounded-xl p-4 space-y-2 text-sm">
            <p className="font-semibold text-gray-200 mb-3">Resumo da simulação</p>
            {[
              { l: 'Produto', v: `${form.productName} × ${form.quantity}` },
              { l: 'Preço USD', v: `$${form.priceUsd}` },
              { l: 'Frete USD', v: `$${form.freightUsd}` },
              { l: 'Regime', v: form.regime === 'standard' ? 'Padrão' : 'Remessa Conforme' },
            ].map((row) => (
              <div key={row.l} className="flex justify-between">
                <span className="text-gray-500">{row.l}</span>
                <span className="text-gray-200">{row.v}</span>
              </div>
            ))}
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setStep(2)}>
              Voltar
            </button>
            <button
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              onClick={handleSubmit}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Calculando...
                </>
              ) : (
                <>
                  <Calculator className="w-4 h-4" />
                  Calcular
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
