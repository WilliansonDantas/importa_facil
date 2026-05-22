import { CalculationResult } from '../../types';
import { formatBRL, formatUSD, formatPct } from '../../utils/format';
import {
  Package,
  Plane,
  Receipt,
  TrendingDown,
  TrendingUp,
  BadgeCheck,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface Props {
  result: CalculationResult;
}

const COLORS = ['#0087ff', '#22d3ee', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444'];

export default function CostBreakdown({ result }: Props) {
  const items = [
    { label: 'Produto', value: result.productBrl, icon: Package, color: COLORS[0] },
    { label: 'Frete', value: result.freightBrl, icon: Plane, color: COLORS[1] },
    { label: 'Imposto de Importação (II)', value: result.importTax, icon: Receipt, color: COLORS[2] },
    { label: 'ICMS', value: result.icms, icon: Receipt, color: COLORS[3] },
    { label: 'IOF', value: result.iof, icon: Receipt, color: COLORS[4] },
    { label: 'Taxa de Despacho Postal', value: result.postalFee, icon: Receipt, color: COLORS[5] },
  ].filter((i) => i.value > 0);

  const chartData = items.map((i) => ({
    name: i.label,
    value: i.value,
    color: i.color,
    pct: ((i.value / result.totalCostBrl) * 100).toFixed(1),
  }));

  const hasSavings = result.savings !== undefined;
  const positive = (result.savings ?? 0) > 0;

  return (
    <div className="space-y-6">
      {/* Total */}
      <div className="card border-brand-500/40 bg-gradient-to-br from-brand-900/20 to-dark-800">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-gray-400 mb-1">Custo Total no Brasil</p>
            <p className="text-4xl font-extrabold gradient-text">{formatBRL(result.totalCostBrl)}</p>
            <p className="text-xs text-gray-500 mt-1">
              {result.quantity}× produto · câmbio {formatUSD(1)} = {formatBRL(result.exchangeRate)}
            </p>
          </div>
          <div className="text-right">
            <span className="badge-blue">{result.taxRegimeLabel}</span>
            <p className="text-xs text-gray-500 mt-2">
              Produto: {formatUSD(result.priceUsd * result.quantity)} · Frete: {formatUSD(result.freightUsd)}
            </p>
          </div>
        </div>
      </div>

      {/* Comparativo */}
      {hasSavings && result.brazilPrice && (
        <div className={`card ${positive ? 'border-emerald-500/30' : 'border-red-500/30'}`}>
          <div className="flex items-center gap-3">
            {positive ? (
              <TrendingDown className="w-8 h-8 text-emerald-400 shrink-0" />
            ) : (
              <TrendingUp className="w-8 h-8 text-red-400 shrink-0" />
            )}
            <div>
              <p className="text-sm text-gray-400">
                {positive ? 'Você economiza em relação ao mercado BR' : 'Mais caro que o mercado BR'}
              </p>
              <p className={`text-2xl font-bold ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
                {positive ? '-' : '+'}{formatBRL(Math.abs(result.savings!))}
                <span className="text-base font-normal ml-2">
                  ({positive ? '-' : '+'}{formatPct(Math.abs(result.savingsPct!))})
                </span>
              </p>
              <p className="text-xs text-gray-500">
                Preço BR informado: {formatBRL(result.brazilPrice)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Detalhamento por item */}
      <div className="card">
        <h3 className="font-semibold text-gray-200 mb-4 flex items-center gap-2">
          <BadgeCheck className="w-5 h-5 text-brand-400" />
          Detalhamento dos Custos
        </h3>
        <div className="space-y-3">
          {items.map((item) => {
            const pct = (item.value / result.totalCostBrl) * 100;
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3">
                <div
                  className="w-1 h-8 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <Icon className="w-4 h-4 text-gray-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-gray-300 truncate">{item.label}</span>
                    <span className="text-sm font-semibold text-gray-100 ml-2 shrink-0">
                      {formatBRL(item.value)}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">{pct.toFixed(1)}% do total</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gráfico */}
      <div className="card">
        <h3 className="font-semibold text-gray-200 mb-4">Composição do Custo Total</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" barSize={18}>
            <XAxis type="number" tickFormatter={(v) => `R$${v.toFixed(0)}`} tick={{ fill: '#6b7280', fontSize: 11 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} width={160} />
            <Tooltip
              formatter={(value: number) => [formatBRL(value), 'Valor']}
              contentStyle={{ backgroundColor: '#111d35', border: '1px solid #1e2d52', borderRadius: 8 }}
              labelStyle={{ color: '#e5e7eb' }}
            />
            <Bar dataKey="value" radius={4}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
