import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';

const DEMO_TENANT =
  (import.meta.env.VITE_DEMO_TENANT_SLUG as string | undefined)?.trim().toLowerCase() || 'bistro-demo';
const DEMO_EMAIL =
  (import.meta.env.VITE_DEMO_EMAIL as string | undefined)?.trim() || 'demo@bistro-demo.app';
const DEMO_PASSWORD =
  (import.meta.env.VITE_DEMO_PASSWORD as string | undefined)?.trim() || 'demo1234';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const savedSlug = useAuthStore((s) => s.tenantSlug);
  const tenantFromUrl = searchParams.get('tenant')?.trim().toLowerCase() ?? '';
  const [tenantSlug, setTenantSlug] = useState(tenantFromUrl || savedSlug);

  useEffect(() => {
    if (tenantFromUrl) setTenantSlug(tenantFromUrl);
  }, [tenantFromUrl]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password, tenantSlug.trim().toLowerCase());
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    setError('');
    setTenantSlug(DEMO_TENANT);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD, DEMO_TENANT);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La demo no está disponible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-surface rounded-2xl border border-primary/10 p-8 shadow-sm space-y-5"
      >
        <div className="text-center">
          <span className="text-3xl">⚙️</span>
          <h1 className="text-xl font-bold mt-2">Panel Admin</h1>
          <p className="text-sm text-primary/50">Ingresá con el identificador de tu restaurante</p>
        </div>
        <div>
          <label className="text-sm text-primary/50">Identificador del restaurante</label>
          <input
            value={tenantSlug}
            onChange={(e) => setTenantSlug(e.target.value.toLowerCase())}
            className="w-full mt-1 px-4 py-2.5 rounded-xl border border-primary/10 text-sm font-mono"
            placeholder="mi-restaurante"
            required
          />
          <p className="text-xs text-primary/40 mt-1">El slug que elegiste al registrarte</p>
        </div>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-primary/10 text-sm"
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-primary/10 text-sm"
          placeholder="Contraseña"
          required
        />
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-primary text-white font-semibold rounded-xl disabled:opacity-50"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
        <button
          type="button"
          onClick={() => void handleDemo()}
          disabled={loading}
          className="w-full py-3 border border-primary/20 text-primary font-semibold rounded-xl hover:bg-primary/5 transition disabled:opacity-50"
        >
          Probar demo
        </button>
        <p className="text-center text-xs text-primary/40 -mt-2">
          Entrá a un restaurante de ejemplo, sin crear cuenta.
        </p>
        <p className="text-center text-sm text-primary/50">
          ¿Nuevo restaurante?{' '}
          <Link to="/onboarding" className="text-primary underline underline-offset-2">
            Crear cuenta
          </Link>
        </p>
        <p className="text-center text-sm text-primary/50">
          ¿Operador SaaS?{' '}
          <Link to="/platform/login" className="text-primary underline underline-offset-2">
            Super-admin
          </Link>
        </p>
      </form>
    </div>
  );
}
