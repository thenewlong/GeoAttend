import React, { useMemo, useState, useEffect } from 'react';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'activity', label: 'Activity' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'profile', label: 'Profile' },
];

function formatMonthLabel(ymKey) {
  if (!ymKey || ymKey === 'all') return 'All Months';
  const [year, month] = ymKey.split('-').map(Number);
  if (!year || !month) return ymKey;
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function formatTime12(hhmm) {
  if (!hhmm) return '-';
  const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return String(hhmm);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

function MenuIcon({ className = 'w-4 h-4' }) {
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
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

function CloseIcon({ className = 'w-4 h-4' }) {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ArrowLeftIcon({ className = 'w-3.5 h-3.5' }) {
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
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function ArrowRightIcon({ className = 'w-3.5 h-3.5' }) {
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
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export default function EmployeeProfile({
  user,
  records = [],
  notifications = [],
  onLogout,
  onBackHome,
  onOpenAttendance,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [dismissedIds, setDismissedIds] = useState([]);

  const initial = (user?.name || 'U')[0].toUpperCase();
  const isStudent = String(user?.role || '').toLowerCase() === 'student';
  const memberLabel = isStudent ? 'Student' : 'Employee';
  const todayStr = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectCategory = (tabId) => {
    setActiveTab(tabId);
    setDrawerOpen(false);
  };

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      const dA = String(a.attendance_date || '').slice(0, 10);
      const dB = String(b.attendance_date || '').slice(0, 10);
      if (dA !== dB) return dB.localeCompare(dA);
      return String(b.check_in_time || '').localeCompare(String(a.check_in_time || ''));
    });
  }, [records]);

  const todayRecord = useMemo(
    () =>
      sortedRecords.find(
        (r) => String(r.attendance_date || '').slice(0, 10) === todayStr
      ) || null,
    [sortedRecords, todayStr]
  );

  // Build smart notifications (from props + attendance activity)
  const visibleNotifications = useMemo(() => {
    const items = [];

    if (Array.isArray(notifications)) {
      notifications.forEach((n, idx) => {
        const id = n.id ?? `prop-notif-${idx}`;
        items.push({
          id,
          title: n.title || 'Update',
          detail: n.message || n.detail || '',
          tone: n.tone || 'info',
        });
      });
    }

    if (todayRecord) {
      items.push({
        id: `today-${todayRecord.id || todayStr}`,
        title: `Today's Attendance Marked (${todayStr})`,
        detail: `Checked in at ${formatTime12(todayRecord.check_in_time)} · Ref: ${
          todayRecord.ref_code || '-'
        }`,
        tone: 'success',
      });
    } else {
      items.push({
        id: `pending-${todayStr}`,
        title: `Today's Check-In Pending (${todayStr})`,
        detail:
          'Mark your attendance within the campus geofence and active time window.',
        tone: 'warning',
      });
    }

    if (sortedRecords[0]) {
      const latest = sortedRecords[0];
      items.push({
        id: `latest-${latest.id || String(latest.attendance_date).slice(0, 10)}`,
        title: 'Latest Attendance Log Synced',
        detail: `${String(latest.attendance_date || '').slice(0, 10)} · ${
          latest.status || 'Present'
        } (${latest.distance_meters ?? '-'}m)`,
        tone: 'info',
      });
    }

    return items.filter((item) => !dismissedIds.includes(item.id));
  }, [notifications, sortedRecords, todayRecord, todayStr, dismissedIds]);

  const dismissNotification = (id) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const clearAllNotifications = () => {
    setDismissedIds(visibleNotifications.map((n) => n.id));
  };

  // Activity stream items
  const activityFeed = useMemo(() => {
    const events = [];

    if (!todayRecord) {
      events.push({
        id: `act-pending-${todayStr}`,
        badge: 'Pending',
        badgeStyle: 'bg-amber-50 text-amber-800 border-amber-200',
        title: `Attendance not marked for ${todayStr}`,
        meta: 'Campus Geofence & Live Face Check required',
        refCode: null,
      });
    }

    sortedRecords.forEach((rec, idx) => {
      const dateStr = String(rec.attendance_date || '').slice(0, 10);
      const isToday = dateStr === todayStr;
      events.push({
        id: rec.id || `act-${dateStr}-${idx}`,
        badge: rec.status || 'Present',
        badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        title: isToday ? `Checked in today (${dateStr})` : `Attendance verified on ${dateStr}`,
        meta: `Check-in: ${formatTime12(rec.check_in_time)} · Distance: ${
          rec.distance_meters ?? '-'
        }m`,
        refCode: rec.ref_code || null,
      });
    });

    return events;
  }, [sortedRecords, todayRecord, todayStr]);

  // Group records by YYYY-MM month
  const monthlyStats = useMemo(() => {
    const map = new Map();

    for (const rec of records) {
      const dateStr = String(rec.attendance_date || '').slice(0, 10);
      if (!dateStr) continue;
      const ym = dateStr.slice(0, 7);

      if (!map.has(ym)) {
        map.set(ym, {
          monthKey: ym,
          label: formatMonthLabel(ym),
          presentCount: 0,
          dates: [],
        });
      }

      const entry = map.get(ym);
      const isPresent = String(rec.status || 'Present').toLowerCase() !== 'absent';
      if (isPresent) {
        entry.presentCount += 1;
      }
      entry.dates.push(dateStr);
    }

    return Array.from(map.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  }, [records]);

  const filteredRecords = useMemo(() => {
    const list =
      selectedMonth === 'all'
        ? records
        : records.filter(
            (r) => String(r.attendance_date || '').slice(0, 7) === selectedMonth
          );

    return [...list].sort((a, b) => {
      const dA = String(a.attendance_date || '').slice(0, 10);
      const dB = String(b.attendance_date || '').slice(0, 10);
      if (dA !== dB) return dB.localeCompare(dA);
      return String(b.check_in_time || '').localeCompare(String(a.check_in_time || ''));
    });
  }, [records, selectedMonth]);

  const activeMonthPresentDays = useMemo(() => {
    return filteredRecords.filter(
      (r) => String(r.status || 'Present').toLowerCase() !== 'absent'
    ).length;
  }, [filteredRecords]);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 text-slate-900 antialiased">
      {/* Slide-out Navigation Drawer (Mobile + PC) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px] cursor-pointer"
          />
          <aside className="relative z-10 w-72 sm:w-80 max-w-[85vw] bg-[#FAFAFA] border-r border-slate-200 shadow-xl p-5 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-sm font-semibold">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {user?.name || memberLabel}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">
                      {memberLabel} · {user?.id || 'ID'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close drawer"
                  onClick={() => setDrawerOpen(false)}
                  className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-lg p-1.5 cursor-pointer transition-colors"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-1">
                  Sections
                </div>
                {PROFILE_TABS.map((t) => {
                  const isCurrent = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectCategory(t.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs sm:text-[13px] font-medium border flex items-center justify-between transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.id === 'notifications' && visibleNotifications.length > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                            isCurrent
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {visibleNotifications.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {typeof onOpenAttendance === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAttendance();
                  }}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs sm:text-[13px] py-2.5 px-4 rounded-lg shadow-2xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Mark Attendance</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4">
              {typeof onBackHome === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onBackHome();
                  }}
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs sm:text-[13px] py-2 px-4 rounded-lg border border-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Back to Home</span>
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="w-full bg-white hover:bg-rose-50 text-rose-600 font-medium text-xs sm:text-[13px] py-2 px-4 rounded-lg border border-rose-200 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Top Header + Clean Swiss/Linear Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MenuIcon className="w-4 h-4 text-slate-600" />
            <span>Menu</span>
          </button>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700">
              {memberLabel} Workspace · NIELIT Agartala
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-slate-950 mt-0.5">
              {PROFILE_TABS.find((t) => t.id === activeTab)?.label || 'My Profile'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PROFILE_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {t.label}
                {t.id === 'notifications' && visibleNotifications.length > 0
                  ? ` (${visibleNotifications.length})`
                  : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* CATEGORY 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="bg-white border border-slate-200/90 p-4 sm:p-5 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                {records.length}
              </div>
              <div className="text-xs text-slate-500 mt-1">Total Present</div>
            </div>

            <div className="bg-white border border-slate-200/90 p-4 sm:p-5 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-emerald-700">
                {monthlyStats.length}
              </div>
              <div className="text-xs text-slate-500 mt-1">Active Months</div>
            </div>

            <div className="bg-white border border-slate-200/90 p-4 sm:p-5 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="text-lg sm:text-xl font-semibold tracking-tight text-slate-950 flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    todayRecord ? 'bg-emerald-600' : 'bg-amber-400'
                  }`}
                />
                <span>{todayRecord ? 'Marked' : 'Pending'}</span>
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1">Today · {todayStr}</div>
            </div>

            <div className="bg-white border border-slate-200/90 p-4 sm:p-5 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                {visibleNotifications.length}
              </div>
              <div className="text-xs text-slate-500 mt-1">Active Alerts</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-lg sm:text-xl font-semibold">
                  {initial}
                </div>
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-semibold text-slate-950 truncate">
                    {user?.name || memberLabel}
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                    {user?.id || 'ID'} · {user?.dept || 'General'} ·{' '}
                    {user?.designation || memberLabel}
                  </div>
                  {user?.email && (
                    <div className="text-xs text-slate-400 mt-0.5 truncate">{user.email}</div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('attendance')}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-lg shadow-2xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Attendance Log</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-4 py-2 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                >
                  My Activity ({activityFeed.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-4 py-2 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                >
                  Profile Details
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                  Recent Activity &amp; Alert
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  Full feed →
                </button>
              </div>

              {activityFeed[0] ? (
                <div className="bg-slate-50/80 border border-slate-200/70 rounded-lg p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-slate-900">
                      {activityFeed[0].title}
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${activityFeed[0].badgeStyle}`}
                    >
                      {activityFeed[0].badge}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{activityFeed[0].meta}</div>
                  {activityFeed[0].refCode && (
                    <div className="text-[11px] font-mono text-slate-400">
                      Ref: {activityFeed[0].refCode}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 text-xs text-slate-500">
                  No activity recorded yet.
                </div>
              )}

              <div className="text-[11px] text-slate-400">
                Personal records &amp; alerts scoped to your {memberLabel.toLowerCase()} account.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORY 2: ATTENDANCE (MONTH-WISE + DATE-WISE) */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          {/* Month-wise Summary */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div>
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-950">
                  Month-wise Attendance Summary
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select a month card to filter date-wise attendance logs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className={`self-start sm:self-auto px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  selectedMonth === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                All Months ({records.length})
              </button>
            </div>

            {monthlyStats.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 text-xs sm:text-sm text-slate-500">
                Abhi koi attendance record available nahi hai.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {monthlyStats.map((m) => {
                  const isSelected = selectedMonth === m.monthKey;
                  return (
                    <button
                      key={m.monthKey}
                      type="button"
                      onClick={() => setSelectedMonth(isSelected ? 'all' : m.monthKey)}
                      className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/60 border-emerald-300 shadow-2xs'
                          : 'bg-slate-50/60 border-slate-200/80 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{m.label}</span>
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                          {m.presentCount} Present
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1.5">
                        {isSelected ? 'Showing filtered dates · Tap to reset' : 'Tap to filter dates'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Date-wise Attendance Log */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-950">
                  Date-wise Attendance ({formatMonthLabel(selectedMonth)})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Present days in view:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {activeMonthPresentDays}
                  </span>
                </p>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 text-xs sm:text-sm text-slate-500">
                Is selection ke liye koi date record nahi mila.
              </div>
            ) : (
              <>
                {/* Mobile View */}
                <div className="space-y-2.5 sm:hidden">
                  {filteredRecords.map((rec) => {
                    const dateStr = String(rec.attendance_date || '').slice(0, 10);
                    return (
                      <div
                        key={rec.id}
                        className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-mono font-semibold text-xs sm:text-sm text-slate-900">
                            {dateStr}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {formatTime12(rec.check_in_time)} · {rec.distance_meters ?? '-'}m
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5 truncate">
                            Ref: {rec.ref_code || '-'}
                          </div>
                        </div>
                        <span className="shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-medium px-2.5 py-1 rounded-full">
                          {rec.status || 'Present'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* PC / Tablet Table View */}
                <div className="hidden sm:block overflow-x-auto border border-slate-200/90 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200/90 text-slate-600 font-medium">
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Month</th>
                        <th className="py-2.5 px-4">Check-In Time</th>
                        <th className="py-2.5 px-4">Distance</th>
                        <th className="py-2.5 px-4">Ref Code</th>
                        <th className="py-2.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredRecords.map((rec) => {
                        const dateStr = String(rec.attendance_date || '').slice(0, 10);
                        return (
                          <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-2.5 px-4 font-mono font-medium text-slate-900">
                              {dateStr}
                            </td>
                            <td className="py-2.5 px-4 text-slate-600">
                              {formatMonthLabel(dateStr.slice(0, 7))}
                            </td>
                            <td className="py-2.5 px-4 text-slate-700">
                              {formatTime12(rec.check_in_time)}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-slate-700">
                              {rec.distance_meters ?? '-'} m
                            </td>
                            <td className="py-2.5 px-4 font-mono text-xs text-slate-500">
                              {rec.ref_code || '-'}
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                {rec.status || 'Present'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* CATEGORY 3: ACTIVITY TIMELINE */}
      {activeTab === 'activity' && (
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-950">
                My Attendance Activity
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Chronological view of your check-ins, reference codes, and geofence distance.
              </p>
            </div>
            <span className="bg-slate-50 text-slate-600 border border-slate-200 rounded-full px-2.5 py-0.5 text-xs font-mono">
              {activityFeed.length}
            </span>
          </div>

          {activityFeed.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 text-xs sm:text-sm text-slate-500">
              Abhi koi activity available nahi hai.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
              {activityFeed.map((act) => (
                <div
                  key={act.id}
                  className="p-4 bg-white hover:bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs sm:text-sm font-medium text-slate-900">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500">{act.meta}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {act.refCode && (
                      <span className="font-mono text-[11px] text-slate-500 bg-slate-50 border border-slate-200/80 rounded-md px-2 py-0.5">
                        {act.refCode}
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${act.badgeStyle}`}
                    >
                      {act.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CATEGORY 4: NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-slate-950">
                Notifications
              </h3>
              <span className="bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-2.5 py-0.5 text-xs font-mono">
                {visibleNotifications.length}
              </span>
            </div>
            {visibleNotifications.length > 0 && (
              <button
                type="button"
                onClick={clearAllNotifications}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {visibleNotifications.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 text-xs sm:text-sm text-slate-500">
              Koi nayi notification nahi hai.
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleNotifications.map((item) => {
                const badgeStyle =
                  item.tone === 'success'
                    ? 'bg-emerald-50/70 border-emerald-200/90 text-emerald-950'
                    : item.tone === 'warning'
                    ? 'bg-amber-50/70 border-amber-200/90 text-amber-950'
                    : 'bg-slate-50/80 border-slate-200/90 text-slate-900';

                return (
                  <div
                    key={item.id}
                    className={`${badgeStyle} border rounded-xl p-3.5 sm:p-4 flex items-start justify-between gap-3`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold">{item.title}</div>
                      {item.detail && (
                        <div className="text-xs text-slate-600 mt-0.5">{item.detail}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Dismiss notification"
                      onClick={() => dismissNotification(item.id)}
                      className="shrink-0 bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 rounded-md p-1 cursor-pointer transition-colors"
                    >
                      <CloseIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CATEGORY 5: PROFILE DETAILS */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-xl font-semibold">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl font-semibold text-slate-950 truncate">
                {user?.name || memberLabel}
              </div>
              <div className="text-xs sm:text-sm font-mono text-slate-500 mt-0.5 truncate">
                {user?.id || 'ID'} · {user?.designation || memberLabel}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">{user?.email || ''}</div>
            </div>
          </div>

          <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div>
              <span className="text-slate-400 text-xs block">Role</span>
              <span className="font-medium text-slate-900 mt-0.5 block">{memberLabel}</span>
            </div>
            <div>
              <span className="text-slate-400 text-xs block">Department</span>
              <span className="font-medium text-slate-900 mt-0.5 block">
                {user?.dept || 'General'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 text-xs block">Campus</span>
              <span className="font-medium text-slate-900 mt-0.5 block">NIELIT Agartala</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            {typeof onBackHome === 'function' && (
              <button
                type="button"
                onClick={onBackHome}
                className="bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs sm:text-sm px-4 py-2 rounded-lg border border-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="bg-white hover:bg-rose-50 text-rose-600 font-medium text-xs sm:text-sm px-4 py-2 rounded-lg border border-rose-200 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}