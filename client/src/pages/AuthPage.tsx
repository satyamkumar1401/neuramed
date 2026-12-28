import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, CheckCircle2, KeyRound, Mail, ShieldAlert, User } from 'lucide-react';
import { Badge, Button, Card, NeuramedLogo } from '../components/ui/Primitives';
import { useNeuramed } from '../context/NeuramedContext';

type AuthView = 'login' | 'signup' | 'forgot' | 'reset' | 'verify';

export default function AuthPage() {
  const [params] = useSearchParams();
  const initialMode = params.get('mode') === 'signup' ? 'signup' : 'login';
  const [view, setView] = useState<AuthView>(initialMode);
  const [role, setRole] = useState<'donor' | 'ngo'>('donor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [ngoName, setNgoName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [address] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pharmacistLicense, setPharmacistLicense] = useState('');
  const [docName, setDocName] = useState('ngo-registration-cert.pdf');
  const [error, setError] = useState('');

  const { login, loginAsDemoRole, signup, verifyEmail, notify } = useNeuramed();
  const navigate = useNavigate();

  const redirectByRole = (r: string) => {
    if (r === 'admin') navigate('/admin');
    else if (r === 'ngo') navigate('/ngo');
    else navigate('/dashboard');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error || 'Login failed');
      return;
    }
    if (res.user) redirectByRole(res.user.role);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName || !email || !phone || !location) {
      setError('Please fill in all required fields.');
      return;
    }
    if (role === 'ngo' && (!ngoName || !regNumber || !city)) {
      setError('Please provide your NGO registration and location details.');
      return;
    }
    signup({
      full_name: fullName,
      email,
      role,
      phone,
      location,
      ngoDetails:
        role === 'ngo'
          ? {
              ngoName,
              registrationNumber: regNumber,
              address: address || location,
              city,
              state: stateName || 'India',
              pharmacistLicenseNo: pharmacistLicense || 'PENDING-VERIFY',
              documentName: docName,
            }
          : undefined,
    });
    setView('verify');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07131f] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/">
            <NeuramedLogo showTagline />
          </Link>
          <Badge variant="info">Demo Mode Active</Badge>
        </div>

        <Card className="p-6 sm:p-8 shadow-xl">
          {view === 'login' && (
            <>
              <h1 className="font-display text-2xl font-bold text-[#102A43] dark:text-white">
                Welcome back to Neuramed
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Sign in to manage your medications, expiry alerts, or NGO donations.
              </p>

              {error && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav.sharma@neuramed.demo"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setView('forgot')}
                      className="text-xs font-medium text-teal-600 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <Button type="submit" className="w-full">
                  Sign In
                </Button>
              </form>

              <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  1-Click Demo Role Access (Prototype Evaluation)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const u = loginAsDemoRole('donor');
                      redirectByRole(u.role);
                    }}
                  >
                    <User className="h-3.5 w-3.5 text-teal-600" /> Individual / Donor
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const u = loginAsDemoRole('ngo');
                      redirectByRole(u.role);
                    }}
                  >
                    <Building2 className="h-3.5 w-3.5 text-emerald-600" /> Verified NGO
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const u = loginAsDemoRole('pending_ngo');
                      redirectByRole(u.role);
                    }}
                  >
                    <Building2 className="h-3.5 w-3.5 text-orange-500" /> Pending NGO
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const u = loginAsDemoRole('admin');
                      redirectByRole(u.role);
                    }}
                  >
                    <KeyRound className="h-3.5 w-3.5 text-blue-600" /> Administrator
                  </Button>
                </div>
              </div>

              <p className="mt-5 text-center text-sm text-slate-500">
                New to Neuramed?{' '}
                <button
                  onClick={() => setView('signup')}
                  className="font-semibold text-teal-600 hover:underline"
                >
                  Create an account
                </button>
              </p>
            </>
          )}

          {view === 'signup' && (
            <>
              <h1 className="font-display text-2xl font-bold text-[#102A43] dark:text-white">
                Create your Neuramed account
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Choose your role to get started. NGO accounts require admin verification.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('donor')}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-medium transition-all ${
                    role === 'donor'
                      ? 'border-teal-600 bg-teal-50/70 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <User className="h-5 w-5 text-teal-600" />
                  <div>
                    <div className="font-semibold">Individual / Donor</div>
                    <div className="text-[11px] text-slate-500">Manage &amp; donate medicines</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('ngo')}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-medium transition-all ${
                    role === 'ngo'
                      ? 'border-teal-600 bg-teal-50/70 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Building2 className="h-5 w-5 text-teal-600" />
                  <div>
                    <div className="font-semibold">NGO Partner</div>
                    <div className="text-[11px] text-slate-500">Requires admin verification</div>
                  </div>
                </button>
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSignup} className="mt-5 space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Full Name *"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Phone Number *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    placeholder="City / Location *"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <input
                  type="password"
                  required
                  placeholder="Create Password *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
                />

                {role === 'ngo' && (
                  <div className="space-y-3 rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/40 dark:bg-teal-950/20 p-4">
                    <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                      NGO Verification Details
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        placeholder="Organisation Name *"
                        value={ngoName}
                        onChange={(e) => setNgoName(e.target.value)}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                      />
                      <input
                        required
                        placeholder="NGO Registration No. *"
                        value={regNumber}
                        onChange={(e) => setRegNumber(e.target.value)}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        required
                        placeholder="City *"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="State"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                      />
                    </div>
                    <input
                      placeholder="Registered Pharmacist License No."
                      value={pharmacistLicense}
                      onChange={(e) => setPharmacistLicense(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                    <input
                      placeholder="Verification Document Filename (Demo)"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <Button type="submit" className="w-full">
                  Create Account
                </Button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-500">
                Already have an account?{' '}
                <button
                  onClick={() => setView('login')}
                  className="font-semibold text-teal-600 hover:underline"
                >
                  Sign in
                </button>
              </p>
            </>
          )}

          {view === 'forgot' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#102A43] dark:text-white">
                Forgot Password
              </h2>
              <p className="text-sm text-slate-500">
                Enter your email to receive a password reset link (Demo Mode).
              </p>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  onClick={() => {
                    notify({
                      type: 'info',
                      title: 'Reset Link Generated (Demo)',
                      message: 'Proceeding to password reset form.',
                    });
                    setView('reset');
                  }}
                >
                  Send Reset Link
                </Button>
                <Button variant="outline" onClick={() => setView('login')}>
                  Back
                </Button>
              </div>
            </div>
          )}

          {view === 'reset' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#102A43] dark:text-white">
                Reset Password
              </h2>
              <input
                type="password"
                placeholder="New Password"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm"
              />
              <Button
                className="w-full"
                onClick={() => {
                  notify({ type: 'success', title: 'Password Updated (Demo)' });
                  setView('login');
                }}
              >
                Update Password
              </Button>
            </div>
          )}

          {view === 'verify' && (
            <div className="space-y-4 text-center py-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <Mail className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#102A43] dark:text-white">
                Verify your email address
              </h2>
              <p className="text-sm text-slate-500">
                In Demo Mode, click below to simulate email verification for{' '}
                <span className="font-semibold text-[#102A43] dark:text-white">{email}</span>.
              </p>
              <Button
                className="w-full"
                onClick={() => {
                  verifyEmail(email);
                  redirectByRole(role);
                }}
              >
                <CheckCircle2 className="h-4 w-4" /> Verify Email &amp; Enter Dashboard
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
