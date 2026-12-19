import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const {
    isDemoMode,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    demoSignIn,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/portal';

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [accountType, setAccountType] = useState<'Client' | 'Student'>('Client');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail({
          email,
          password,
          displayName,
          phone,
          accountType,
        });
      }
      navigate(redirectTo);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Authentication failed. Check credentials.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await signInWithGoogle(accountType);
      navigate(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-xl border border-[#E2DFD7] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14171C] text-white">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#14171C]">
              {mode === 'signin'
                ? 'Sign in to 4ropex Portal'
                : 'Create Client or Student Account'}
            </h1>
            <p className="text-xs text-[#4F5866]">
              Track project builds, deliverables &amp; orders
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] p-1">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'signin'
                ? 'bg-white text-[#14171C] shadow-xs'
                : 'text-[#4F5866]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-white text-[#14171C] shadow-xs'
                : 'text-[#4F5866]'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#14171C]">
                  I am signing up as a
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('Client')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                      accountType === 'Client'
                        ? 'border-[#14171C] bg-[#14171C] text-white'
                        : 'border-[#E2DFD7] bg-[#F7F6F2] text-[#4F5866]'
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('Student')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold ${
                      accountType === 'Student'
                        ? 'border-[#14171C] bg-[#14171C] text-white'
                        : 'border-[#E2DFD7] bg-[#F7F6F2] text-[#4F5866]'
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    Student
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-[#14171C]"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-phone"
                  className="block text-xs font-semibold text-[#14171C]"
                >
                  WhatsApp / Phone
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#14171C]"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[#14171C]"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#14171C] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {busy
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        {!isDemoMode ? (
          <div className="mt-4">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="w-full rounded-lg border border-[#E2DFD7] bg-white py-2.5 text-sm font-semibold text-[#14171C] hover:bg-[#F7F6F2]"
            >
              Continue with Google
            </button>
          </div>
        ) : (
          <div className="mt-6 border-t border-[#E2DFD7] pt-5">
            <p className="font-mono-data text-[11px] font-semibold text-[#4F5866]">
              DEMO MODE QUICK ACCESS (NO FIREBASE KEYS IN .ENV.LOCAL YET)
            </p>
            <div className="mt-3 grid gap-2">
              <button
                type="button"
                onClick={() => {
                  demoSignIn({
                    role: 'user',
                    accountType: 'Client',
                    displayName: 'Aarav Mehta',
                    email: 'client@example.com',
                    phone: '9876543210',
                  });
                  navigate('/portal');
                }}
                className="flex items-center justify-between rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3.5 py-2 text-xs font-semibold text-[#14171C] hover:border-[#14171C]/40"
              >
                <span className="inline-flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#1D4ED8]" />
                  Demo Business Client
                </span>
                <span className="font-mono-data text-[11px] text-[#4F5866]">
                  /portal
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  demoSignIn({
                    role: 'user',
                    accountType: 'Student',
                    displayName: 'Riya Sharma',
                    email: 'student@college.edu',
                    phone: '9123456789',
                  });
                  navigate('/portal');
                }}
                className="flex items-center justify-between rounded-lg border border-[#E2DFD7] bg-[#F7F6F2] px-3.5 py-2 text-xs font-semibold text-[#14171C] hover:border-[#14171C]/40"
              >
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[#059669]" />
                  Demo Student Account
                </span>
                <span className="font-mono-data text-[11px] text-[#4F5866]">
                  /portal
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  demoSignIn({
                    role: 'admin',
                    accountType: 'Client',
                    displayName: '4ropex Admin',
                    email: '4ropexenterprise@gmail.com',
                    phone: '6262515277',
                  });
                  navigate('/admin');
                }}
                className="flex items-center justify-between rounded-lg border border-[#14171C]/20 bg-[#14171C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Demo Admin Console
                </span>
                <span className="font-mono-data text-[11px] text-white/75">
                  /admin
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
