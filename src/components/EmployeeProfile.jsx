import React, { useMemo, useState, useEffect } from 'react';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'attendance', label: 'Attendance' },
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

    const sortedRecs = [...records].sort((a, b) => {
      const dA = String(a.attendance_date || '').slice(0, 10);
      const dB = String(b.attendance_date || '').slice(0, 10);
      if (dA !== dB) return dB.localeCompare(dA);
      return String(b.check_in_time || '').localeCompare(String(a.check_in_time || ''));
    });

    const todayRecord = sortedRecs.find(
      (r) => String(r.attendance_date || '').slice(0, 10) === todayStr
    );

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
        detail: 'Mark your attendance within the campus geofence and active time window.',
        tone: 'warning',
      });
    }

    if (sortedRecs[0]) {
      const latest = sortedRecs[0];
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
  }, [notifications, records, todayStr, dismissedIds]);

  const dismissNotification = (id) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const clearAllNotifications = () => {
    setDismissedIds(visibleNotifications.map((n) => n.id));
  };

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

  const todayMarked = useMemo(
    () => records.some((r) => String(r.attendance_date || '').slice(0, 10) === todayStr),
    [records, todayStr]
  );

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 text-[#191D19]">
      {/* Slide-out Navigation Drawer (Mobile + PC) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#191D19]/45 cursor-pointer"
          />
          <aside className="relative z-10 w-72 sm:w-80 max-w-[85vw] bg-[#F8F8F3] border-r-2 border-[#191D19] shadow-[6px_0_0_#191D19] p-5 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b-2 border-[#191D19] pb-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-[#FFD84D] border-2 border-[#191D19] flex items-center justify-center text-base font-black">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black truncate">{user?.name || memberLabel}</div>
                    <div className="text-[11px] font-bold text-[#5E645D] truncate">
                      {memberLabel} • {user?.id || 'ID'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="bg-white hover:bg-[#F2F4EC] border-2 border-[#191D19] rounded-xl px-2.5 py-1 text-xs font-black cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5E645D]">
                  Categories
                </div>
                {PROFILE_TABS.map((t) => {
                  const isCurrent = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectCategory(t.id)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 border-[#191D19] flex items-center justify-between transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#6B8A63] text-white shadow-[3px_3px_0_#191D19]'
                          : 'bg-white text-[#191D19] hover:bg-[#E8EFE4]'
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.id === 'notifications' && visibleNotifications.length > 0 && (
                        <span className="bg-[#FFD84D] text-[#191D19] border border-[#191D19] rounded-md px-2 py-0.5 text-[11px] font-black">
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
                  className="w-full bg-[#FFD84D] hover:bg-[#F5CC36] text-[#191D19] font-extrabold text-xs sm:text-sm py-2.5 px-4 rounded-xl border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                >
                  Mark Attendance →
                </button>
              )}
            </div>

            <div className="space-y-2.5 border-t-2 border-[#191D19] pt-4">
              {typeof onBackHome === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onBackHome();
                  }}
                  className="w-full bg-white hover:bg-[#F2F4EC] text-[#191D19] font-extrabold text-xs sm:text-sm py-2.5 px-4 rounded-xl border-2 border-[#191D19] cursor-pointer"
                >
                  ← Back to Home
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="w-full bg-[#E4572E] hover:bg-[#CF4B24] text-white font-extrabold text-xs sm:text-sm py-2.5 px-4 rounded-xl border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Top Header + Admin-Style Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#191D19] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="bg-white hover:bg-[#F2F4EC] border-2 border-[#191D19] rounded-xl px-3 py-2 text-xs sm:text-sm font-black shadow-[3px_3px_0_#191D19] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
          >
            ☰ Menu
          </button>
          <div>
            <span className="inline-block bg-[#E8EFE4] border border-[#191D19] rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#3B5235]">
              {memberLabel} Workspace
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
              {PROFILE_TABS.find((t) => t.id === activeTab)?.label || 'My Profile'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PROFILE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase border-2 border-[#191D19] transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#6B8A63] text-white shadow-[3px_3px_0_#191D19]'
                  : 'bg-white text-[#191D19] hover:bg-[#F2F4EC] shadow-[2px_2px_0_#191D19]'
              }`}
            >
              {t.label}
              {t.id === 'notifications' && visibleNotifications.length > 0
                ? ` (${visibleNotifications.length})`
                : ''}
            </button>
          ))}
        </div>
      </div>

      {/* CATEGORY 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border-2 border-[#191D19] p-4 sm:p-5 rounded-2xl shadow-[4px_4px_0_#191D19]">
              <div className="text-2xl sm:text-3xl font-black text-[#191D19]">{records.length}</div>
              <div className="text-xs font-bold text-[#4A5049] mt-1">Total Present</div>
            </div>
            <div className="bg-[#E8EFE4] border-2 border-[#191D19] p-4 sm:p-5 rounded-2xl shadow-[4px_4px_0_#191D19]">
              <div className="text-2xl sm:text-3xl font-black text-[#283B24]">
                {monthlyStats.length}
              </div>
              <div className="text-xs font-bold text-[#283B24] mt-1">Active Months</div>
            </div>
            <div className="bg-[#FFD84D] border-2 border-[#191D19] p-4 sm:p-5 rounded-2xl shadow-[4px_4px_0_#191D19]">
              <div className="text-xl sm:text-2xl font-black text-[#191D19]">
                {todayMarked ? 'Marked' : 'Pending'}
              </div>
              <div className="text-xs font-bold text-[#191D19] mt-1">Today ({todayStr})</div>
            </div>
            <div className="bg-white border-2 border-[#191D19] p-4 sm:p-5 rounded-2xl shadow-[4px_4px_0_#191D19]">
              <div className="text-2xl sm:text-3xl font-black text-[#191D19]">
                {visibleNotifications.length}
              </div>
              <div className="text-xs font-bold text-[#4A5049] mt-1">Alerts</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <div className="lg:col-span-6 bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_#191D19] flex flex-col justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 shrink-0 rounded-full bg-[#FFD84D] border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] flex items-center justify-center text-xl font-black">
                  {initial}
                </div>
                <div className="min-w-0">
                  <div className="text-lg sm:text-xl font-black truncate">
                    {user?.name || memberLabel}
                  </div>
                  <div className="text-xs font-bold text-[#5E645D] mt-0.5 truncate">
                    {user?.id || 'ID'} • {user?.dept || 'General'} •{' '}
                    {user?.designation || memberLabel}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('attendance')}
                  className="bg-[#6B8A63] hover:bg-[#5B7854] text-white text-xs font-extrabold px-4 py-2.5 rounded-xl border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] cursor-pointer"
                >
                  Open Attendance Log →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="bg-[#F8F8F3] hover:bg-[#E8EFE4] text-[#191D19] text-xs font-extrabold px-4 py-2.5 rounded-xl border-2 border-[#191D19] shadow-[2px_2px_0_#191D19] cursor-pointer"
                >
                  View Full Profile
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_#191D19] flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-black">Latest Alert</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('notifications')}
                  className="text-xs font-extrabold underline cursor-pointer"
                >
                  View All ({visibleNotifications.length})
                </button>
              </div>

              {visibleNotifications[0] ? (
                <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-3.5">
                  <div className="text-xs sm:text-sm font-black">{visibleNotifications[0].title}</div>
                  {visibleNotifications[0].detail && (
                    <div className="text-xs font-semibold text-[#4A5049] mt-1">
                      {visibleNotifications[0].detail}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-3.5 text-xs font-bold text-[#5E645D]">
                  No new alerts.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CATEGORY 2: ATTENDANCE (MONTH-WISE + DATE-WISE) */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          {/* Month-wise Summary */}
          <div className="bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_#191D19] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base sm:text-xl font-black tracking-tight">
                Month-wise Attendance Summary
              </h3>
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className={`self-start sm:self-auto px-3.5 py-1.5 rounded-xl border-2 border-[#191D19] text-xs font-extrabold shadow-[2px_2px_0_#191D19] cursor-pointer ${
                  selectedMonth === 'all' ? 'bg-[#6B8A63] text-white' : 'bg-[#F8F8F3] text-[#191D19]'
                }`}
              >
                All Months ({records.length})
              </button>
            </div>

            {monthlyStats.length === 0 ? (
              <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-4 text-xs sm:text-sm font-bold text-[#5E645D]">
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
                      className={`text-left rounded-xl border-2 border-[#191D19] p-3.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8EFE4] shadow-[3px_3px_0_#191D19]'
                          : 'bg-[#F8F8F3] hover:bg-[#E8EFE4]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black">{m.label}</span>
                        <span className="bg-[#6B8A63] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg border border-[#191D19]">
                          {m.presentCount} Present
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-[#5E645D] mt-1.5">
                        Tap to {isSelected ? 'show all months' : 'filter dates'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Date-wise Attendance Log */}
          <div className="bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_#191D19] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-xl font-black tracking-tight">
                  Date-wise Attendance ({formatMonthLabel(selectedMonth)})
                </h3>
                <p className="text-xs text-[#5E645D] font-bold mt-0.5">
                  Present days in view:{' '}
                  <span className="text-[#191D19] font-black">{activeMonthPresentDays}</span>
                </p>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-4 text-xs sm:text-sm font-bold text-[#5E645D]">
                Is selection ke liye koi date record nahi mila.
              </div>
            ) : (
              <>
                <div className="space-y-3 sm:hidden">
                  {filteredRecords.map((rec) => {
                    const dateStr = String(rec.attendance_date || '').slice(0, 10);
                    return (
                      <div
                        key={rec.id}
                        className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-black text-sm">{dateStr}</div>
                          <div className="text-xs font-semibold text-[#5E645D] mt-0.5">
                            {formatTime12(rec.check_in_time)} • {rec.distance_meters ?? '-'}m
                          </div>
                          <div className="text-[11px] font-bold text-[#4A5049] mt-0.5 truncate">
                            Ref: {rec.ref_code || '-'}
                          </div>
                        </div>
                        <span className="shrink-0 bg-[#6B8A63] text-white text-xs font-extrabold px-2.5 py-1 rounded-lg border border-[#191D19]">
                          {rec.status || 'Present'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden sm:block overflow-x-auto border-2 border-[#191D19] rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#E8EFE4] border-b-2 border-[#191D19] font-black">
                        <th className="py-2.5 px-3.5">Date</th>
                        <th className="py-2.5 px-3.5">Month</th>
                        <th className="py-2.5 px-3.5">Check-In Time</th>
                        <th className="py-2.5 px-3.5">Distance</th>
                        <th className="py-2.5 px-3.5">Ref Code</th>
                        <th className="py-2.5 px-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EFE4] bg-white">
                      {filteredRecords.map((rec) => {
                        const dateStr = String(rec.attendance_date || '').slice(0, 10);
                        return (
                          <tr key={rec.id} className="hover:bg-[#F8F8F3]">
                            <td className="py-2.5 px-3.5 font-extrabold">{dateStr}</td>
                            <td className="py-2.5 px-3.5 font-bold text-[#5E645D]">
                              {formatMonthLabel(dateStr.slice(0, 7))}
                            </td>
                            <td className="py-2.5 px-3.5 font-bold">
                              {formatTime12(rec.check_in_time)}
                            </td>
                            <td className="py-2.5 px-3.5 font-bold">
                              {rec.distance_meters ?? '-'} m
                            </td>
                            <td className="py-2.5 px-3.5 font-mono font-bold text-xs">
                              {rec.ref_code || '-'}
                            </td>
                            <td className="py-2.5 px-3.5">
                              <span className="bg-[#6B8A63] text-white text-xs font-extrabold px-2.5 py-0.5 rounded-lg border border-[#191D19]">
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

      {/* CATEGORY 3: NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_#191D19] space-y-4">
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#191D19] pb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-xl font-black tracking-tight">Notifications</h3>
              <span className="bg-[#FFD84D] border-2 border-[#191D19] rounded-lg px-2 py-0.5 text-xs font-black">
                {visibleNotifications.length}
              </span>
            </div>
            {visibleNotifications.length > 0 && (
              <button
                type="button"
                onClick={clearAllNotifications}
                className="bg-[#F8F8F3] hover:bg-[#E8EFE4] border-2 border-[#191D19] rounded-xl px-3 py-1 text-xs font-extrabold shadow-[2px_2px_0_#191D19] cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {visibleNotifications.length === 0 ? (
            <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-4 text-xs sm:text-sm font-bold text-[#5E645D]">
              Koi nayi notification nahi hai.
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleNotifications.map((item) => {
                const badgeBg =
                  item.tone === 'success'
                    ? 'bg-[#E8EFE4] text-[#283B24]'
                    : item.tone === 'warning'
                    ? 'bg-[#FFD84D] text-[#191D19]'
                    : 'bg-[#F8F8F3] text-[#191D19]';

                return (
                  <div
                    key={item.id}
                    className={`${badgeBg} border-2 border-[#191D19] rounded-xl p-3.5 sm:p-4 flex items-start justify-between gap-3`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black">{item.title}</div>
                      {item.detail && (
                        <div className="text-xs font-semibold text-[#3C423B] mt-0.5">
                          {item.detail}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Dismiss notification"
                      onClick={() => dismissNotification(item.id)}
                      className="shrink-0 bg-white hover:bg-[#F2F4EC] border border-[#191D19] rounded-lg px-2 py-0.5 text-[11px] font-black cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CATEGORY 4: PROFILE DETAILS */}
      {activeTab === 'profile' && (
        <div className="bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0_#191D19] space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 shrink-0 rounded-full bg-[#FFD84D] border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] flex items-center justify-center text-2xl font-black">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-black truncate">
                {user?.name || memberLabel}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#5E645D] mt-0.5 truncate">
                {user?.id || 'ID'} • {user?.designation || memberLabel}
              </div>
              <div className="text-xs font-semibold text-[#5E645D] mt-0.5 truncate">
                {user?.email || ''}
              </div>
            </div>
          </div>

          <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div>
              <span className="text-[#5E645D] font-bold block">Role</span>
              <span className="font-black">{memberLabel}</span>
            </div>
            <div>
              <span className="text-[#5E645D] font-bold block">Department</span>
              <span className="font-black">{user?.dept || 'General'}</span>
            </div>
            <div>
              <span className="text-[#5E645D] font-bold block">Campus</span>
              <span className="font-black">NIELIT Agartala</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {typeof onBackHome === 'function' && (
              <button
                type="button"
                onClick={onBackHome}
                className="bg-white hover:bg-[#F2F4EC] text-[#191D19] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl border-2 border-[#191D19] shadow-[2px_2px_0_#191D19] cursor-pointer"
              >
                ← Back to Home
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="bg-[#E4572E] hover:bg-[#CF4B24] text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}