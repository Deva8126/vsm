import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, AlertCircle, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  const handleQuickFill = (userType) => {
    if (userType === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else if (userType === 'receptionist') {
      setUsername('receptionist');
      setPassword('receptionist123');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Pane - Branding & Decorative (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-tr from-brand-950 via-brand-900 to-brand-800 text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Abstract shapes for premium feel */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-400/10 rounded-full blur-3xl transform -translate-x-1/4 translate-y-1/4"></div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="bg-brand-500 text-white p-2 rounded-xl font-bold text-xl leading-none shadow-lg">
            SG
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-wider">SECUREGATE</h1>
            <p className="text-xs text-brand-300 font-medium">Enterprise Security Ecosystem</p>
          </div>
        </div>

        <div className="space-y-6 relative z-10 max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight">
            Streamlined reception & secure gate control.
          </h2>
          <p className="text-brand-200/80 text-sm leading-relaxed">
            Welcome back. Access your cloud dashboard to manage visitor registrations, issue smart passes, print ID cards, and review audit logs in real-time.
          </p>
          <div className="flex items-center gap-3 bg-brand-950/45 p-4 rounded-xl border border-brand-800/40 backdrop-blur-md">
            <ShieldCheck className="text-brand-400 shrink-0" size={24} />
            <p className="text-xs text-brand-200">
              Integrates directly with enterprise Google Sheets & Drive Cloud storage protocols.
            </p>
          </div>
        </div>

        <p className="text-xs text-brand-400/85 relative z-10">
          © {new Date().getFullYear()} SecureGate System. All rights reserved.
        </p>
      </div>

      {/* Right Pane - Login Box */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <div className="lg:hidden flex justify-center mb-6">
              <div className="bg-brand-600 text-white p-3 rounded-2xl font-bold text-2xl leading-none">
                SG
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">Sign In</h3>
            <p className="text-slate-500 text-sm mt-2">Enter credentials to access the Visitor Management System.</p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm animate-shake">
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <div>
                <p className="font-semibold">Authentication Failed</p>
                <p className="text-xs text-red-600/90 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <User size={18} />
                </span>
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
                  placeholder="e.g. receptionist or admin"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                  <Lock size={18} />
                </span>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
                  placeholder="Enter secure password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-bold rounded-xl shadow-lg shadow-brand-600/25 hover:shadow-brand-700/30 transition-all text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick-fill Helper for User testing */}
          <div className="border-t border-slate-200 pt-6">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center mb-3">
              Developer Quick-Fill Accounts
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => handleQuickFill('receptionist')}
                className="px-3.5 py-2 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-600 border border-slate-200 hover:border-brand-300 rounded-xl text-xs font-semibold transition-all"
              >
                Receptionist
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="px-3.5 py-2 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-600 border border-slate-200 hover:border-brand-300 rounded-xl text-xs font-semibold transition-all"
              >
                Administrator
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
