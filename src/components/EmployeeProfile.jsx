import React, { useMemo, useState, useEffect } from 'react';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'activity', label: 'Activity' },
  { id: 'notifications', label: 'Alerts' },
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
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [dismissedIds, setDismissedIds] = useState([]);
  const [tabTick, setTabTick] = useState(0);
  const [copiedId, setCopiedId] = useState(false);

  const initial = (user?.name || 'U')[0].toUpperCase();
  const isStudent = String(user?.role || '').toLowerCase() === 'student';
  const memberLabel = isStudent ? 'Student' : 'Employee';
  const todayStr = new Date().toISOString().slice(0, 10);
  const memberId = user?.employee_id || user?.id || 'ID-01';

  useEffect(() => {
    setTabTick((t) => t + 1);
  }, [activeTab]);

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
        title: `Attendance Marked (${todayStr})`,
        detail: `Checked in at ${formatTime12(todayRecord.check_in_time)} · Ref: ${
          todayRecord.ref_code || '-'
        }`,
        tone: 'success',
      });
    } else {
      items.push({
        id: `pending-${todayStr}`,
        title: `Check-In Pending (${todayStr})`,
        detail: 'Mark attendance within the NIELIT Agartala geofence and time window.',
        tone: 'warning',
      });
    }

    if (sortedRecords[0]) {
      const latest = sortedRecords[0];
      items.push({
        id: `latest-${latest.id || String(latest.attendance_date).slice(0, 10)}`,
        title: 'Latest Log Synced',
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

  const activityFeed = useMemo(() => {
    const events = [];

    if (!todayRecord) {
      events.push({
        id: `act-pending-${todayStr}`,
        badge: 'Pending',
        badgeStyle: 'bg-amber-50 text-amber-800 border-amber-200',
        title: `Attendance not marked for ${todayStr}`,
        meta: 'Campus GPS & Live Selfie check required',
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
        meta: `${formatTime12(rec.check_in_time)} · ${rec.distance_meters ?? '-'}m`,
        refCode: rec.ref_code || null,
      });
    });

    return events;
  }, [sortedRecords, todayRecord, todayStr]);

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
        });
      }

      const entry = map.get(ym);
      const isPresent = String(rec.status || 'Present').toLowerCase() !== 'absent';
      if (isPresent) entry.presentCount += 1;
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

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(String(memberId));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 bg-[#FAFAFA] text-[#1D1D1F] antialiased selection:bg-[#1D1D1F] selection:text-white">
      {/* Header + Clean Pill Tabs (No Menu Button) */}
      <div className="space-y-3.5 border-b border-black/[0.06] pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-2xl bg-white border-[1.5px] border-[#1D1D1F] shadow-[2px_2px_0px_#1D1D1F] flex items-center justify-center text-sm font-bold text-[#1D1D1F]">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-semibold truncate">
                {memberLabel} · NIELIT Agartala
              </div>
              <h2 className="text-lg sm:text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F] truncate">
                {user?.name || memberLabel}
              </h2>
            </div>
          </div>

          {typeof onBackHome === 'function' && (
            <button
              type="button"
              onClick={onBackHome}
              className="shrink-0 bg-white/90 hover:bg-white text-[#1D1D1F] border border-black/[0.08] rounded-full px-3.5 py-1.5 text-xs font-medium shadow-2xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          )}
        </div>

        {/* Smooth Horizontal Segmented Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {PROFILE_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#1D1D1F] text-white shadow-xs'
                    : 'bg-white/90 text-[#6E6E73] hover:text-[#1D1D1F] border border-black/[0.06]'
                }`}
              >
                {t.label}
                {t.id === 'notifications' && visibleNotifications.length > 0
                  ? ` · ${visibleNotifications.length}`
                  : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body with Smooth Transition Key */}
      <div
        key={`${activeTab}-${tabTick}`}
        className="transition-all duration-300 ease-out animate-[fadeIn_0.25s_ease-out]"
      >
        {/* 1. OVERVIEW (Clean & Focused — No Clutter) */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white/95 border border-black/[0.06] rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
                  Present Days
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] tabular-nums mt-1">
                  {records.length}
                </div>
              </div>

              <div className="bg-white/95 border border-black/[0.06] rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
                  Active Months
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-emerald-700 tabular-nums mt-1">
                  {monthlyStats.length}
                </div>
              </div>

              <div className="bg-white/95 border border-black/[0.06] rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
                  Today ({todayStr})
                </div>
                <div className="text-base sm:text-lg font-semibold text-[#1D1D1F] flex items-center gap-2 mt-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      todayRecord ? 'bg-emerald-600 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  <span>{todayRecord ? 'Marked' : 'Pending'}</span>
                </div>
              </div>

              <div className="bg-white/95 border border-black/[0.06] rounded-2xl p-4 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
                  Alerts
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] tabular-nums mt-1">
                  {visibleNotifications.length}
                </div>
              </div>
            </div>

            {/* Single Compact Action Strip */}
            <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                  {todayRecord
                    ? `Checked in at ${formatTime12(todayRecord.check_in_time)} · Ref ${
                        todayRecord.ref_code || '-'
                      }`
                    : 'Ready for today’s campus check-in'}
                </div>
                <div className="text-[11px] text-[#6E6E73]">
                  Switch tabs above to inspect monthly logs, activity, or account details.
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('attendance')}
                  className="bg-[#F5F5F7] hover:bg-black/[0.06] text-[#1D1D1F] text-xs font-medium px-3.5 py-2 rounded-full transition-colors cursor-pointer"
                >
                  Logs
                </button>
                {typeof onOpenAttendance === 'function' && !todayRecord && (
                  <button
                    type="button"
                    onClick={onOpenAttendance}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white border-[1.5px] border-[#1D1D1F] shadow-[2px_2px_0px_#1D1D1F] text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Check In</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. ATTENDANCE (MONTH FILTER + LOGS) */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  Months
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMonth('all')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedMonth === 'all'
                      ? 'bg-[#1D1D1F] text-white'
                      : 'bg-[#F5F5F7] text-[#424245] hover:bg-black/[0.06]'
                  }`}
                >
                  All ({records.length})
                </button>
              </div>

              {monthlyStats.length === 0 ? (
                <p className="text-xs text-[#6E6E73] py-2">No attendance records yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {monthlyStats.map((m) => {
                    const isSelected = selectedMonth === m.monthKey;
                    return (
                      <button
                        key={m.monthKey}
                        type="button"
                        onClick={() => setSelectedMonth(isSelected ? 'all' : m.monthKey)}
                        className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50/80 border-emerald-400 shadow-2xs'
                            : 'bg-[#FAFAFA] border-black/[0.06] hover:bg-white'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                          {m.label}
                        </div>
                        <div className="text-[11px] font-mono text-emerald-700 mt-1 tabular-nums">
                          {m.presentCount} Present
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.05] pb-3">
                <span className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                  {formatMonthLabel(selectedMonth)}
                </span>
                <span className="text-[11px] font-mono text-[#6E6E73] tabular-nums">
                  {activeMonthPresentDays} days
                </span>
              </div>

              {filteredRecords.length === 0 ? (
                <p className="text-xs text-[#6E6E73] py-2">No records for this filter.</p>
              ) : (
                <div className="divide-y divide-black/[0.05]">
                  {filteredRecords.map((rec) => {
                    const dateStr = String(rec.attendance_date || '').slice(0, 10);
                    return (
                      <div
                        key={rec.id}
                        className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                            {dateStr}
                          </div>
                          <div className="text-[11px] text-[#6E6E73] mt-0.5 truncate">
                            {formatTime12(rec.check_in_time)} · {rec.distance_meters ?? '-'}m ·{' '}
                            {rec.ref_code || '-'}
                          </div>
                        </div>
                        <span className="shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                          {rec.status || 'Present'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. ACTIVITY */}
        {activeTab === 'activity' && (
          <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between border-b border-black/[0.05] pb-3">
              <span className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                Recent Activity
              </span>
              <span className="text-[11px] font-mono text-[#6E6E73] tabular-nums">
                {activityFeed.length}
              </span>
            </div>

            {activityFeed.length === 0 ? (
              <p className="text-xs text-[#6E6E73] py-2">No recent activity.</p>
            ) : (
              <div className="space-y-2.5">
                {activityFeed.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-[#FAFAFA] border border-black/[0.06] rounded-xl p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-[#6E6E73]">{ev.meta}</div>
                      {ev.refCode && (
                        <div className="text-[10px] font-mono text-[#86868B]">
                          Ref: {ev.refCode}
                        </div>
                      )}
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${ev.badgeStyle}`}
                    >
                      {ev.badge}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. ALERTS / NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex items-center justify-between border-b border-black/[0.05] pb-3">
              <span className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                Notifications
              </span>
              {visibleNotifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllNotifications}
                  className="text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {visibleNotifications.length === 0 ? (
              <p className="text-xs text-[#6E6E73] py-3">All caught up — no active alerts.</p>
            ) : (
              <div className="space-y-2.5">
                {visibleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="bg-[#FAFAFA] border border-black/[0.06] rounded-xl p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                        {n.title}
                      </div>
                      {n.detail && (
                        <div className="text-[11px] text-[#6E6E73] leading-relaxed">
                          {n.detail}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissNotification(n.id)}
                      className="shrink-0 text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] bg-white border border-black/[0.08] rounded-full px-2.5 py-0.5 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. PROFILE DETAILS & SIGN OUT */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
                    Account ID
                  </div>
                  <div className="text-xs sm:text-sm font-mono font-semibold text-[#1D1D1F] mt-0.5">
                    {memberId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="bg-[#F5F5F7] hover:bg-black/[0.06] text-[#1D1D1F] text-xs font-medium px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                >
                  {copiedId ? 'Copied ✓' : 'Copy ID'}
                </button>
              </div>

              <div className="divide-y divide-black/[0.05] border-t border-black/[0.05] text-xs">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#6E6E73]">Name</span>
                  <span className="font-medium text-[#1D1D1F]">{user?.name || memberLabel}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#6E6E73]">Role</span>
                  <span className="font-mono font-medium text-emerald-700">{memberLabel}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#6E6E73]">Department</span>
                  <span className="font-medium text-[#1D1D1F]">{user?.dept || 'General'}</span>
                </div>
                {user?.email && (
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#6E6E73]">Email</span>
                    <span className="font-medium text-[#1D1D1F] truncate max-w-[65%]">
                      {user.email}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {typeof onLogout === 'function' && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full bg-white hover:bg-rose-50/70 text-rose-700 border-[1.5px] border-[#1D1D1F] shadow-[3px_3px_0px_#1D1D1F] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#1D1D1F] font-semibold text-xs sm:text-sm py-3 px-4 rounded-2xl transition-all cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}