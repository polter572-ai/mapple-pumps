import React, { useState } from 'react';
import { api } from '../api';
import { Shield, Key, Mail, RefreshCw } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await api.login({ email, password });
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Incorrect credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (eEmail: string, ePass: string) => {
    setEmail(eEmail);
    setPassword(ePass);
    try {
      setLoading(true);
      setError('');
      await api.login({ email: eEmail, password: ePass });
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-crm-bg-deep flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-crm-bg-card border border-crm-border rounded-xl p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative Top Accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500"></div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 mb-4 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
            Mapple<span className="text-blue-500">Pumps</span> CRM
          </h1>
          <p className="text-sm text-crm-text-muted">
            Mapple Pumps Enterprise Management Portal
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 font-medium animate-pulse">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-crm-text-muted mb-2">
              Corporate Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-crm-text-dark" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@company.com"
                className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-crm-text-dark outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-crm-text-muted mb-2">
              Secure Keys / Password
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 w-4 h-4 text-crm-text-dark" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-crm-bg-deep border border-crm-border-light rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-crm-text-dark outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 active:scale-[0.98] disabled:opacity-55 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Verification In Progress...
              </>
            ) : (
              'Unlock CRM Terminal'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-crm-border-light text-center">
          <p className="text-xs text-crm-text-muted mb-3 font-semibold uppercase tracking-wider">
            ⚡ QUICK DEMO CREDENTIALS
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin('admin@crm.com', 'admin')}
              className="bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border rounded-lg p-2 text-xs text-blue-400 font-semibold hover:border-blue-400/40 transition-all text-left"
            >
              <div>Admin Mode</div>
              <div className="text-[10px] text-crm-text-dark">admin@crm.com / admin</div>
            </button>
            <button
              onClick={() => handleQuickLogin('polter572@gmail.com', 'admin')}
              className="bg-crm-bg-deep hover:bg-crm-bg-item border border-crm-border rounded-lg p-2 text-xs text-blue-400 font-semibold hover:border-blue-400/40 transition-all text-left"
            >
              <div>Polter Email</div>
              <div className="text-[10px] text-crm-text-dark">polter572@gmail.com / admin</div>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <span className="text-[10px] text-crm-text-dark uppercase tracking-widest font-mono">
            SYS NODE ONLINE // PORT:3000
          </span>
        </div>
      </div>
    </div>
  );
}
