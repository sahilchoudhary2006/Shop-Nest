import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import GoogleLoginButton from '../components/GoogleLoginButton';
import { Spinner } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Login() {
  const { isAuthenticated, isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={from || (isAdmin ? '/admin' : '/')} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await login({ email: email.trim(), password });
      const target = from || (signedInUser.role === 'admin' ? '/admin' : '/');
      navigate(target, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white shadow-xs md:grid-cols-12">
          {/* Editorial Left Panel */}
          <div className="hidden flex-col justify-between bg-[#F2EFE9] p-9 md:col-span-5 md:flex">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8C8982]">
                Welcome Back
              </p>
              <h2 className="font-editorial mt-3 text-3xl font-semibold leading-snug text-[#141413]">
                Your curated Nest awaits.
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#5C5A55]">
                Sign in to track your orders, save delivery details at checkout, and manage your ShopNest account.
              </p>
            </div>
            <div className="border-t border-[#E7E4DD] pt-5 text-xs text-[#5C5A55]">
              Secured with JWT session authentication.
            </div>
          </div>

          {/* Form Panel */}
          <div className="p-7 sm:p-10 md:col-span-7">
            <div className="mb-4">
              <BackButton
                label="Go Back"
                fallback="/"
                avoidPreviousPaths={['/register']}
              />
            </div>

            <h1 className="font-editorial text-2xl font-semibold text-[#141413] sm:text-3xl">
              Sign In
            </h1>
            <p className="mt-1.5 text-sm text-[#5C5A55]">
              Enter your account credentials to continue.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-4 py-3 text-xs font-medium text-[#C43C35]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#141413]">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#141413]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] pl-10 pr-11 text-sm text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#8C8982] hover:text-[#141413]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-6 text-sm font-semibold text-white hover:bg-[#2A2926] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" className="text-white" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E7E4DD]" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8C8982]">
                OR
              </span>
              <div className="h-px flex-1 bg-[#E7E4DD]" />
            </div>

            <GoogleLoginButton
              disabled={submitting}
              onError={setError}
              onSuccess={(signedInUser) => {
                const target = from || (signedInUser?.role === 'admin' ? '/admin' : '/');
                navigate(target, { replace: true });
              }}
            />

            <p className="mt-6 text-center text-xs text-[#5C5A55]">
              New to ShopNest?{' '}
              <Link
                to="/register"
                state={location.state}
                className="font-semibold text-[#141413] underline-offset-4 hover:text-[#B8863B] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
