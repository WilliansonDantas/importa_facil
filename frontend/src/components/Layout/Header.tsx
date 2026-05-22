import { Link, useNavigate } from 'react-router-dom';
import { Package, LayoutDashboard, LogIn, LogOut, UserPlus, Calculator } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-dark-800/80 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center shadow-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text">ImportaFácil</span>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link to="/calculate" className="btn-ghost flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Calcular
            </Link>
            {isAuthenticated && (
              <Link to="/dashboard" className="btn-ghost flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <span className="hidden sm:block text-sm text-gray-400">
                  Olá, <span className="text-gray-200 font-medium">{user?.name.split(' ')[0]}</span>
                </span>
                <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 text-sm">
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost flex items-center gap-2 text-sm">
                  <LogIn className="w-4 h-4" />
                  Entrar
                </Link>
                <Link to="/register" className="btn-primary flex items-center gap-2 text-sm">
                  <UserPlus className="w-4 h-4" />
                  Cadastrar
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
