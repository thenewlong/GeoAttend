import React, { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';
import brandLogo from '../assets/logo.jpeg';
import Attendance from './Attendance';
import EmployeeProfile from './EmployeeProfile';

function SunIcon({ className = 'w-3.5 h-3.5' }) {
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
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className = 'w-3.5 h-3.5' }) {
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
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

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

function SparkleIcon({ className = 'w-4 h-4' }) {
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
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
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

const QUICK_LEAVE_TAGS = [
  'Sick / Fever',
  'Late Check-In',
  'Half Day',
  'Personal Work',
  'Official Field Work',
];

export default function EmployeeMobileApp({ user, onLogout }) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('ga_theme_mode');
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'history' | 'leave' | 'profile' | 'mark'
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // AI Leave / Regularization States
  const [selectedTag, setSelectedTag] = useState('');
  const [keywords, setKeywords] = useState('');
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [submittingLeave, setSubmittingLeave] = useState(false);
  const [leaveDraft, setLeaveDraft] = useState(null);
  const [leaveFeedback, setLeaveFeedback] = useState({ type: '', text: '' });
  const [myLeaves, setMyLeaves] = useState([]);
  const [loadingLeaves, setLoadingLeaves] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ga_theme_mode', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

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

  const loadMyLeaves = useCallback(async () => {
    try {
      setLoadingLeaves(true);
      const data = await apiRequest('/leaves');
      setMyLeaves(data?.requests || []);
    } catch (err) {
      console.error('Failed to load leaves:', err);
    } finally {
      setLoadingLeaves(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    loadMyLeaves();
  }, [loadDashboard, loadMyLeaves]);

  const handleGenerateLeaveDraft = async () => {
    if (!selectedTag && !keywords.trim()) return;
    setGeneratingDraft(true);
    setLeaveFeedback({ type: '', text: '' });
    try {
      const data = await apiRequest('/ai/draft-request', {
        method: 'POST',
        body: JSON.stringify({
          quickTag: selectedTag,
          keywords: keywords.trim(),
          employeeName: user?.name,
          employeeId: user?.employee_id || user?.id,
        }),
      });
      setLeaveDraft(data.draft);
    } catch (err) {
      setLeaveFeedback({
        type: 'error',
        text: err?.message || 'AI draft generate nahi ho paya, dobara koshish karein.',
      });
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleSubmitLeaveToAdmin = async () => {
    if (!leaveDraft) return;
    setSubmittingLeave(true);
    setLeaveFeedback({ type: '', text: '' });
    try {
      await apiRequest('/leaves/submit', {
        method: 'POST',
        body: JSON.stringify({
          ...leaveDraft,
          raw_keywords: `${selectedTag} ${keywords}`.trim(),
        }),
      });
      setLeaveFeedback({
        type: 'success',
        text: 'Application Admin ko successfully bhej di gayi hai ✓',
      });
      setLeaveDraft(null);
      setKeywords('');
      setSelectedTag('');
      loadMyLeaves();
    } catch (err) {
      setLeaveFeedback({
        type: 'error',
        text: err?.message || 'Submit karne mein error aaya, please retry karein.',
      });
    } finally {
      setSubmittingLeave(false);
    }
  };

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
    <div
      className={`min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0C] text-[#1D1D1F] dark:text-[#F5F5F7] antialiased selection:bg-[#1D1D1F] selection:text-white dark:selection:bg-emerald-500 dark:selection:text-slate-950 pb-28 overflow-x-hidden transition-colors duration-300 ${
        darkMode ? 'dark' : ''
      }`}
    >
      {/* Apple Frosted Top Header */}
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/85 dark:bg-[#0B0B0C]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08] px-4 sm:px-5 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 cursor-pointer min-w-0 group"
          >
            <img
              src={brandLogo}
              alt="WorksyHQ Logo"
              className="h-8 w-auto max-w-[105px] object-contain rounded-md shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="min-w-0 border-l border-black/[0.08] dark:border-white/[0.1] pl-2.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#6E6E73] dark:text-[#A1A1AA] truncate">
                WorksyHQ
              </div>
              <div className="text-[11px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                {firstName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Light / Dark Icon Toggle */}
            <div
              role="group"
              aria-label="Theme mode"
              className="inline-flex items-center p-0.5 rounded-full bg-white dark:bg-[#141416] border border-black/[0.08] dark:border-white/[0.1] shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                aria-label="Light mode"
                title="Light Mode"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  !darkMode
                    ? 'bg-[#1D1D1F] text-white shadow-2xs'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <SunIcon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                aria-label="Dark mode"
                title="Dark Mode"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  darkMode
                    ? 'bg-white text-[#0B0B0C] shadow-2xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <MoonIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Menu"
                className="w-9 h-9 rounded-full bg-white dark:bg-[#141416] hover:bg-[#F5F5F7] dark:hover:bg-[#1C1C20] border border-black/[0.08] dark:border-white/[0.1] shadow-2xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
              >
                <span className="w-3.5 h-[1.5px] bg-[#1D1D1F] dark:bg-[#F5F5F7] block rounded-full" />
                <span className="w-3.5 h-[1.5px] bg-[#1D1D1F] dark:bg-[#F5F5F7] block rounded-full" />
                <span className="w-3.5 h-[1.5px] bg-[#1D1D1F] dark:bg-[#F5F5F7] block rounded-full" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white/95 dark:bg-[#141416]/95 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.1] rounded-2xl shadow-[0_14px_30px_-10px_rgba(0,0,0,0.16)] dark:shadow-[0_16px_32px_-10px_rgba(0,0,0,0.85)] p-1.5 z-30 transition-all duration-200">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveTab('leave');
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] rounded-xl hover:bg-[#F5F5F7] dark:hover:bg-[#1C1C20] cursor-pointer transition-colors"
                  >
                    AI Leave Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveTab('profile');
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] rounded-xl hover:bg-[#F5F5F7] dark:hover:bg-[#1C1C20] cursor-pointer transition-colors"
                  >
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-50/80 dark:hover:bg-rose-950/50 cursor-pointer transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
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
              className="bg-white dark:bg-[#141416] hover:bg-[#F5F5F7] dark:hover:bg-[#1C1C20] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.08] dark:border-white/[0.1] rounded-full px-4 py-1.5 text-xs font-medium shadow-2xs cursor-pointer transition-all active:scale-95"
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
              <div className="inline-flex items-center gap-1.5 bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] rounded-full px-3 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#6E6E73] dark:text-[#A1A1AA]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                <span>Employee Workspace</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                {greeting}, <span className="text-emerald-700 dark:text-emerald-400">{firstName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1AA]">
                Campus check-in status, policy rules, and live activity.
              </p>
            </div>

            {/* Hero Status Card */}
            <div
              className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 ${
                todayRecord
                  ? 'bg-white dark:bg-[#141416] border-emerald-600/20 dark:border-emerald-500/30 shadow-[0_10px_26px_-14px_rgba(16,185,129,0.25)]'
                  : 'bg-white dark:bg-[#141416] border-black/[0.07] dark:border-white/[0.08] shadow-[0_4px_16px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.7)]'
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
                        : 'bg-[#F5F5F7] dark:bg-[#1C1C20] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.1] dark:border-white/[0.1]'
                    }`}
                  >
                    {todayRecord ? '✓' : '•'}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider font-semibold ${
                        todayRecord ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#6E6E73] dark:text-[#A1A1AA]'
                      }`}
                    >
                      {todayRecord ? 'Verified Today' : 'Pending Check-In'}
                    </span>
                    <span className="text-[11px] font-mono text-[#86868B] dark:text-[#71717A]">{currentTime}</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
                    {todayRecord ? "You're checked in" : "You're not checked in yet"}
                  </h2>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1AA] mt-1 flex items-center gap-1.5 truncate">
                    <PinIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">
                      {todayRecord
                        ? `Logged at ${formatTime12(todayRecord.check_in_time)} · ${todayRecord.distance_meters}m`
                        : 'NIELIT Agartala GPS + live selfie'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Soft-Brutalist CTA + Secondary Pills */}
            <div className="space-y-2.5">
              {!todayRecord && (
                <button
                  type="button"
                  onClick={() => setActiveTab('mark')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white border-[1.5px] border-[#1D1D1F] dark:border-emerald-300 shadow-[4px_4px_0px_#1D1D1F] dark:shadow-[4px_4px_0px_rgba(16,185,129,0.35)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#1D1D1F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none font-semibold text-sm py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-150"
                >
                  <CameraIcon className="w-4 h-4 text-white" />
                  <span>Mark Attendance Now</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('leave')}
                  className="w-full bg-[#1D1D1F] dark:bg-white hover:bg-[#333336] dark:hover:bg-[#E4E4E7] text-white dark:text-[#0B0B0C] font-medium text-xs py-3 px-3 rounded-full shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.99]"
                >
                  <SparkleIcon className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600 shrink-0" />
                  <span>AI Leave Letter</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="w-full bg-white dark:bg-[#141416] hover:bg-[#F5F5F7] dark:hover:bg-[#1C1C20] text-[#1D1D1F] dark:text-[#F5F5F7] font-medium text-xs py-3 px-3 rounded-full border border-black/[0.08] dark:border-white/[0.1] shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.99]"
                >
                  <HistoryIcon className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA] shrink-0" />
                  <span>History</span>
                </button>
              </div>
            </div>

            {/* 2-Column Mobile Grid: Today's Rules */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Today&apos;s policy
                </h3>
                <span className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-full px-3 py-1 text-[11px] font-mono text-[#6E6E73] dark:text-[#A1A1AA] flex items-center gap-1.5">
                  <CalendarIcon className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                  <span>{formattedDate}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                  <div className="text-[11px] text-[#6E6E73] dark:text-[#A1A1AA] flex items-center gap-1.5">
                    <ClockIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>Check-In Window</span>
                  </div>
                  <div className="font-mono font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F7] mt-2 leading-snug">
                    {formatTime12(policy.window_start)} – {formatTime12(policy.window_end)}
                  </div>
                </div>

                <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                  <div className="text-[11px] text-[#6E6E73] dark:text-[#A1A1AA] flex items-center gap-1.5">
                    <PinIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>Campus Geofence</span>
                  </div>
                  <div className="font-mono font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F7] mt-2 flex items-center justify-between">
                    <span>{policy.radius_meters} m</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      {todayRecord ? 'Present' : 'Ready'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity Timeline */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Recent activity
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 cursor-pointer"
                >
                  See all →
                </button>
              </div>

              {loading ? (
                <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
                  Loading activity...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {!todayRecord && (
                    <div
                      onClick={() => setActiveTab('mark')}
                      className="bg-white dark:bg-[#141416] hover:bg-[#F5F5F7]/70 dark:hover:bg-[#1C1C20] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
                            Attendance not marked today
                          </div>
                          <div className="text-[11px] text-[#6E6E73] dark:text-[#A1A1AA] mt-0.5">
                            Tap to check in · {currentTime}
                          </div>
                        </div>
                      </div>
                      <span className="text-[#86868B] dark:text-[#71717A] text-sm">›</span>
                    </div>
                  )}

                  {records.slice(0, 3).map((rec) => (
                    <div
                      key={rec.id}
                      onClick={() => setActiveTab('history')}
                      className="bg-white dark:bg-[#141416] hover:bg-[#F5F5F7]/70 dark:hover:bg-[#1C1C20] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-3.5 flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {String(rec.attendance_date).slice(0, 10) ===
                            now.toISOString().slice(0, 10)
                              ? 'Checked in today'
                              : `Check-in (${String(rec.attendance_date).slice(0, 10)})`}
                          </div>
                          <div className="text-[11px] text-[#6E6E73] dark:text-[#A1A1AA] mt-0.5">
                            {formatTime12(rec.check_in_time)} · {rec.distance_meters}m
                          </div>
                        </div>
                      </div>
                      <span className="text-[#86868B] dark:text-[#71717A] text-sm">›</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Privacy Pill */}
              <div className="bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl px-4 py-3 text-xs text-[#424245] dark:text-[#B4B4BC] flex items-center gap-2.5">
                <ShieldIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>GPS &amp; camera run strictly during active check-in.</span>
              </div>
            </div>
          </div>
        )}

        {/* AI LEAVE / REGULARIZATION TAB */}
        {activeTab === 'leave' && (
          <div className="space-y-5">
            <div className="border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                WorksyHQ Smart Assistant
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
                1-Tap Leave / Regularization
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1AA] mt-0.5">
                Bas tag chunein ya short keyword likhein — AI formal letter likh kar Admin ko bhej dega.
              </p>
            </div>

            {/* Composer Card */}
            <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 space-y-3.5 shadow-2xs">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_LEAVE_TAGS.map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(active ? '' : tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-[#0B0B0C] border-transparent'
                          : 'bg-[#F5F5F7] dark:bg-[#1C1C20] text-[#424245] dark:text-[#D4D4D8] border-black/[0.06] dark:border-white/[0.08]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={120}
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="e.g. kal fever hai 2 din / traffic delay 15m"
                  className="flex-1 bg-[#F5F5F7] dark:bg-[#1C1C20] border border-black/[0.08] dark:border-white/[0.1] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleGenerateLeaveDraft}
                  disabled={generatingDraft || (!selectedTag && !keywords.trim())}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shrink-0 cursor-pointer transition-all"
                >
                  {generatingDraft ? 'Writing...' : 'Write AI'}
                </button>
              </div>

              {/* AI Ready Application Preview & Edit */}
              {leaveDraft && (
                <div className="bg-[#F5F5F7] dark:bg-[#1C1C20] border border-black/[0.08] dark:border-white/[0.1] rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                    <span>{leaveDraft.request_type}</span>
                    <span>
                      {leaveDraft.from_date}
                      {leaveDraft.to_date && leaveDraft.to_date !== leaveDraft.from_date
                        ? ` → ${leaveDraft.to_date}`
                        : ''}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={leaveDraft.subject}
                    onChange={(e) =>
                      setLeaveDraft({ ...leaveDraft, subject: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]"
                  />

                  <textarea
                    rows={5}
                    value={leaveDraft.body}
                    onChange={(e) =>
                      setLeaveDraft({ ...leaveDraft, body: e.target.value })
                    }
                    className="w-full bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] rounded-lg p-2.5 text-xs leading-relaxed text-[#424245] dark:text-[#D4D4D8]"
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setLeaveDraft(null)}
                      className="px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#141416] border border-black/[0.08] dark:border-white/[0.1] text-[#6E6E73] dark:text-[#A1A1AA] cursor-pointer"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitLeaveToAdmin}
                      disabled={submittingLeave}
                      className="flex-1 bg-[#1D1D1F] dark:bg-white hover:bg-[#333336] dark:hover:bg-[#E4E4E7] disabled:opacity-50 text-white dark:text-[#0B0B0C] font-semibold text-xs py-2.5 rounded-xl cursor-pointer transition-all"
                    >
                      {submittingLeave ? 'Sending to Admin...' : 'Send Application to Admin →'}
                    </button>
                  </div>
                </div>
              )}

              {leaveFeedback.text && (
                <div
                  className={`text-xs font-medium ${
                    leaveFeedback.type === 'error'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {leaveFeedback.text}
                </div>
              )}
            </div>

            {/* Submitted Requests List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                  My Applications
                </h3>
                <button
                  type="button"
                  onClick={loadMyLeaves}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 cursor-pointer"
                >
                  Refresh
                </button>
              </div>

              {loadingLeaves ? (
                <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
                  Loading applications...
                </div>
              ) : myLeaves.length === 0 ? (
                <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
                  Abhi tak koi leave ya regularization application nahi bheji gayi hai.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myLeaves.map((item) => {
                    const statusColors =
                      item.status === 'APPROVED'
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-700/40'
                        : item.status === 'REJECTED'
                        ? 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-400 border-rose-200/80 dark:border-rose-700/40'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-700/40';

                    return (
                      <div
                        key={item.id}
                        className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 space-y-1.5 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-[#6E6E73] dark:text-[#A1A1AA]">
                            {item.request_type} · {String(item.from_date).slice(0, 10)}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${statusColors}`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          {item.subject}
                        </div>
                        <p className="text-xs text-[#6E6E73] dark:text-[#A1A1AA] line-clamp-2 whitespace-pre-line">
                          {item.body}
                        </p>
                        {item.admin_remark && (
                          <div className="text-[11px] text-[#424245] dark:text-[#D4D4D8] bg-[#F5F5F7] dark:bg-[#1C1C20] rounded-lg px-2.5 py-1.5 mt-1">
                            Admin Remark: {item.admin_remark}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Ledger
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
                Attendance History
              </h2>
            </div>

            {records.length === 0 ? (
              <div className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-6 text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1AA]">
                Abhi koi attendance record nahi hai.
              </div>
            ) : (
              <div className="space-y-3">
                {records.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white dark:bg-[#141416] border border-black/[0.07] dark:border-white/[0.08] rounded-2xl p-4 shadow-2xs flex items-center justify-between gap-3 transition-all hover:border-black/[0.14] dark:hover:border-white/[0.16]"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7]">
                        {String(r.attendance_date).slice(0, 10)}
                      </div>
                      <div className="text-xs text-[#6E6E73] dark:text-[#A1A1AA] mt-0.5 truncate">
                        {formatTime12(r.check_in_time)} · {r.distance_meters}m · Ref: {r.ref_code}
                      </div>
                      <span className="inline-block mt-2 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-700/40 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        {r.status}
                      </span>
                    </div>
                    {r.selfie_url && (
                      <img
                        src={r.selfie_url}
                        alt="Selfie"
                        className="w-14 h-14 shrink-0 object-cover rounded-xl border border-black/[0.08] dark:border-white/[0.1]"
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

      {/* Apple Frosted Bottom Navigation (Home | History | Leave | Profile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/85 dark:bg-[#141416]/85 backdrop-blur-xl border-t border-black/[0.07] dark:border-white/[0.08]">
        <div className="max-w-md mx-auto grid grid-cols-4 px-2 py-1.5 gap-1">
          {[
            { id: 'home', label: 'Home', Icon: HomeIcon },
            { id: 'history', label: 'History', Icon: HistoryIcon },
            { id: 'leave', label: 'Requests', Icon: SparkleIcon },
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
                    ? 'text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold bg-[#F5F5F7] dark:bg-[#1C1C20]'
                    : 'text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-white font-medium'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#6E6E73] dark:text-[#A1A1AA]'
                  }`}
                />
                <span className="text-[11px]">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}