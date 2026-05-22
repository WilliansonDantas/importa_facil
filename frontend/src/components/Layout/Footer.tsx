import { Package } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-gray-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold gradient-text">ImportaFácil</span>
          </div>

          <nav className="flex items-center gap-6 text-sm text-gray-500">
            <Link to="/" className="hover:text-gray-300 transition-colors">Início</Link>
            <Link to="/calculate" className="hover:text-gray-300 transition-colors">Calculadora</Link>
            <Link to="/register" className="hover:text-gray-300 transition-colors">Cadastrar</Link>
          </nav>

          <p className="text-xs text-gray-600">
            © 2026 ImportaFácil — UNIFACISA · Willianson Dantas
          </p>
        </div>
      </div>
    </footer>
  );
}
