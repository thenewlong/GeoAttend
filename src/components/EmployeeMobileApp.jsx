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
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 antialiased selection:bg-slate-900 selection:text-white pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-5 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 cursor-pointer min-w-0"
          >
            <img
              src={brandLogo}
              alt="GeoAttend Logo"
              className="h-8 w-auto max-w-[110px] object-contain shrink-0"
            />
            <div className="min-w-0 border-l border-slate-200 pl-2.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 truncate">
                NIELIT Agartala
              </div>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              className="w-9 h-9 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <span className="w-4 h-[1.5px] bg-slate-800 block rounded-full" />
              <span className="w-4 h-[1.5px] bg-slate-800 block rounded-full" />
              <span className="w-4 h-[1.5px] bg-slate-800 block rounded-full" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-200/90 rounded-xl shadow-[0_10px_25px_-10px_rgba(15,23,42,0.18)] p-1 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setActiveTab('profile');
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  My Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 rounded-lg hover:bg-rose-50/70 cursor-pointer transition-colors"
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
              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs font-medium shadow-2xs cursor-pointer transition-colors"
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
          <>
            {/* Greeting */}
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Employee Workspace
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-tight text-slate-950">
                {greeting}, <span className="text-emerald-700">{firstName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Your campus attendance status and daily rules.
              </p>
            </div>

            {/* Main Status Card */}
            <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-4">
              <div
                className={`w-12 h-12 shrink-0 rounded-full border flex items-center justify-center text-base font-semibold ${
                  todayRecord
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {todayRecord ? '✓' : '!'}
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900">
                  {todayRecord ? "You're checked in" : "You're not checked in"}
                </h2>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 truncate">
                  <PinIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {todayRecord
                      ? `Verified at ${formatTime12(todayRecord.check_in_time)} (${todayRecord.distance_meters}m)`
                      : 'Campus location required'}
                  </span>
                </p>
              </div>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="space-y-2.5">
              {!todayRecord && (
                <button
                  type="button"
                  onClick={() => setActiveTab('mark')}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm py-3.5 px-4 rounded-xl shadow-xs flex items-center justify-center gap-2.5 cursor-pointer transition-all"
                >
                  <CameraIcon className="w-4 h-4 text-emerald-400" />
                  <span>Mark Attendance</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="w-full bg-white hover:bg-slate-50 text-slate-800 font-medium text-sm py-3 px-4 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <HistoryIcon className="w-4 h-4 text-slate-500" />
                <span>View History</span>
              </button>
            </div>

            {/* Today's Rules */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-tight text-slate-900">
                  Today&apos;s rules
                </h3>
                <span className="bg-white border border-slate-200 rounded-md px-2.5 py-1 text-[11px] font-mono text-slate-600 flex items-center gap-1.5">
                  <CalendarIcon className="w-3 h-3 text-slate-400" />
                  <span>{formattedDate}</span>
                </span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-xl p-4 grid grid-cols-3 divide-x divide-slate-100">
                <div className="pr-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <ClockIcon className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>Window</span>
                  </div>
                  <div className="font-mono font-medium text-[11px] text-slate-900 mt-1.5 leading-snug">
                    {formatTime12(policy.window_start)} –<br />
                    {formatTime12(policy.window_end)}
                  </div>
                </div>

                <div className="px-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <PinIcon className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>Geofence</span>
                  </div>
                  <div className="font-mono font-semibold text-xs text-slate-900 mt-1.5">
                    {policy.radius_meters} m
                  </div>
                </div>

                <div className="pl-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        todayRecord ? 'bg-emerald-600' : 'bg-amber-400'
                      }`}
                    />
                    <span>Status</span>
                  </div>
                  <div className="font-medium text-xs text-slate-900 mt-1.5">
                    {todayRecord ? 'Present' : 'Not marked'}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity Timeline */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold tracking-tight text-slate-900">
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
                <div className="bg-white border border-slate-200/90 rounded-xl p-4 text-xs text-slate-500">
                  Loading activity...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {!todayRecord && (
                    <div
                      onClick={() => setActiveTab('mark')}
                      className="bg-white hover:bg-slate-50/80 border border-slate-200/90 rounded-xl p-3.5 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-slate-900">
                            Attendance not marked
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Today · {currentTime}
                          </div>
                        </div>
                      </div>
                      <span className="text-slate-400 text-sm">›</span>
                    </div>
                  )}

                  {records.slice(0, 3).map((rec) => (
                    <div
                      key={rec.id}
                      onClick={() => setActiveTab('history')}
                      className="bg-white hover:bg-slate-50/80 border border-slate-200/90 rounded-xl p-3.5 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-slate-900">
                            {String(rec.attendance_date).slice(0, 10) ===
                            now.toISOString().slice(0, 10)
                              ? 'Checked in today'
                              : `Check-in (${String(rec.attendance_date).slice(0, 10)})`}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {formatTime12(rec.check_in_time)} · {rec.distance_meters}m
                          </div>
                        </div>
                      </div>
                      <span className="text-slate-400 text-sm">›</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Privacy Bar */}
              <div className="bg-white border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2.5">
                <ShieldIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Location is checked only when you mark attendance.</span>
              </div>
            </div>
          </>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="border-b border-slate-200/80 pb-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Records
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-950 mt-0.5">
                Attendance History
              </h2>
            </div>

            {records.length === 0 ? (
              <div className="bg-white border border-slate-200/90 rounded-xl p-6 text-xs sm:text-sm text-slate-500">
                Abhi koi attendance record nahi hai.
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold text-xs sm:text-sm text-slate-900">
                        {String(r.attendance_date).slice(0, 10)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        {formatTime12(r.check_in_time)} · {r.distance_meters}m · Ref: {r.ref_code}
                      </div>
                      <span className="inline-block mt-2 bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                        {r.status}
                      </span>
                    </div>
                    {r.selfie_url && (
                      <img
                        src={r.selfie_url}
                        alt="Selfie"
                        className="w-14 h-14 shrink-0 object-cover rounded-lg border border-slate-200"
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

      {/* Fixed Bottom Navigation (Home | History | Profile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90">
        <div className="max-w-md mx-auto grid grid-cols-3 divide-x divide-slate-100">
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
                className={`py-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'text-emerald-700 font-semibold bg-emerald-50/40'
                    : 'text-slate-600 hover:text-slate-950 font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-emerald-700' : 'text-slate-500'}`} />
                <span className="text-[11px]">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}