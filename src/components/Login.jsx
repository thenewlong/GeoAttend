import React, { useEffect, useRef, useState } from 'react';
import brandLogo from '../assets/logo.jpeg';
import { apiRequest, setToken } from '../api/client';

export default function Login({ onLoginSuccess, onBack }) {
  const [mode, setMode] = useState('employee'); // 'employee' | 'admin'
  const [identifier, setIdentifier] = useState('employee@geoattend.demo');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [mounted, setMounted] = useState(false);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Native phone/browser back button support (without rendering any Back button in UI)
  useEffect(() => {
    if (typeof onBack !== 'function') return;

    window.history.pushState({ view: 'login' }, '');
    const handlePopState = () => {
      onBack();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onBack]);

  // Mobile edge swipe-right gesture to go back naturally
  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (typeof onBack !== 'function' || touchStartX.current === null) return;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const deltaX = endX - touchStartX.current;
    const deltaY = Math.abs(endY - (touchStartY.current || 0));

    if (touchStartX.current < 48 && deltaX > 85 && deltaY < 60) {
      onBack();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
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
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-screen bg-[#FAFAFA] text-[#1D1D1F] antialiased selection:bg-[#1D1D1F] selection:text-white px-4 py-8 flex items-center justify-center overflow-hidden"
    >
      {/* Subtle Ambient Motion-Graphic Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-emerald-400/15 blur-3xl animate-pulse" />
        <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-slate-300/25 blur-3xl" />
      </div>

      {/* Main Apple + Swiss Auth Card */}
      <div
        className={`relative z-10 w-full max-w-md bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-3xl p-6 sm:p-8 shadow-[0_20px_45px_-18px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.03)] space-y-6 transition-all duration-500 ease-out ${
          mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-5 scale-[0.98]'
        }`}
      >
        {/* Brand & Header */}
        <div className="space-y-3 border-b border-black/[0.06] pb-5">
          <div className="flex items-center justify-between gap-2">
            <img
              src={brandLogo}
              alt="GeoAttend"
              className="h-7 sm:h-8 w-auto max-w-[130px] object-contain"
            />
            <span className="inline-flex items-center gap-1.5 bg-[#F5F5F7] border border-black/[0.06] rounded-full px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#424245]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              <span>NIELIT Agartala</span>
            </span>
          </div>

          <div className="space-y-1 pt-1">
            <h2 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] text-[#1D1D1F] transition-all duration-300">
              {mode === 'admin' ? 'Administrator sign in' : 'Employee sign in'}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#6E6E73] leading-relaxed">
              {mode === 'admin'
                ? 'Manage campus policies, geofence radius, and attendance logs.'
                : 'Sign in with your assigned credentials to mark campus attendance.'}
            </p>
          </div>

          {/* Animated Apple-Style Segmented Switcher */}
          <div className="relative grid grid-cols-2 bg-[#F5F5F7] p-1 rounded-full border border-black/[0.06] mt-2">
            <div
              aria-hidden="true"
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-black/[0.05] transition-transform duration-300 ease-out ${
                mode === 'admin' ? 'translate-x-[calc(100%+4px)]' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => switchMode('employee')}
              className={`relative z-10 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                mode === 'employee' ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              Employee
            </button>
            <button
              type="button"
              onClick={() => switchMode('admin')}
              className={`relative z-10 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                mode === 'admin' ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              Administrator
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-800 text-xs font-medium animate-[fadeIn_0.25s_ease-out]">
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-900 text-xs font-medium animate-[fadeIn_0.25s_ease-out]">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Identifier Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#424245]">
              {mode === 'admin' ? 'Admin ID or email' : 'Employee ID or email'}
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={mode === 'admin' ? 'admin@geoattend.demo' : 'employee@geoattend.demo'}
              className="w-full bg-[#FAFAFA] focus:bg-white border border-black/[0.1] rounded-xl px-3.5 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#1D1D1F] focus:ring-4 focus:ring-black/[0.04] transition-all"
            />
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#424245]">Password</label>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfoMsg('Password reset ke liye apne NIELIT GeoAttend Administrator se sampark karein.');
                }}
                className="text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#FAFAFA] focus:bg-white border border-black/[0.1] rounded-xl pl-3.5 pr-16 py-2.5 text-sm text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#1D1D1F] focus:ring-4 focus:ring-black/[0.04] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 px-2.5 py-1 bg-white hover:bg-[#F5F5F7] text-[#424245] font-medium text-[11px] rounded-lg border border-black/[0.08] transition-colors cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-[#1D1D1F] border-black/20 rounded cursor-pointer"
            />
            <span className="text-xs text-[#6E6E73]">
              Keep me signed in on this device
            </span>
          </label>

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.99] disabled:opacity-60 text-white font-medium text-sm py-3 rounded-full shadow-[0_8px_20px_-8px_rgba(29,29,31,0.45)] transition-all duration-200 cursor-pointer"
          >
            {loading ? 'Signing in...' : `Sign in as ${mode === 'admin' ? 'Admin' : 'Employee'} →`}
          </button>
        </form>

        {/* Footer Demo Info */}
        <div className="pt-4 border-t border-black/[0.06] space-y-1.5 text-xs text-[#6E6E73]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Demo ID:</span>
            <span className="font-mono text-[11px] font-medium text-[#1D1D1F] bg-[#F5F5F7] px-2.5 py-0.5 rounded-md border border-black/[0.05]">
              {mode === 'admin' ? 'admin@geoattend.demo' : 'employee@geoattend.demo'}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#86868B]">
            Encrypted JWT session · Use your phone’s back gesture anytime to return.
          </p>
        </div>
      </div>
    </div>
  );
}