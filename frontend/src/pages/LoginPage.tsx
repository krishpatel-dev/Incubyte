import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, Music, Trophy, Theater } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#F5F5F7] lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-[#141418] via-[#2B1228] to-[#581434] p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5 text-xl font-extrabold">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F84464]">
            <Ticket className="h-5 w-5" />
          </span>
          StagePass
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Your front-row pass to concerts, theatre, sports &amp; summits.
          </h1>
          <div className="grid grid-cols-3 gap-3 text-xs text-zinc-300">
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <Music className="mb-2 h-5 w-5 text-[#FF7B93]" />
              Live Concerts
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <Trophy className="mb-2 h-5 w-5 text-[#FF7B93]" />
              Stadium Sports
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
              <Theater className="mb-2 h-5 w-5 text-[#FF7B93]" />
              Plays &amp; Comedy
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-400">Instant e-tickets · Atomic seat reservations</p>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-zinc-900">Sign in to StagePass</h2>
            <p className="mt-1 text-sm text-zinc-500">Enter your credentials to book tickets</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-zinc-700">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-zinc-900 focus:border-[#F84464] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-zinc-700">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-zinc-900 focus:border-[#F84464] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#F84464] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#e13454] disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            New to StagePass?{' '}
            <Link to="/register" className="font-semibold text-[#F84464] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
