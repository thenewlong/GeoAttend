import React, { useMemo, useState } from 'react';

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
}) {
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [dismissedIds, setDismissedIds] = useState([]);

  const initial = (user?.name || 'U')[0].toUpperCase();
  const isStudent = String(user?.role || '').toLowerCase() === 'student';
  const memberLabel = isStudent ? 'Student' : 'Employee';
  const todayStr = new Date().toISOString().slice(0, 10);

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
        detail:
          'Mark your attendance within the campus geofence and active time window.',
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
    <div className="max-w-md sm:max-w-3xl lg:max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 text-[#191D19]">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block bg-[#E8EFE4] border-2 border-[#191D19] rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
            {memberLabel} Portal
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">My Profile</h2>
          <p className="text-xs sm:text-sm text-[#5E645D] font-semibold">
            {memberLabel} attendance records, alerts & month-wise log
          </p>
        </div>

        <div className="flex items-center gap-2">
          {typeof onBackHome === 'function' && (
            <button
              type="button"
              onClick={onBackHome}
              className="bg-white hover:bg-[#F2F4EC] border-2 border-[#191D19] rounded-xl px-3.5 py-2 text-xs font-extrabold shadow-[3px_3px_0_#191D19] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
            >
              ← Home
            </button>
          )}
        </div>
      </div>

      {/* Profile + Quick Summary + Notifications Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Profile Card */}
        <div className="lg:col-span-5 bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[5px_5px_0_#191D19] flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-full bg-[#FFD84D] border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] flex items-center justify-center text-xl sm:text-2xl font-black">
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
              <div className="text-xs font-medium text-[#5E645D] mt-1 truncate">
                {user?.email || ''}
              </div>
            </div>
          </div>

          <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[#5E645D] font-bold block">Department</span>
              <span className="font-extrabold">{user?.dept || 'General'}</span>
            </div>
            <div>
              <span className="text-[#5E645D] font-bold block">Campus</span>
              <span className="font-extrabold">NIELIT Agartala</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#E8EFE4] border-2 border-[#191D19] rounded-xl p-3">
              <div className="text-[11px] font-extrabold text-[#3B5235]">Total Present</div>
              <div className="text-xl sm:text-2xl font-black mt-0.5">{records.length}</div>
            </div>
            <div className="bg-[#FFD84D] border-2 border-[#191D19] rounded-xl p-3">
              <div className="text-[11px] font-extrabold text-[#4A4216]">
                {selectedMonth === 'all' ? 'Months Logged' : 'Month Present'}
              </div>
              <div className="text-xl sm:text-2xl font-black mt-0.5">
                {selectedMonth === 'all' ? monthlyStats.length : activeMonthPresentDays}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full bg-[#E4572E] hover:bg-[#CF4B24] text-white font-extrabold text-sm py-3 rounded-xl border-2 border-[#191D19] shadow-[3px_3px_0_#191D19] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
          >
            Sign Out
          </button>
        </div>

        {/* Notifications Panel */}
        <div className="lg:col-span-7 bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[5px_5px_0_#191D19] flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#191D19] pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black tracking-tight">Notifications</h3>
                <span className="bg-[#FFD84D] border-2 border-[#191D19] rounded-lg px-2 py-0.5 text-xs font-black">
                  {visibleNotifications.length}
                </span>
              </div>
              {visibleNotifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllNotifications}
                  className="bg-[#F8F8F3] hover:bg-[#E8EFE4] border-2 border-[#191D19] rounded-xl px-3 py-1 text-xs font-extrabold shadow-[2px_2px_0_#191D19] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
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
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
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
                      className={`${badgeBg} border-2 border-[#191D19] rounded-xl p-3.5 flex items-start justify-between gap-3`}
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

          <div className="bg-[#F8F8F3] border-2 border-[#191D19] rounded-xl p-3 text-xs font-bold text-[#4A5049]">
            Access Scope: {memberLabel} attendance history, monthly summary & check-in alerts.
          </div>
        </div>
      </div>

      {/* Month-wise Present Summary Cards */}
      <div className="bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[5px_5px_0_#191D19] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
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

      {/* Date-wise Attendance Log (Mobile Cards + PC Table) */}
      <div className="bg-white border-2 border-[#191D19] rounded-2xl p-5 sm:p-6 shadow-[5px_5px_0_#191D19] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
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
            {/* Mobile View */}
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

            {/* PC / Tablet Table View */}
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
  );
}