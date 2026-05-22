import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  History,
  Bell,
  TrendingUp,
  Calculator,
  Trash2,
  Plus,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/auth.store';
import {
  getHistory,
  getExchangeHistory as getExchangeRateHistory,
  getAlerts,
  createAlert,
  deleteAlert,
  deleteCalculation,
  getExchangeRate,
} from '../api/calculation';
import { formatBRL, formatUSD, formatDate, formatExchangeRate } from '../utils/format';
import Loader from '../components/UI/Loader';
import StatCard from '../components/UI/StatCard';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

type Tab = 'overview' | 'history' | 'alerts';

export default function Dashboard() {
  const { isAuthenticated, user } = useAuthStore();
  const [tab, setTab] = useState<Tab>('overview');
  const [alertRate, setAlertRate] = useState('');
  const [alertDir, setAlertDir] = useState<'above' | 'below'>('below');
  const queryClient = useQueryClient();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const { data: history, isLoading: loadingHistory } = useQuery({
    queryKey: ['history', 1],
    queryFn: () => getHistory(1, 20),
  });

  const { data: exchangeHistory, isLoading: loadingChart } = useQuery({
    queryKey: ['exchange-history'],
    queryFn: () => getExchangeRateHistory(30),
  });

  const { data: rate } = useQuery({
    queryKey: ['exchange-rate'],
    queryFn: getExchangeRate,
    staleTime: 30 * 60 * 1000,
  });

  const { data: alerts, isLoading: loadingAlerts } = useQuery({
    queryKey: ['alerts'],
    queryFn: getAlerts,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCalculation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['history'] }),
  });

  const deleteAlertMutation = useMutation({
    mutationFn: deleteAlert,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  });

  const createAlertMutation = useMutation({
    mutationFn: () => createAlert(Number(alertRate), alertDir),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      setAlertRate('');
    },
  });

  const chartData =
    exchangeHistory?.map((item: { bid: string; timestamp: string }) => ({
      date: new Date(item.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      bid: Number(item.bid),
    })) ?? [];

  const totalCalcs = history?.pagination?.total ?? 0;
  const avgSavings =
    (history?.data?.reduce((acc, h) => acc + (Number(h.savingsPct) || 0), 0) ?? 0) / (history?.data?.length || 1);

  const tabs: Array<{ key: Tab; label: string; icon: React.ElementType }> = [
    { key: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { key: 'history', label: 'Histórico', icon: History },
    { key: 'alerts', label: 'Alertas', icon: Bell },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold">
          Olá, <span className="gradient-text">{user?.name.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-gray-400 text-sm mt-1">Seu painel de importações</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-800 mb-8">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-brand-500 text-brand-400'
                : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Visão Geral ──────────────────────────────────────────── */}
      {tab === 'overview' && (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Simulações realizadas"
              value={String(totalCalcs)}
              color="blue"
            />
            <StatCard
              label="Câmbio atual (ask)"
              value={rate ? formatBRL(rate.ask) : '—'}
              sub="1 USD"
              color="blue"
            />
            <StatCard
              label="Economia média identificada"
              value={isNaN(avgSavings) ? '—' : `${avgSavings.toFixed(1)}%`}
              color="green"
            />
            <StatCard
              label="Alertas ativos"
              value={String(alerts?.length ?? 0)}
              color="gray"
            />
          </div>

          {/* Gráfico câmbio */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-400" />
                Histórico USD/BRL — últimos 30 dias
              </h2>
            </div>
            {loadingChart ? (
              <Loader text="Carregando gráfico..." />
            ) : chartData.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">
                Dados de câmbio serão acumulados conforme o sistema opera.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d52" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
                  <YAxis
                    domain={['auto', 'auto']}
                    tickFormatter={(v) => `R$${v.toFixed(2)}`}
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(v: number) => [formatBRL(v), 'USD/BRL']}
                    contentStyle={{ backgroundColor: '#111d35', border: '1px solid #1e2d52', borderRadius: 8 }}
                    labelStyle={{ color: '#e5e7eb' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="bid"
                    stroke="#0087ff"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Atalhos */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Link to="/calculate" className="card hover:border-brand-500/40 transition-colors flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-500/10 rounded-xl flex items-center justify-center shrink-0">
                <Calculator className="w-6 h-6 text-brand-400" />
              </div>
              <div>
                <p className="font-semibold">Nova Simulação</p>
                <p className="text-xs text-gray-500">Calcular custo de importação</p>
              </div>
            </Link>
            <button
              onClick={() => setTab('alerts')}
              className="card hover:border-cyan-500/40 transition-colors flex items-center gap-4 text-left"
            >
              <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center shrink-0">
                <Bell className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <p className="font-semibold">Criar Alerta de Câmbio</p>
                <p className="text-xs text-gray-500">Receba aviso quando o câmbio mudar</p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ── Histórico ────────────────────────────────────────────── */}
      {tab === 'history' && (
        <div className="space-y-4">
          {loadingHistory ? (
            <Loader />
          ) : !history?.data?.length ? (
            <div className="text-center py-20">
              <History className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">Nenhuma simulação encontrada ainda.</p>
              <Link to="/calculate" className="btn-primary inline-flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                Fazer primeira simulação
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500">{history.pagination.total} simulação(ões) encontrada(s)</p>
              {history.data.map((item) => (
                <div key={item.id} className="card hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.productName}</p>
                      <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">
                        <span>{formatDate(item.createdAt)}</span>
                        <span>·</span>
                        <span>{item.quantity}× · {formatUSD(Number(item.priceUsd))}</span>
                        <span>·</span>
                        <span>Câmbio: {formatExchangeRate(item.exchangeRate)}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-brand-400">{formatBRL(Number(item.totalCostBrl))}</p>
                      {item.savingsPct && Number(item.savingsPct) !== 0 && (
                        <p className={`text-xs ${Number(item.savingsPct) > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {Number(item.savingsPct) > 0 ? '▼' : '▲'}{' '}
                          {Math.abs(Number(item.savingsPct)).toFixed(1)}% vs BR
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteMutation.mutate(item.id)}
                      disabled={deleteMutation.isPending}
                      className="p-2 text-gray-600 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* ── Alertas ──────────────────────────────────────────────── */}
      {tab === 'alerts' && (
        <div className="space-y-6">
          {/* Criar alerta */}
          <div className="card">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-brand-400" />
              Novo Alerta de Câmbio
            </h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="label text-xs">Taxa alvo (R$ por USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  className="input-field"
                  placeholder="Ex: 5.50"
                  value={alertRate}
                  onChange={(e) => setAlertRate(e.target.value)}
                />
              </div>
              <div>
                <label className="label text-xs">Direção</label>
                <select
                  className="input-field"
                  value={alertDir}
                  onChange={(e) => setAlertDir(e.target.value as 'above' | 'below')}
                >
                  <option value="below">Abaixo da taxa</option>
                  <option value="above">Acima da taxa</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  className="btn-primary w-full sm:w-auto"
                  onClick={() => createAlertMutation.mutate()}
                  disabled={!alertRate || createAlertMutation.isPending}
                >
                  {createAlertMutation.isPending ? '...' : 'Criar'}
                </button>
              </div>
            </div>
            {rate && (
              <p className="text-xs text-gray-500 mt-2">
                Câmbio atual: {formatBRL(rate.ask)} por USD
              </p>
            )}
          </div>

          {/* Lista de alertas */}
          {loadingAlerts ? (
            <Loader />
          ) : !alerts?.length ? (
            <div className="text-center py-16">
              <Bell className="w-12 h-12 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400">Nenhum alerta configurado ainda.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="card flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Bell className={`w-5 h-5 ${alert.triggeredAt ? 'text-emerald-400' : 'text-brand-400'}`} />
                    <div>
                      <p className="text-sm font-medium">
                        Avisar quando USD/BRL{' '}
                        <span className="text-brand-400">
                          {alert.direction === 'above' ? 'subir acima de' : 'cair abaixo de'}{' '}
                          {formatBRL(Number(alert.targetRate))}
                        </span>
                      </p>
                      <p className="text-xs text-gray-500">
                        Criado em {formatDate(alert.createdAt)}
                        {alert.triggeredAt && ` · Disparado em ${formatDate(alert.triggeredAt)}`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteAlertMutation.mutate(alert.id)}
                    className="p-2 text-gray-600 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
