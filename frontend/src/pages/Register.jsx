import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import GoogleLoginButton from '../components/GoogleLoginButton';
import { Spinner } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Register() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create account. Please try again.'));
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
                Join ShopNest
              </p>
              <h2 className="font-editorial mt-3 text-3xl font-semibold leading-snug text-[#141413]">
                Thoughtful shopping starts here.
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#5C5A55]">
                Create an account for seamless Razorpay checkout, instant email confirmations, and complete order tracking.
              </p>
            </div>
            <div className="border-t border-[#E7E4DD] pt-5 text-xs text-[#5C5A55]">
              Your credentials are encrypted and never stored in plain text.
            </div>
          </div>

          {/* Form Panel */}
          <div className="p-7 sm:p-10 md:col-span-7">
            <div className="mb-4">
              <BackButton
                label="Back to Login"
                fallback="/login"
                fallbackState={location.state}
              />
            </div>

            <h1 className="font-editorial text-2xl font-semibold text-[#141413] sm:text-3xl">
              Create Account
            </h1>
            <p className="mt-1.5 text-sm text-[#5C5A55]">
              Fill in your details to get started.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-4 py-3 text-xs font-medium text-[#C43C35]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#141413]">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#141413]">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
                  <input
                    id="reg-email"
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
                <label htmlFor="reg-password" className="block text-xs font-semibold text-[#141413]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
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

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#141413]">
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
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
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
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
              onSuccess={() => {
                navigate(from, { replace: true });
              }}
            />

            <p className="mt-6 text-center text-xs text-[#5C5A55]">
              Already have an account?{' '}
              <Link
                to="/login"
                state={location.state}
                className="font-semibold text-[#141413] underline-offset-4 hover:text-[#B8863B] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
