import React, { useState } from 'react';
import { apiRequest, setToken } from '../api/client';

export default function Login({ onLoginSuccess }) {
  const [mode, setMode] = useState('employee'); // 'employee' | 'admin'
  const [identifier, setIdentifier] = useState('employee@geoattend.demo');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfoMsg('');
    setIdentifier(nextMode === 'admin' ? 'admin@geoattend.demo' : 'employee@geoattend.demo');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!identifier.trim() || !password) {
      setError('Email/ID aur password dono zaroori hain.');
      return;
    }

    try {
      setLoading(true);
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        auth: false,
        body: {
          identifier: identifier.trim(),
          password,
        },
      });

      if (mode === 'admin' && data.user.role !== 'admin') {
        setError('Yeh account administrator nahi hai.');
        return;
      }
      if (mode === 'employee' && data.user.role === 'admin') {
        setError('Administrator login ke liye Administrator access select karein.');
        return;
      }

      if (rememberMe) {
        setToken(data.token);
        localStorage.setItem('ga_user', JSON.stringify(data.user));
      } else {
        setToken(null);
        localStorage.removeItem('ga_user');
        sessionStorage.setItem('ga_token_temp', data.token);
      }

      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 antialiased selection:bg-slate-900 selection:text-white px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] space-y-6">
        <div className="space-y-1.5 border-b border-slate-100 pb-4">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span>{mode === 'admin' ? 'Admin Console' : 'Workforce Portal'}</span>
          </div>
          <h2 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-slate-950">
            {mode === 'admin' ? 'Administrator sign in' : 'Employee sign in'}
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-500">
            {mode === 'admin'
              ? 'Sign in to manage policies, geofence settings, and staff logs.'
              : 'Sign in with your assigned credentials to mark campus attendance.'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-300/80 text-amber-950 text-xs font-medium">
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="p-3 rounded-lg bg-emerald-50/80 border border-emerald-200/90 text-emerald-900 text-xs font-medium">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Identifier Field */}
          <div>
            <label className="block text-xs sm:text-[13px] font-medium text-slate-700 mb-1.5">
              {mode === 'admin' ? 'Admin ID or email' : 'Employee ID or email'}
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={mode === 'admin' ? 'admin@geoattend.demo' : 'employee@geoattend.demo'}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
            />
          </div>

          {/* Password Field + Show Toggle Button */}
          <div>
            <label className="block text-xs sm:text-[13px] font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <div className="flex items-stretch gap-2">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="flex-1 min-w-0 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="px-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs sm:text-[13px] rounded-lg border border-slate-200 transition-colors cursor-pointer shrink-0"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-slate-900 border-slate-300 rounded cursor-pointer"
            />
            <span className="text-xs sm:text-[13px] text-slate-600">
              Keep me signed in on this device
            </span>
          </label>

          {/* Action Buttons Row */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
            <button
              type="submit"
              disabled={loading}
              className="bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-medium text-xs sm:text-sm px-5 py-2.5 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setInfoMsg('Password reset ke liye apne NIELIT GeoAttend Administrator se sampark karein.');
              }}
              className="bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs sm:text-sm px-4 py-2.5 rounded-lg border border-slate-200 transition-colors cursor-pointer"
            >
              Forgot password
            </button>
          </div>
        </form>

        {/* Footer Demo & Mode Switcher */}
        <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span>Demo account:</span>
            <span className="font-mono font-medium text-slate-700">
              {mode === 'admin' ? 'admin@geoattend.demo' : 'employee@geoattend.demo'}
            </span>
            <span>·</span>
            {mode === 'employee' ? (
              <button
                type="button"
                onClick={() => switchMode('admin')}
                className="text-emerald-700 hover:text-emerald-800 underline underline-offset-2 font-medium cursor-pointer"
              >
                Administrator access
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMode('employee')}
                className="text-emerald-700 hover:text-emerald-800 underline underline-offset-2 font-medium cursor-pointer"
              >
                Employee access
              </button>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            Authenticated via PostgreSQL &amp; JWT backend. Active session stays saved on your device.
          </p>
        </div>
      </div>
    </div>
  );
}