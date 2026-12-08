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

function CameraIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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
  'Sick Leave',
  'Late Check-In',
  'Half Day',
  'Personal Work',
  'Official Duty',
];

const LEFT_NAV_ITEMS = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'leave', label: 'Requests', Icon: SparkleIcon },
];

const RIGHT_NAV_ITEMS = [
  { id: 'history', label: 'History', Icon: HistoryIcon },
  { id: 'profile', label: 'Profile', Icon: ProfileIcon },
];

const ALL_NAV_ITEMS = [...LEFT_NAV_ITEMS, ...RIGHT_NAV_ITEMS];

export default function EmployeeMobileApp({ user, onLogout }) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('ga_theme_mode') === 'dark';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'history' | 'leave' | 'profile' | 'mark'
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // Leave / Regularization States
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
      console.error('Failed to load requests:', err);
    } finally {
      setLoadingLeaves(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    loadMyLeaves();
  }, [loadDashboard, loadMyLeaves]);

  const handleGenerateLeaveDraft = async (e) => {
    if (e) e.preventDefault();
    if (!selectedTag && !keywords.trim()) {
      setLeaveFeedback({
        type: 'error',
        text: 'Select a reason tag or enter a short note first.',
      });
      return;
    }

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
        text: err?.message || 'Unable to generate draft right now. Please try again.',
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
        text: 'Request submitted to Admin.',
      });
      setLeaveDraft(null);
      setKeywords('');
      setSelectedTag('');
      loadMyLeaves();
    } catch (err) {
      setLeaveFeedback({
        type: 'error',
        text: err?.message || 'Could not submit request. Please try again.',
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

  const statusBadgeStyle = (status) => {
    const normalized = String(status || 'pending').toLowerCase();
    if (normalized.includes('approv')) {
      return 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border-emerald-600/20';
    }
    if (normalized.includes('reject') || normalized.includes('declin')) {
      return 'bg-rose-500/12 text-rose-800 dark:text-rose-300 border-rose-600/20';
    }
    return 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-600/20';
  };

  return (
    <div
      className={`min-h-screen bg-[#F4F5F7] dark:bg-[#101216] text-[#1E2229] dark:text-[#E6E8EC] antialiased selection:bg-[#1E2229] selection:text-white dark:selection:bg-emerald-500 dark:selection:text-slate-950 pb-28 md:pb-12 overflow-x-hidden transition-colors duration-300 ${
        darkMode ? 'dark' : ''
      }`}
    >
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-[#F4F5F7]/90 dark:bg-[#101216]/90 backdrop-blur-xl border-b border-slate-300/60 dark:border-white/[0.08] px-4 sm:px-6 py-3">
        <div className="max-w-md md:max-w-4xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 cursor-pointer min-w-0 group text-left"
          >
            <img
              src={brandLogo}
              alt="WorksyHQ Logo"
              className="h-8 w-auto max-w-[105px] object-contain rounded-lg shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="min-w-0 border-l border-slate-300/80 dark:border-white/[0.1] pl-2.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#5B6270] dark:text-[#9CA3AF] truncate">
                WorksyHQ
              </div>
              <div className="text-xs sm:text-[13px] font-medium text-[#1E2229] dark:text-[#E6E8EC] truncate">
                {firstName}
              </div>
            </div>
          </button>

          {/* Desktop Navigation with Center Camera Trigger */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-full px-2 py-1 shadow-2xs"
          >
            {LEFT_NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1E2229] dark:bg-[#E6E8EC] text-[#F9FAFB] dark:text-[#101216]'
                      : 'text-[#5B6270] dark:text-[#9CA3AF] hover:text-[#1E2229] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setActiveTab('mark')}
              aria-label="Mark attendance camera"
              title="Mark Attendance"
              className={`mx-1 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                activeTab === 'mark'
                  ? 'bg-emerald-700 text-white ring-2 ring-emerald-500/40'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
              }`}
            >
              <CameraIcon className="w-4 h-4" />
            </button>

            {RIGHT_NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1E2229] dark:bg-[#E6E8EC] text-[#F9FAFB] dark:text-[#101216]'
                      : 'text-[#5B6270] dark:text-[#9CA3AF] hover:text-[#1E2229] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {/* Light / Dark Toggle */}
            <div
              role="group"
              aria-label="Theme mode"
              className="inline-flex items-center p-0.5 rounded-full bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.1]"
            >
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                aria-label="Light mode"
                title="Light Mode"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  !darkMode
                    ? 'bg-[#1E2229] text-[#F9FAFB]'
                    : 'text-[#9CA3AF] hover:text-white'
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
                    ? 'bg-[#E6E8EC] text-[#101216]'
                    : 'text-[#5B6270] hover:text-[#1E2229]'
                }`}
              >
                <MoonIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Account Menu */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account menu"
                className="w-9 h-9 rounded-full bg-[#F9FAFB] dark:bg-[#171A20] hover:bg-slate-200/70 dark:hover:bg-[#20242C] border border-slate-200/90 dark:border-white/[0.1] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
              >
                <span className="w-3.5 h-[1.5px] bg-[#1E2229] dark:bg-[#E6E8EC] block rounded-full" />
                <span className="w-3.5 h-[1.5px] bg-[#1E2229] dark:bg-[#E6E8EC] block rounded-full" />
                <span className="w-3.5 h-[1.5px] bg-[#1E2229] dark:bg-[#E6E8EC] block rounded-full" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-[#F9FAFB]/95 dark:bg-[#171A20]/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/[0.1] rounded-2xl shadow-lg p-1.5 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveTab('leave');
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-[#1E2229] dark:text-[#E6E8EC] rounded-xl hover:bg-slate-200/60 dark:hover:bg-[#20242C] cursor-pointer"
                  >
                    Requests &amp; Leave
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveTab('profile');
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-[#1E2229] dark:text-[#E6E8EC] rounded-xl hover:bg-slate-200/60 dark:hover:bg-[#20242C] cursor-pointer"
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 rounded-xl hover:bg-rose-500/10 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-md md:max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* MARK ATTENDANCE SCREEN */}
        {activeTab === 'mark' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="bg-[#F9FAFB] dark:bg-[#171A20] hover:bg-slate-200/70 dark:hover:bg-[#20242C] text-[#1E2229] dark:text-[#E6E8EC] border border-slate-200/90 dark:border-white/[0.1] rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-all"
            >
              Back to Home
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
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-full px-3 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#5B6270] dark:text-[#9CA3AF]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                <span>Workspace</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-tight text-[#1E2229] dark:text-[#F3F4F6]">
                {greeting},{' '}
                <span className="text-emerald-700 dark:text-emerald-400">{firstName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF] leading-relaxed">
                Check-in status, attendance rules, and quick actions.
              </p>
            </div>

            {/* Hero Status Card */}
            <div className="rounded-3xl p-5 sm:p-6 bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] shadow-2xs">
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full border flex items-center justify-center text-base font-bold shrink-0 ${
                    todayRecord
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-200/70 dark:bg-[#222630] text-[#1E2229] dark:text-[#E6E8EC] border-slate-300/70 dark:border-white/[0.1]'
                  }`}
                >
                  {todayRecord ? '✓' : '•'}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider font-semibold ${
                        todayRecord
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[#5B6270] dark:text-[#9CA3AF]'
                      }`}
                    >
                      {todayRecord ? 'Checked In' : 'Not Checked In'}
                    </span>
                    <span className="text-[11px] font-mono text-[#6E7685] dark:text-[#8E95A2]">
                      {currentTime}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#1E2229] dark:text-[#F3F4F6] mt-0.5">
                    {todayRecord ? "You're checked in today" : 'Mark your attendance today'}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#5B6270] dark:text-[#9CA3AF] mt-1 flex items-center gap-1.5 truncate">
                    <PinIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">
                      {todayRecord
                        ? `Recorded at ${formatTime12(todayRecord.check_in_time)} · ${todayRecord.distance_meters}m`
                        : 'Tap the center camera icon below to check in'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Secondary Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('leave')}
                className="w-full bg-[#1E2229] dark:bg-[#E6E8EC] hover:bg-[#2D333D] dark:hover:bg-white text-[#F9FAFB] dark:text-[#101216] font-medium text-xs sm:text-[13px] py-3.5 px-4 rounded-full flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <SparkleIcon className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-700 shrink-0" />
                <span>Leave &amp; Regularization</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="w-full bg-[#F9FAFB] dark:bg-[#171A20] hover:bg-slate-200/70 dark:hover:bg-[#20242C] text-[#1E2229] dark:text-[#E6E8EC] font-medium text-xs sm:text-[13px] py-3.5 px-4 rounded-full border border-slate-200/90 dark:border-white/[0.1] flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <HistoryIcon className="w-3.5 h-3.5 text-[#5B6270] dark:text-[#9CA3AF] shrink-0" />
                <span>Attendance History</span>
              </button>
            </div>

            {/* Policy Summary */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-semibold tracking-tight text-[#1E2229] dark:text-[#F3F4F6]">
                  Today&apos;s policy
                </h3>
                <span className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-full px-3 py-1 text-[11px] font-mono text-[#5B6270] dark:text-[#9CA3AF] flex items-center gap-1.5">
                  <CalendarIcon className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                  <span>{formattedDate}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 sm:p-5">
                  <div className="text-xs text-[#5B6270] dark:text-[#9CA3AF] flex items-center gap-1.5">
                    <ClockIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>Check-In Window</span>
                  </div>
                  <div className="font-mono font-semibold text-xs sm:text-sm text-[#1E2229] dark:text-[#F3F4F6] mt-2">
                    {formatTime12(policy.window_start)} – {formatTime12(policy.window_end)}
                  </div>
                </div>

                <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 sm:p-5">
                  <div className="text-xs text-[#5B6270] dark:text-[#9CA3AF] flex items-center gap-1.5">
                    <PinIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>Allowed Radius</span>
                  </div>
                  <div className="font-mono font-semibold text-xs sm:text-sm text-[#1E2229] dark:text-[#F3F4F6] mt-2 flex items-center justify-between">
                    <span>{policy.radius_meters} m</span>
                    <span className="text-[11px] font-sans font-medium text-emerald-700 dark:text-emerald-400">
                      {todayRecord ? 'Present' : 'Ready'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-semibold tracking-tight text-[#1E2229] dark:text-[#F3F4F6]">
                  Recent activity
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              {loading ? (
                <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF]">
                  Loading activity...
                </div>
              ) : (
                <div className="space-y-2.5">
                  {!todayRecord && (
                    <div
                      onClick={() => setActiveTab('mark')}
                      className="bg-[#F9FAFB] dark:bg-[#171A20] hover:bg-slate-200/50 dark:hover:bg-[#20242C] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-[#1E2229] dark:text-[#F3F4F6]">
                            Attendance pending today
                          </div>
                          <div className="text-[11px] sm:text-xs text-[#5B6270] dark:text-[#9CA3AF] mt-0.5">
                            Tap to check in · {currentTime}
                          </div>
                        </div>
                      </div>
                      <span className="text-[#6E7685] dark:text-[#8E95A2] text-sm">›</span>
                    </div>
                  )}

                  {records.slice(0, 3).map((rec) => (
                    <div
                      key={rec.id}
                      onClick={() => setActiveTab('history')}
                      className="bg-[#F9FAFB] dark:bg-[#171A20] hover:bg-slate-200/50 dark:hover:bg-[#20242C] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                        <div>
                          <div className="font-medium text-xs sm:text-sm text-[#1E2229] dark:text-[#F3F4F6]">
                            {String(rec.attendance_date).slice(0, 10) ===
                            now.toISOString().slice(0, 10)
                              ? 'Checked in today'
                              : `Check-in (${String(rec.attendance_date).slice(0, 10)})`}
                          </div>
                          <div className="text-[11px] sm:text-xs text-[#5B6270] dark:text-[#9CA3AF] mt-0.5">
                            {formatTime12(rec.check_in_time)} · {rec.distance_meters}m
                          </div>
                        </div>
                      </div>
                      <span className="text-[#6E7685] dark:text-[#8E95A2] text-sm">›</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl px-4 py-3.5 text-xs sm:text-[13px] text-[#4B5260] dark:text-[#B4BAC5] flex items-center gap-2.5">
                <ShieldIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>Location and camera are used only during active check-in.</span>
              </div>
            </div>
          </div>
        )}

        {/* LEAVE & REGULARIZATION REQUESTS TAB */}
        {activeTab === 'leave' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-300/70 dark:border-white/[0.08] pb-3.5">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Smart Request Assistant
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1E2229] dark:text-[#F3F4F6] mt-0.5">
                  Leave &amp; Regularization
                </h2>
                <p className="text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF] mt-0.5">
                  Pick a reason tag or type a brief note to generate a ready-to-send request.
                </p>
              </div>
            </div>

            {/* Composer Card */}
            <form
              onSubmit={handleGenerateLeaveDraft}
              className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-3xl p-4 sm:p-6 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap gap-2">
                {QUICK_LEAVE_TAGS.map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(active ? '' : tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#1E2229] dark:bg-[#E6E8EC] text-[#F9FAFB] dark:text-[#101216] border-[#1E2229] dark:border-[#E6E8EC]'
                          : 'bg-slate-100/90 dark:bg-[#20242C] text-[#4B5260] dark:text-[#B4BAC5] border-slate-200/90 dark:border-white/[0.08] hover:border-slate-300'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#4B5260] dark:text-[#B4BAC5]">
                  Brief Note / Dates / Details
                </label>
                <textarea
                  rows={3}
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="e.g. fever today, need leave for 1 day or missed check-in at 9:45 AM..."
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#111317] border border-slate-200/90 dark:border-white/[0.1] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E2229] dark:text-[#E6E8EC] placeholder:text-[#7C8494] dark:placeholder:text-[#717886] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>

              {leaveFeedback.text && (
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] font-medium border ${
                    leaveFeedback.type === 'success'
                      ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border-emerald-600/20'
                      : 'bg-rose-500/12 text-rose-800 dark:text-rose-300 border-rose-600/20'
                  }`}
                >
                  {leaveFeedback.text}
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  disabled={generatingDraft}
                  className="bg-[#1E2229] dark:bg-[#E6E8EC] hover:bg-[#2D333D] dark:hover:bg-white disabled:opacity-60 text-[#F9FAFB] dark:text-[#101216] text-xs sm:text-[13px] font-medium px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <SparkleIcon className="w-3.5 h-3.5" />
                  <span>{generatingDraft ? 'Generating Draft...' : 'Generate Draft'}</span>
                </button>
              </div>
            </form>

            {/* Draft Preview Card */}
            {leaveDraft && (
              <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-emerald-600/25 dark:border-emerald-500/25 rounded-3xl p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                    Draft Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => setLeaveDraft(null)}
                    className="text-xs text-[#5B6270] dark:text-[#9CA3AF] hover:underline cursor-pointer"
                  >
                    Discard
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5B6270] dark:text-[#9CA3AF] mb-1">
                      Request Type
                    </label>
                    <input
                      type="text"
                      value={leaveDraft.request_type || ''}
                      onChange={(e) =>
                        setLeaveDraft({ ...leaveDraft, request_type: e.target.value })
                      }
                      className="w-full rounded-xl bg-white/80 dark:bg-[#111317] border border-slate-200/90 dark:border-white/[0.1] px-3 py-2 text-xs sm:text-sm text-[#1E2229] dark:text-[#E6E8EC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5B6270] dark:text-[#9CA3AF] mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={leaveDraft.subject || ''}
                      onChange={(e) => setLeaveDraft({ ...leaveDraft, subject: e.target.value })}
                      className="w-full rounded-xl bg-white/80 dark:bg-[#111317] border border-slate-200/90 dark:border-white/[0.1] px-3 py-2 text-xs sm:text-sm text-[#1E2229] dark:text-[#E6E8EC]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5B6270] dark:text-[#9CA3AF] mb-1">
                      From Date
                    </label>
                    <input
                      type="date"
                      value={leaveDraft.from_date || ''}
                      onChange={(e) =>
                        setLeaveDraft({ ...leaveDraft, from_date: e.target.value })
                      }
                      className="w-full rounded-xl bg-white/80 dark:bg-[#111317] border border-slate-200/90 dark:border-white/[0.1] px-3 py-2 text-xs sm:text-sm text-[#1E2229] dark:text-[#E6E8EC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5B6270] dark:text-[#9CA3AF] mb-1">
                      To Date
                    </label>
                    <input
                      type="date"
                      value={leaveDraft.to_date || ''}
                      onChange={(e) => setLeaveDraft({ ...leaveDraft, to_date: e.target.value })}
                      className="w-full rounded-xl bg-white/80 dark:bg-[#111317] border border-slate-200/90 dark:border-white/[0.1] px-3 py-2 text-xs sm:text-sm text-[#1E2229] dark:text-[#E6E8EC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#5B6270] dark:text-[#9CA3AF] mb-1">
                    Reason / Message
                  </label>
                  <textarea
                    rows={3}
                    value={leaveDraft.reason || ''}
                    onChange={(e) => setLeaveDraft({ ...leaveDraft, reason: e.target.value })}
                    className="w-full rounded-xl bg-white/80 dark:bg-[#111317] border border-slate-200/90 dark:border-white/[0.1] px-3 py-2 text-xs sm:text-sm text-[#1E2229] dark:text-[#E6E8EC]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={submittingLeave}
                    onClick={handleSubmitLeaveToAdmin}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-[13px] font-medium px-5 py-2.5 rounded-full cursor-pointer transition-all"
                  >
                    {submittingLeave ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </div>
            )}

            {/* Submitted Requests List */}
            <div className="space-y-3">
              <h3 className="text-sm sm:text-base font-semibold tracking-tight text-[#1E2229] dark:text-[#F3F4F6]">
                My Requests
              </h3>

              {loadingLeaves ? (
                <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF]">
                  Loading requests...
                </div>
              ) : myLeaves.length === 0 ? (
                <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF]">
                  No leave or regularization requests submitted yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myLeaves.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs sm:text-sm text-[#1E2229] dark:text-[#F3F4F6]">
                          {item.subject || item.request_type || 'Request'}
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full border font-semibold ${statusBadgeStyle(
                            item.status
                          )}`}
                        >
                          {item.status || 'Pending'}
                        </span>
                      </div>
                      <div className="text-[11px] sm:text-xs font-mono text-[#5B6270] dark:text-[#9CA3AF]">
                        {item.request_type} · {String(item.from_date || '').slice(0, 10)} →{' '}
                        {String(item.to_date || '').slice(0, 10)}
                      </div>
                      {item.reason && (
                        <p className="text-xs sm:text-[13px] text-[#4B5260] dark:text-[#B4BAC5] pt-0.5 leading-relaxed">
                          {item.reason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="border-b border-slate-300/70 dark:border-white/[0.08] pb-3.5">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1E2229] dark:text-[#F3F4F6]">
                Attendance History
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF] mt-0.5">
                Your recent verified check-ins and distance logs.
              </p>
            </div>

            {loading ? (
              <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF]">
                Loading history...
              </div>
            ) : records.length === 0 ? (
              <div className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 text-xs sm:text-sm text-[#5B6270] dark:text-[#9CA3AF]">
                No attendance records found yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {records.map((rec) => (
                  <div
                    key={rec.id}
                    className="bg-[#F9FAFB] dark:bg-[#171A20] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {rec.selfie_url ? (
                        <img
                          src={rec.selfie_url}
                          alt="Selfie"
                          className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-white/[0.1] shrink-0"
                        />
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-medium text-xs sm:text-sm text-[#1E2229] dark:text-[#F3F4F6] truncate">
                          {String(rec.attendance_date).slice(0, 10)} · {formatTime12(rec.check_in_time)}
                        </div>
                        <div className="text-[11px] sm:text-xs font-mono text-[#5B6270] dark:text-[#9CA3AF] mt-0.5 truncate">
                          {rec.ref_code} · {rec.distance_meters}m
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                      {rec.status || 'Present'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && <EmployeeProfile user={user} onLogout={onLogout} />}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#F4F5F7]/92 dark:bg-[#101216]/92 backdrop-blur-xl border-t border-slate-300/70 dark:border-white/[0.08] px-3 py-2"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 items-center gap-1">
          {ALL_NAV_ITEMS.slice(0, 2).map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1E2229] dark:text-[#F3F4F6] font-semibold'
                    : 'text-[#5B6270] dark:text-[#9CA3AF]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{label}</span>
              </button>
            );
          })}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setActiveTab('mark')}
              aria-label="Mark attendance camera"
              className={`w-12 h-12 -mt-5 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer ${
                activeTab === 'mark'
                  ? 'bg-emerald-700 text-white ring-4 ring-emerald-500/25'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <CameraIcon className="w-5 h-5" />
            </button>
          </div>

          {ALL_NAV_ITEMS.slice(2).map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1E2229] dark:text-[#F3F4F6] font-semibold'
                    : 'text-[#5B6270] dark:text-[#9CA3AF]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}