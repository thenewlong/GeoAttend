import React, { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';
import brandLogo from '../assets/logo.jpeg';
import Attendance from './Attendance';
import EmployeeProfile from './EmployeeProfile';

function HomeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function HistoryIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ProfileIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  );
}

function CameraIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function PinIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21s7-5.35 7-11a7 7 0 0 0-14 0c0 5.65 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function ClockIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function CalendarIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ShieldIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export default function EmployeeMobileApp({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'history' | 'profile' | 'mark'
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/attendance/dashboard');
      setDashboard(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const now = new Date();
  const hr = now.getHours();
  const greeting = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (user?.name || 'Employee').split(' ')[0];
  const formattedDate = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const currentTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const policy = dashboard?.policy || {
    window_start: '09:30',
    window_end: '10:30',
    radius_meters: 150,
  };
  const todayRecord = dashboard?.todayRecord || null;
  const records = dashboard?.records || [];

  const formatTime12 = (hhmm) => {
    if (!hhmm) return '';
    const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1D1D1F] antialiased selection:bg-[#1D1D1F] selection:text-white pb-28 overflow-x-hidden">
      {/* Apple Frosted Top Header */}
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/85 backdrop-blur-xl border-b border-black/[0.06] px-4 sm:px-5 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 cursor-pointer min-w-0 group"
          >
            <img
              src={brandLogo}
              alt="GeoAttend Logo"
              className="h-8 w-auto max-w-[105px] object-contain shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="min-w-0 border-l border-black/[0.08] pl-2.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#6E6E73] truncate">
                NIELIT Agartala
              </div>
              <div className="text-[11px] font-medium text-[#1D1D1F] truncate">
                {firstName}
              </div>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              className="w-9 h-9 rounded-full bg-white hover:bg-[#F5F5F7] border border-black/[0.08] shadow-2xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <span className="w-3.5 h-[1.5px] bg-[#1D1D1F] block rounded-full" />
              <span className="w-3.5 h-[1.5px] bg-[#1D1D1F] block rounded-full" />
              <span className="w-3.5 h-[1.5px] bg-[#1D1D1F] block rounded-full" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-2xl shadow-[0_14px_30px_-10px_rgba(0,0,0,0.16)] p-1.5 z-30 transition-all duration-200">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setActiveTab('profile');
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-[#1D1D1F] rounded-xl hover:bg-[#F5F5F7] cursor-pointer transition-colors"
                >
                  My Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 rounded-xl hover:bg-rose-50/80 cursor-pointer transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-md mx-auto px-4 sm:px-5 pt-6 space-y-6">
        {/* MARK ATTENDANCE SCREEN */}
        {activeTab === 'mark' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.08] rounded-full px-4 py-1.5 text-xs font-medium shadow-2xs cursor-pointer transition-all active:scale-95"
            >
              ← Back to Dashboard
            </button>
            <Attendance
              onSuccess={() => {
                loadDashboard();
                setActiveTab('home');
              }}
            />
          </div>
        )}

        {/* HOME TAB */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Greeting & Live Pill */}
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 bg-white border border-black/[0.06] rounded-full px-3 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#6E6E73]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                <span>Employee Workspace</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-tight text-[#1D1D1F]">
                {greeting}, <span className="text-emerald-700">{firstName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6E73]">
                Campus check-in status, policy rules, and live activity.
              </p>
            </div>

            {/* Hero Status Card (Apple Surface + Tactile Accent) */}
            <div
              className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 ${
                todayRecord
                  ? 'bg-white border-emerald-600/20 shadow-[0_10px_26px_-14px_rgba(16,185,129,0.25)]'
                  : 'bg-white border-black/[0.07] shadow-[0_4px_16px_-6px_rgba(0,0,0,0.06)]'
              }`}
            >
              <div className="relative z-10 flex items-center gap-4">
                <div className="relative shrink-0">
                  {todayRecord && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping"
                    />
                  )}
                  <div
                    className={`relative w-12 h-12 rounded-full border flex items-center justify-center text-base font-bold ${
                      todayRecord
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-[#F5F5F7] text-[#1D1D1F] border-black/[0.1]'
                    }`}
                  >
                    {todayRecord ? '✓' : '•'}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider font-semibold ${
                        todayRecord ? 'text-emerald-700' : 'text-[#6E6E73]'
                      }`}
                    >
                      {todayRecord ? 'Verified Today' : 'Pending Check-In'}
                    </span>
                    <span className="text-[11px] font-mono text-[#86868B]">{currentTime}</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#1D1D1F] mt-0.5">
                    {todayRecord ? "You're checked in" : "You're not checked in yet"}
                  </h2>
                  <p className="text-xs text-[#6E6E73] mt-1 flex items-center gap-1.5 truncate">
                    <PinIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate">
                      {todayRecord
                        ? `Logged at ${formatTime12(todayRecord.check_in_time)} · ${todayRecord.distance_meters}m`
                        : 'NIELIT Agartala GPS + live selfie'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Soft-Brutalist CTA + Secondary Pill */}
            <div className="space-y-2.5">
              {!todayRecord && (
                <button
                  type="button"
                  onClick={() => setActiveTab('mark')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white border-[1.5px] border-[#1D1D1F] shadow-[4px_4px_0px_#1D1D1F] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#1D1D1F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none font-semibold text-sm py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-150"
                >
                  <CameraIcon className="w-4 h-4 text-white" />
                  <span>Mark Attendance Now</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="w-full bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] font-medium text-xs sm:text-sm py-3 px-4 rounded-full border border-black/[0.08] shadow-2xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
              >
                <HistoryIcon className="w-4 h-4 text-[#6E6E73]" />
                <span>View Attendance History</span>
              </button>
            </div>

            {/* 2-Column Mobile Grid: Today's Rules */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-tight text-[#1D1D1F]">
                  Today&apos;s policy
                </h3>
                <span className="bg-white border border-black/[0.07] rounded-full px-3 py-1 text-[11px] font-mono text-[#6E6E73] flex items-center gap-1.5">
                  <CalendarIcon className="w-3 h-3 text-emerald-700" />
                  <span>{formattedDate}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white border border-black/[0.07] rounded-2xl p-4 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                  <div className="text-[11px] text-[#6E6E73] flex items-center gap-1.5">
                    <ClockIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Check-In Window</span>
                  </div>
                  <div className="font-mono font-semibold text-xs text-[#1D1D1F] mt-2 leading-snug">
                    {formatTime12(policy.window_start)} – {formatTime12(policy.window_end)}
                  </div>
                </div>

                <div className="bg-white border border-black/[0.07] rounded-2xl p-4 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                  <div className="text-[11px] text-[#6E6E73] flex items-center gap-1.5">
                    <PinIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Campus Geofence</span>
                  </div>
                  <div className="font-mono font-semibold text-xs text-[#1D1D1F] mt-2 flex items-center justify-between">
                    <span>{policy.radius_meters} m</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-sans font-medium text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      {todayRecord ? 'Present' : 'Ready'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity Timeline */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold tracking-tight text-[#1D1D1F]">
                  Recent activity
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  See all →
                </button>
              </div>

              {loading ? (
                <div className="bg-white border border-black/[0.07] rounded-2xl p-4 text-xs text-[#6E6E73]">
                  Loading activity...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {!todayRecord && (
                    <div
                      onClick={() => setActiveTab('mark')}
                      className="bg-white hover:bg-[#F5F5F7]/70 border border-black/[0.07] rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-[#1D1D1F]">
                            Attendance not marked today
                          </div>
                          <div className="text-[11px] text-[#6E6E73] mt-0.5">
                            Tap to check in · {currentTime}
                          </div>
                        </div>
                      </div>
                      <span className="text-[#86868B] text-sm">›</span>
                    </div>
                  )}

                  {records.slice(0, 3).map((rec) => (
                    <div
                      key={rec.id}
                      onClick={() => setActiveTab('history')}
                      className="bg-white hover:bg-[#F5F5F7]/70 border border-black/[0.07] rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-[#1D1D1F]">
                            {String(rec.attendance_date).slice(0, 10) ===
                            now.toISOString().slice(0, 10)
                              ? 'Checked in today'
                              : `Check-in (${String(rec.attendance_date).slice(0, 10)})`}
                          </div>
                          <div className="text-[11px] text-[#6E6E73] mt-0.5">
                            {formatTime12(rec.check_in_time)} · {rec.distance_meters}m
                          </div>
                        </div>
                      </div>
                      <span className="text-[#86868B] text-sm">›</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Privacy Pill */}
              <div className="bg-white border border-black/[0.06] rounded-2xl px-4 py-3 text-xs text-[#424245] flex items-center gap-2.5">
                <ShieldIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>GPS &amp; camera run strictly during active check-in.</span>
              </div>
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="border-b border-black/[0.06] pb-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700">
                Ledger
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F] mt-0.5">
                Attendance History
              </h2>
            </div>

            {records.length === 0 ? (
              <div className="bg-white border border-black/[0.07] rounded-2xl p-6 text-xs sm:text-sm text-[#6E6E73]">
                Abhi koi attendance record nahi hai.
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white border border-black/[0.07] rounded-2xl p-4 shadow-2xs flex items-center justify-between gap-3 transition-all hover:border-black/[0.14]"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold text-xs sm:text-sm text-[#1D1D1F]">
                        {String(r.attendance_date).slice(0, 10)}
                      </div>
                      <div className="text-xs text-[#6E6E73] mt-0.5 truncate">
                        {formatTime12(r.check_in_time)} · {r.distance_meters}m · Ref: {r.ref_code}
                      </div>
                      <span className="inline-block mt-2 bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        {r.status}
                      </span>
                    </div>
                    {r.selfie_url && (
                      <img
                        src={r.selfie_url}
                        alt="Selfie"
                        className="w-14 h-14 shrink-0 object-cover rounded-xl border border-black/[0.08]"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <EmployeeProfile
            user={user}
            records={records}
            onLogout={onLogout}
            onBackHome={() => setActiveTab('home')}
          />
        )}
      </main>

      {/* Apple Frosted Bottom Navigation (Home | History | Profile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/85 backdrop-blur-xl border-t border-black/[0.07]">
        <div className="max-w-md mx-auto grid grid-cols-3 px-2 py-1.5 gap-1">
          {[
            { id: 'home', label: 'Home', Icon: HomeIcon },
            { id: 'history', label: 'History', Icon: HistoryIcon },
            { id: 'profile', label: 'Profile', Icon: ProfileIcon },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id || (id === 'home' && activeTab === 'mark');
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`py-2 rounded-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all duration-200 ${
                  active
                    ? 'text-[#1D1D1F] font-semibold bg-[#F5F5F7]'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F] font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-emerald-700' : 'text-[#6E6E73]'}`} />
                <span className="text-[11px]">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}