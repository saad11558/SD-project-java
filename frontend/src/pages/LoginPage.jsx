import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, Lock, Mail, ArrowRight, Shield, GraduationCap, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@driveease.com', icon: Shield },
  { label: 'Instructor', email: 'marcus.vance@driveease.com', icon: UserCheck },
  { label: 'Learner', email: 'sophia.chen@driveease.com', icon: GraduationCap },
];

export default function LoginPage() {
  const { login, getHomePath } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      addToast(`Welcome back, ${user.fullName}!`);
      navigate(getHomePath(user.role), { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid credentials.');
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError('');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(249,115,22,0.22),transparent_55%)]" />
        <Link to="/" className="relative z-10 flex items-center gap-3 w-fit">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Car className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">
            Drive<span className="text-orange-400">Ease</span>
          </span>
        </Link>

        <div className="relative z-10 space-y-5 max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">
            Your Driving Academy,{' '}
            <span className="text-orange-400">Perfectly Synchronized.</span>
          </h1>
          <p className="text-slate-300 leading-relaxed">
            Sign in to access your role-based dashboard — manage learners, avoid instructor
            double bookings, track tuition payments, and log driving session scores.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          DriveEase Commercial SaaS · Transport & Travel Domain (Project #79)
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fadeUp">
          <div className="lg:hidden flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold text-navy-900">
              Drive<span className="text-orange-500">Ease</span>
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-navy-900">Sign in to your account</h2>
            <p className="text-sm text-slate-500 mt-1">
              New learner?{' '}
              <Link to="/register" className="font-semibold text-orange-600 hover:text-orange-700">
                Create a learner account
              </Link>
            </p>
          </div>

          {/* Quick Demo Role Buttons */}
          <div className="rounded-2xl bg-navy-50/70 border border-navy-100 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-navy-800 mb-2.5">
              One-Click Demo Credentials (Password: Password123!)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((d) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => fillDemo(d.email)}
                    className="flex flex-col items-center gap-1 rounded-xl bg-white border border-navy-200/70 px-2.5 py-2 text-xs font-semibold text-navy-900 hover:border-orange-400 hover:text-orange-600 transition-all shadow-sm"
                  >
                    <Icon className="w-4 h-4 text-orange-500" />
                    <span>{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@driveease.com"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
