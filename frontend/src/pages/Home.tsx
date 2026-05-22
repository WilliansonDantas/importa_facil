import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Calculator,
  TrendingDown,
  ShieldCheck,
  Clock,
  ArrowRight,
  DollarSign,
  Package,
  BarChart3,
} from 'lucide-react';
import { getExchangeRate } from '../api/calculation';
import { formatBRL, formatUSD } from '../utils/format';

const features = [
  {
    icon: Calculator,
    title: 'Cálculo Preciso',
    desc: 'II, ICMS, IOF e frete calculados automaticamente conforme as regras da Receita Federal.',
    color: 'text-brand-400',
    bg: 'bg-brand-500/10',
  },
  {
    icon: TrendingDown,
    title: 'Câmbio em Tempo Real',
    desc: 'Conversão USD → BRL usando a cotação atual via AwesomeAPI. Atualizado a cada 30 min.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
  {
    icon: ShieldCheck,
    title: 'Comparativo de Mercado',
    desc: 'Veja se vale realmente a pena importar comparando com os preços do mercado brasileiro.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Clock,
    title: 'Histórico de Simulações',
    desc: 'Salve e acompanhe todas as suas simulações para tomar decisões ainda mais informadas.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
];

const stats = [
  { label: 'Produtos calculados', value: '10.000+' },
  { label: 'Economia média identificada', value: '23%' },
  { label: 'Usuários cadastrados', value: '1.200+' },
];

// Exemplo de resultado para demonstração na landing
const demoResult = {
  produto: 'iPhone 15 Pro Max 256GB',
  priceUsd: 1199,
  totalBrl: 8743.2,
  ii: 1725.4,
  icms: 1748.64,
  iof: 33.2,
  frete: 25,
};

export default function Home() {
  const { data: rate } = useQuery({
    queryKey: ['exchange-rate'],
    queryFn: getExchangeRate,
    staleTime: 30 * 60 * 1000,
  });

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid lg:grid-cols-2 gap-16 items-center">
          {/* Texto */}
          <div>
            <div className="inline-flex items-center gap-2 badge-blue mb-6">
              <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
              Câmbio ao vivo · USD/BRL{' '}
              {rate ? formatBRL(rate.bid) : '...'}
            </div>

            <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Calcule o{' '}
              <span className="gradient-text">custo real</span>
              <br />
              da sua importação
            </h1>

            <p className="text-xl text-gray-400 mb-10 leading-relaxed">
              Impostos, câmbio e frete calculados em segundos. Saiba exatamente quanto vai custar
              antes de comprar nos EUA.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/calculate" className="btn-primary flex items-center justify-center gap-2 text-base py-3.5">
                <Calculator className="w-5 h-5" />
                Calcular Agora — Grátis
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/register" className="btn-secondary flex items-center justify-center gap-2 text-base py-3.5">
                Criar Conta
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 mt-14">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Card demo */}
          <div className="hidden lg:block">
            <div className="card border-gray-700 shadow-2xl shadow-brand-500/10 relative">
              <div className="absolute -top-3 -right-3 badge-blue">Exemplo ao vivo</div>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-dark-700 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-brand-400" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-100">{demoResult.produto}</p>
                  <p className="text-xs text-gray-500">Amazon.com · {formatUSD(demoResult.priceUsd)}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {[
                  { label: 'Produto', v: demoResult.priceUsd * (rate?.ask || 5.2), color: 'text-brand-400' },
                  { label: 'Frete (estimado)', v: demoResult.frete * (rate?.ask || 5.2), color: 'text-cyan-400' },
                  { label: 'Imp. Importação (60%)', v: demoResult.ii, color: 'text-amber-400' },
                  { label: 'ICMS (20%)', v: demoResult.icms, color: 'text-emerald-400' },
                  { label: 'IOF (0,38%)', v: demoResult.iof, color: 'text-purple-400' },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">{row.label}</span>
                    <span className={`font-semibold ${row.color}`}>{formatBRL(row.v)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-700">
                <div className="flex justify-between items-baseline">
                  <span className="text-gray-300 font-medium">Total no Brasil</span>
                  <span className="text-2xl font-extrabold gradient-text">
                    {formatBRL(demoResult.totalBrl + (demoResult.priceUsd * (rate?.ask || 5.2) - 6234.8))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Como funciona ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Como funciona</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Em 3 passos simples você descobre o custo real de importar qualquer produto dos EUA
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              icon: DollarSign,
              title: 'Informe o produto',
              desc: 'Digite o nome, preço em dólares e frete estimado do produto que deseja importar.',
            },
            {
              step: '02',
              icon: Calculator,
              title: 'Calculamos tudo',
              desc: 'Aplicamos câmbio em tempo real, II, ICMS, IOF e taxas aduaneiras automaticamente.',
            },
            {
              step: '03',
              icon: BarChart3,
              title: 'Decida com confiança',
              desc: 'Veja o custo detalhado e compare com o mercado brasileiro para tomar a melhor decisão.',
            },
          ].map((step) => (
            <div key={step.step} className="card text-center">
              <div className="text-5xl font-black text-gray-800 mb-4">{step.step}</div>
              <div className="w-12 h-12 bg-brand-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <step.icon className="w-6 h-6 text-brand-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section className="border-t border-gray-800 bg-dark-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Tudo que você precisa</h2>
            <p className="text-gray-400">Para tomar a decisão certa na hora de importar</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card hover:border-gray-700 transition-colors">
                <div className={`w-11 h-11 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h2 className="text-4xl font-extrabold mb-4">
          Pronto para calcular sua importação?
        </h2>
        <p className="text-gray-400 mb-8 text-lg">
          Gratuito, sem cadastro obrigatório. Comece agora mesmo.
        </p>
        <Link to="/calculate" className="btn-primary inline-flex items-center gap-2 text-lg py-4 px-10">
          <Calculator className="w-5 h-5" />
          Calcular Importação
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>
    </div>
  );
}
