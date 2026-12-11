import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';

import { BrandMark } from '../../../components/ui/BrandMark';
import { useAuth } from '../hooks/useAuth';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState(null);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const validateAndSubmit = async (e) => {
    e.preventDefault();
    setAuthError(null);

    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Format email tidak valid.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Kata sandi wajib diisi.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);

    try {
      await login({ email: trimmedEmail, password });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setAuthError(
        error?.message || 'Email atau kata sandi tidak sesuai.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-[400px]">
        {/* Minimalist Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-3.5">
            <BrandMark size="lg" />
          </div>

          <h1 className="text-[24px] font-semibold text-zinc-900 tracking-tight">
            Selamat Datang Kembali
          </h1>

          <p className="text-[14px] text-zinc-500 mt-1">
            Masuk untuk mengelola operasional Summit Gym.
          </p>
        </div>

        {/* Clean Login Card */}
        <div className="bg-white rounded-2xl border border-zinc-200/90 shadow-xs p-7">
          {authError && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-rose-700 text-[13px]"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={validateAndSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[13px] font-medium text-slate-700 mb-1.5"
              >
                Email
              </label>

              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        email: undefined,
                      }));
                    }
                  }}
                  placeholder="Masukkan email"
                  className={`w-full pl-10 pr-3.5 py-2.5 text-[14px] rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${fieldErrors.email
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-zinc-200 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
                    }`}
                />
              </div>

              {fieldErrors.email && (
                <p className="mt-1.5 text-[12px] text-rose-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[13px] font-medium text-slate-700 mb-1.5"
              >
                Kata Sandi
              </label>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="Masukkan kata sandi"
                  className={`w-full pl-10 pr-10 py-2.5 text-[14px] rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${fieldErrors.password
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-zinc-200 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10'
                    }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {fieldErrors.password && (
                <p className="mt-1.5 text-[12px] text-rose-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#18181B] hover:bg-zinc-800 disabled:opacity-60 text-white font-medium text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-[12px] text-slate-400 mt-6">
          Summit Gym · Portal Internal Administrator
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
