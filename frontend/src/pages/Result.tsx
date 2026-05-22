import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calculator, Download } from 'lucide-react';
import { useCalculationStore } from '../store/calculation.store';
import CostBreakdown from '../components/Calculator/CostBreakdown';

export default function Result() {
  const navigate = useNavigate();
  const result = useCalculationStore((s) => s.lastResult);

  if (!result) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-gray-400 mb-6">Nenhum resultado encontrado. Faça uma simulação primeiro.</p>
        <Link to="/calculate" className="btn-primary inline-flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          Calcular agora
        </Link>
      </div>
    );
  }

  const handlePrint = () => window.print();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <button
            onClick={() => navigate('/calculate')}
            className="btn-ghost flex items-center gap-2 text-sm mb-3 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Nova simulação
          </button>
          <h1 className="text-2xl font-extrabold">
            Resultado da <span className="gradient-text">Importação</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">{result.productName}</p>
        </div>
        <button onClick={handlePrint} className="btn-secondary flex items-center gap-2 text-sm">
          <Download className="w-4 h-4" />
          Salvar / Imprimir
        </button>
      </div>

      <CostBreakdown result={result} />
    </div>
  );
}
