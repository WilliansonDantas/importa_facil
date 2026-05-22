import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Package, CheckCircle2 } from 'lucide-react';
import { register } from '../api/auth';
import { useAuthStore } from '../store/auth.store';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const benefits = [
    'Histórico completo de simulações',
    'Alertas de variação cambial',
    'Comparativos salvos',
    'Dashboard personalizado',
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('A senha deve ter ao menos 8 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const { user, token } = await register(name, email, password);
      setAuth(user, token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao cadastrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid lg:grid-cols-2 gap-12 items-center">
        {/* Benefícios */}
        <div className="hidden lg:block">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center mb-6 shadow-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold mb-4">
            Importe com <span className="gradient-text">inteligência</span>
          </h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Crie sua conta gratuita e tenha acesso a todos os recursos do ImportaFácil para tomar
            as melhores decisões de compra.
          </p>
          <ul className="space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span className="text-gray-300 text-sm">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Formulário */}
        <div>
          <div className="text-center lg:text-left mb-6">
            <h1 className="text-2xl font-bold">Criar Conta Gratuita</h1>
            <p className="text-gray-400 text-sm mt-1">Pronto em menos de 1 minuto</p>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-5">
            <div>
              <label className="label">Nome Completo</label>
              <input
                type="text"
                required
                autoComplete="name"
                className="input-field"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="label">E-mail</label>
              <input
                type="email"
                required
                autoComplete="email"
                className="input-field"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Senha</label>
              <input
                type="password"
                required
                autoComplete="new-password"
                minLength={8}
                className="input-field"
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {password.length > 0 && password.length < 8 && (
                <p className="text-xs text-red-400 mt-1">
                  {8 - password.length} caractere(s) faltando
                </p>
              )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              {loading ? 'Criando conta...' : 'Criar Conta Grátis'}
            </button>

            <p className="text-center text-sm text-gray-500">
              Já tem conta?{' '}
              <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
                Entrar
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
