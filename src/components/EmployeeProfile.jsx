import React, { useMemo, useState, useEffect, useCallback } from 'react';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'leaves', label: 'AI Leave' },
  { id: 'activity', label: 'Activity' },
  { id: 'notifications', label: 'Alerts' },
  { id: 'profile', label: 'Profile' },
];

const QUICK_TAGS = [
  'Late Check-In',
  'Sick Leave',
  'Casual Leave',
  'Work From Home',
  'Missed Check-Out',
  'Half Day',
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

function getAuthToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('worksyhq_token') ||
    localStorage.getItem('authToken') ||
    ''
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
  apiBaseUrl = '',
  onLogout,
  onBackHome,
  onOpenAttendance,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [dismissedIds, setDismissedIds] = useState([]);
  const [tabTick, setTabTick] = useState(0);
  const [copiedId, setCopiedId] = useState(false);

  // AI Leave & Regularization states
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedTag, setSelectedTag] = useState('');
  const [keywords, setKeywords] = useState('');
  const [requestType, setRequestType] = useState('Leave / Regularization');
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loadingLeaves, setLoadingLeaves] = useState(false);

  const initial = (user?.name || 'U')[0].toUpperCase();
  const isStudent = String(user?.role || '').toLowerCase() === 'student';
  const memberLabel = isStudent ? 'Student' : 'Employee';
  const memberId = user?.employee_id || user?.id || 'ID-01';
  const baseUrl = String(apiBaseUrl || '').replace(/\/+$/, '');

  useEffect(() => {
    setTabTick((t) => t + 1);
  }, [activeTab]);

  const fetchMyLeaves = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;
    setLoadingLeaves(true);
    try {
      const res = await fetch(`${baseUrl}/api/leaves`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.requests)) {
        setLeaveRequests(data.requests);
      }
    } catch (err) {
      console.error('Failed to fetch leave requests:', err);
    } finally {
      setLoadingLeaves(false);
    }
  }, [baseUrl]);

  useEffect(() => {
    if (activeTab === 'leaves' || activeTab === 'overview') {
      fetchMyLeaves();
    }
  }, [activeTab, fetchMyLeaves]);

  const handleToggleTag = (tag) => {
    setAiError('');
    setAiNotice('');
    setSelectedTag((prev) => (prev === tag ? '' : tag));
    if (tag === 'Late Check-In' || tag === 'Missed Check-Out') {
      setRequestType('Attendance Regularization');
    } else if (tag === 'Work From Home') {
      setRequestType('Work From Home');
    } else {
      setRequestType('Leave Application');
    }
  };

  const handleWriteWithAI = async () => {
    setAiError('');
    setAiNotice('');

    const cleanTag = String(selectedTag || '').trim();
    const cleanKeywords = String(keywords || '').trim();

    if (!cleanTag && !cleanKeywords) {
      setAiError('Please select a tag or enter short keywords.');
      return;
    }

    setIsGenerating(true);
    try {
      const token = getAuthToken();
      const payload = {
        tag: cleanTag || undefined,
        keywords: cleanKeywords || cleanTag,
        request_type: requestType,
        from_date: fromDate || todayStr,
        to_date: toDate || fromDate || todayStr,
        employee_name: user?.name || memberLabel,
        department: user?.dept || 'General',
      };

      const res = await fetch(`${baseUrl}/api/ai/draft-leave`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAiError(data.error || 'Failed to generate AI draft.');
        return;
      }

      const generatedSubject =
        data.subject ||
        data.draft?.subject ||
        `${cleanTag || requestType} (${fromDate}${
          toDate && toDate !== fromDate ? ` to ${toDate}` : ''
        })`;
      const generatedBody =
        data.body ||
        data.draft?.body ||
        `Respected Admin,\n\nI am writing to request ${
          cleanTag || requestType.toLowerCase()
        } from ${fromDate} to ${toDate || fromDate}${
          cleanKeywords ? ` regarding: ${cleanKeywords}` : ''
        }.\n\nRegards,\n${user?.name || memberLabel}`;

      setDraftSubject(generatedSubject);
      setDraftBody(generatedBody);
      setAiNotice('AI draft ready. Review or edit before sending to Admin.');
    } catch (err) {
      console.error('Write AI error:', err);
      setAiError('Network error while generating AI draft.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setAiError('');
    setAiNotice('');

    if (!draftSubject.trim() || !draftBody.trim()) {
      setAiError('Subject and application body are required before submitting.');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setAiError('Session token missing. Please log in again.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/api/leaves/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          request_type: selectedTag ? `${requestType} · ${selectedTag}` : requestType,
          subject: draftSubject.trim(),
          body: draftBody.trim(),
          from_date: fromDate || todayStr,
          to_date: toDate || fromDate || todayStr,
          raw_keywords:
            [selectedTag, keywords.trim()].filter(Boolean).join(' | ') || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAiError(data.error || 'Failed to submit application.');
        return;
      }

      setAiNotice('Application sent to Admin successfully.');
      setKeywords('');
      setSelectedTag('');
      setDraftSubject('');
      setDraftBody('');
      await fetchMyLeaves();
    } catch (err) {
      console.error('Submit application error:', err);
      setAiError('Network error while submitting application.');
    } finally {
      setIsSubmitting(false);
    }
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
        detail: 'Mark attendance within the WorksyHQ geofence and time window.',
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
      {/* Header + Clean Pill Tabs */}
      <div className="space-y-3.5 border-b border-black/[0.06] pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-2xl bg-white border-[1.5px] border-[#1D1D1F] shadow-[2px_2px_0px_#1D1D1F] flex items-center justify-center text-sm font-bold text-[#1D1D1F]">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-semibold truncate">
                {memberLabel} · WorksyHQ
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

      {/* Tab Body */}
      <div
        key={`${activeTab}-${tabTick}`}
        className="transition-all duration-300 ease-out animate-[fadeIn_0.25s_ease-out]"
      >
        {/* 1. OVERVIEW */}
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
                  Leave Requests
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-emerald-700 tabular-nums mt-1">
                  {leaveRequests.length}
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

            <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                  {todayRecord
                    ? `Checked in at ${formatTime12(todayRecord.check_in_time)} · Ref ${
                        todayRecord.ref_code || '-'
                      }`
                    : 'Ready for today’s check-in or AI leave/regularization request'}
                </div>
                <div className="text-[11px] text-[#6E6E73]">
                  Draft formal leave or regularization applications with AI and send directly to Admin.
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('leaves')}
                  className="bg-[#F5F5F7] hover:bg-black/[0.06] text-[#1D1D1F] text-xs font-medium px-3.5 py-2 rounded-full transition-colors cursor-pointer"
                >
                  AI Leave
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

        {/* 2. ATTENDANCE */}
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

        {/* 3. AI LEAVE & REGULARIZATION ASSISTANT */}
        {activeTab === 'leaves' && (
          <div className="space-y-4">
            <form
              onSubmit={handleSubmitApplication}
              className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.05] pb-3">
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                    AI Leave & Regularization Drafter
                  </h3>
                  <p className="text-[11px] text-[#6E6E73]">
                    Pick a quick tag or enter short keywords, generate a formal draft, and send to Admin.
                  </p>
                </div>
                <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  AI Ready
                </span>
              </div>

              {/* Quick Tags */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6E6E73]">
                  Quick Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TAGS.map((tag) => {
                    const active = selectedTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1D1D1F] text-white'
                            : 'bg-[#F5F5F7] text-[#424245] hover:bg-black/[0.06] border border-black/[0.06]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date Range & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[#6E6E73] mb-1">Request Type</label>
                  <input
                    type="text"
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value)}
                    className="w-full bg-[#FAFAFA] border border-black/[0.1] rounded-xl px-3 py-2 text-xs text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6E6E73] mb-1">From Date</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full bg-[#FAFAFA] border border-black/[0.1] rounded-xl px-3 py-2 text-xs text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6E6E73] mb-1">To Date</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full bg-[#FAFAFA] border border-black/[0.1] rounded-xl px-3 py-2 text-xs text-[#1D1D1F]"
                  />
                </div>
              </div>

              {/* Short Keywords + Write AI Button */}
              <div className="space-y-2">
                <label className="block text-[11px] text-[#6E6E73]">
                  Short Keywords / Reason (e.g. &quot;fever today&quot;, &quot;traffic delay&quot;, &quot;kal nahi aaunga&quot;)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => {
                      setKeywords(e.target.value);
                      if (aiError) setAiError('');
                    }}
                    placeholder="Enter short keywords or select a tag..."
                    className="flex-1 bg-[#FAFAFA] border border-black/[0.1] rounded-xl px-3 py-2 text-xs text-[#1D1D1F] focus:outline-none focus:border-[#1D1D1F]"
                  />
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={handleWriteWithAI}
                    className="shrink-0 bg-[#1D1D1F] hover:bg-black/85 disabled:opacity-60 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer"
                  >
                    {isGenerating ? 'Writing...' : 'Write AI'}
                  </button>
                </div>
              </div>

              {/* Editable Draft Subject & Body */}
              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="block text-[11px] text-[#6E6E73] mb-1">Subject</label>
                  <input
                    type="text"
                    value={draftSubject}
                    onChange={(e) => setDraftSubject(e.target.value)}
                    placeholder="Application subject will appear here..."
                    className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2 text-xs text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6E6E73] mb-1">Application Body</label>
                  <textarea
                    rows={5}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    placeholder="Formal leave or regularization application body..."
                    className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2 text-xs text-[#1D1D1F] leading-relaxed"
                  />
                </div>
              </div>

              {aiError && (
                <div className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {aiError}
                </div>
              )}

              {aiNotice && (
                <div className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  {aiNotice}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white border-[1.5px] border-[#1D1D1F] shadow-[2px_2px_0px_#1D1D1F] text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  {isSubmitting ? 'Sending...' : 'Send to Admin'}
                </button>
              </div>
            </form>

            {/* Submitted Leave / Regularization History */}
            <div className="bg-white/95 border border-black/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] space-y-3">
              <div className="flex items-center justify-between border-b border-black/[0.05] pb-3">
                <span className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                  My Leave & Regularization Requests
                </span>
                <span className="text-[11px] font-mono text-[#6E6E73] tabular-nums">
                  {loadingLeaves ? 'Syncing...' : `${leaveRequests.length}`}
                </span>
              </div>

              {leaveRequests.length === 0 ? (
                <p className="text-xs text-[#6E6E73] py-2">
                  No leave or regularization applications submitted yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {leaveRequests.map((reqItem) => {
                    const statusUpper = String(reqItem.status || 'PENDING').toUpperCase();
                    const statusStyle =
                      statusUpper === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : statusUpper === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200';

                    return (
                      <div
                        key={reqItem.id}
                        className="bg-[#FAFAFA] border border-black/[0.06] rounded-xl p-3.5 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                              {reqItem.subject}
                            </div>
                            <div className="text-[11px] font-mono text-[#6E6E73]">
                              {String(reqItem.from_date || '').slice(0, 10)} →{' '}
                              {String(reqItem.to_date || '').slice(0, 10)} ·{' '}
                              {reqItem.request_type || 'Request'}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${statusStyle}`}
                          >
                            {statusUpper}
                          </span>
                        </div>

                        <p className="text-xs text-[#424245] whitespace-pre-line leading-relaxed">
                          {reqItem.body}
                        </p>

                        {reqItem.admin_remark && (
                          <div className="text-[11px] text-[#1D1D1F] bg-white border border-black/[0.06] rounded-lg px-2.5 py-1.5">
                            <span className="font-semibold">Admin Remark:</span>{' '}
                            {reqItem.admin_remark}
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

        {/* 4. ACTIVITY */}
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

        {/* 5. ALERTS / NOTIFICATIONS */}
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

        {/* 6. PROFILE DETAILS & SIGN OUT */}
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