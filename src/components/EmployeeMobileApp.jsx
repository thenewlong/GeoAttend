import React, { useEffect, useState } from 'react';

export default function EmployeeProfile({ user, records = [], onLogout, onBackHome }) {
  const [mounted, setMounted] = useState(false);
  const [section, setSection] = useState('overview'); // 'overview' | 'logs'
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const name = user?.name || 'Campus Employee';
  const email = user?.email || user?.identifier || 'employee@geoattend.demo';
  const role = (user?.role || 'employee').toUpperCase();
  const employeeId = user?.employee_id || user?.id || 'EMP-NIELIT-01';

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const totalCheckIns = records.length;
  const avgDistance =
    totalCheckIns > 0
      ? Math.round(
          records.reduce((acc, item) => acc + (Number(item.distance_meters) || 0), 0) /
            totalCheckIns
        )
      : 0;
  const latestRecord = records[0] || null;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(String(employeeId));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  };

  return (
    <div
      className={`space-y-4 text-[#1D1D1F] antialiased transition-all duration-500 ease-out ${
        mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-semibold">
            Employee Pass
          </div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F]">
            Profile &amp; Session
          </h2>
        </div>

        {typeof onBackHome === 'function' && (
          <button
            type="button"
            onClick={onBackHome}
            className="bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.08] rounded-full px-3.5 py-1.5 text-xs font-medium shadow-2xs transition-all cursor-pointer"
          >
            ← Home
          </button>
        )}
      </div>

      {/* Identity Card (Apple Glass + Soft-Brutalist Accent Badge) */}
      <div className="bg-white/95 backdrop-blur-xl border border-black/[0.07] rounded-3xl p-5 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.12)] space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#1D1D1F] text-white border-[1.5px] border-[#1D1D1F] shadow-[3px_3px_0px_#15803D] flex items-center justify-center text-lg font-semibold tracking-tight shrink-0">
            {initials || 'EM'}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#1D1D1F] truncate">
                {name}
              </h3>
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                {role}
              </span>
            </div>
            <p className="text-xs text-[#6E6E73] truncate mt-0.5">{email}</p>
          </div>
        </div>

        {/* Employee ID Strip */}
        <div className="bg-[#F5F5F7] border border-black/[0.05] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
              Staff ID
            </div>
            <div className="text-xs font-mono font-semibold text-[#1D1D1F] truncate">
              {employeeId}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyId}
            className="bg-white hover:bg-white/90 text-[#1D1D1F] border border-black/[0.08] rounded-full px-3 py-1 text-[11px] font-medium shadow-2xs transition-all cursor-pointer shrink-0"
          >
            {copiedId ? 'Copied ✓' : 'Copy ID'}
          </button>
        </div>
      </div>

      {/* 2-Column Stat Tiles */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-black/[0.07] rounded-2xl p-4 shadow-2xs hover:-translate-y-0.5 transition-all">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
            Total Check-Ins
          </div>
          <div className="text-2xl font-bold tracking-tight text-[#1D1D1F] tabular-nums mt-1">
            {totalCheckIns}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
            {latestRecord ? `Last: ${String(latestRecord.attendance_date).slice(0, 10)}` : 'No check-ins yet'}
          </div>
        </div>

        <div className="bg-white border border-black/[0.07] rounded-2xl p-4 shadow-2xs hover:-translate-y-0.5 transition-all">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B]">
            Avg GPS Distance
          </div>
          <div className="text-2xl font-bold tracking-tight text-[#1D1D1F] tabular-nums mt-1">
            {avgDistance}
            <span className="text-xs font-mono font-semibold text-[#6E6E73] ml-0.5">m</span>
          </div>
          <div className="text-[11px] text-[#6E6E73] mt-0.5">
            NIELIT Agartala Zone
          </div>
        </div>
      </div>

      {/* Segmented Switcher: Overview vs Recent Logs */}
      <div className="relative grid grid-cols-2 bg-[#F5F5F7] p-1 rounded-full border border-black/[0.06]">
        <div
          aria-hidden="true"
          className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-white shadow-2xs border border-black/[0.05] transition-transform duration-300 ease-out ${
            section === 'logs' ? 'translate-x-[calc(100%+4px)]' : 'translate-x-0'
          }`}
        />
        <button
          type="button"
          onClick={() => setSection('overview')}
          className={`relative z-10 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            section === 'overview' ? 'text-[#1D1D1F]' : 'text-[#6E6E73]'
          }`}
        >
          Details
        </button>
        <button
          type="button"
          onClick={() => setSection('logs')}
          className={`relative z-10 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
            section === 'logs' ? 'text-[#1D1D1F]' : 'text-[#6E6E73]'
          }`}
        >
          Recent ({Math.min(records.length, 5)})
        </button>
      </div>

      {section === 'overview' ? (
        <div className="bg-white border border-black/[0.07] rounded-2xl divide-y divide-black/[0.05] shadow-2xs">
          <div className="px-4 py-3 flex items-center justify-between text-xs">
            <span className="text-[#6E6E73]">Campus</span>
            <span className="font-medium text-[#1D1D1F]">NIELIT Agartala</span>
          </div>
          <div className="px-4 py-3 flex items-center justify-between text-xs">
            <span className="text-[#6E6E73]">Geofence Center</span>
            <span className="font-mono text-[11px] text-[#1D1D1F]">23.8650, 91.3353</span>
          </div>
          <div className="px-4 py-3 flex items-center justify-between text-xs">
            <span className="text-[#6E6E73]">Session Mode</span>
            <span className="font-medium text-emerald-700">Active &amp; Verified</span>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {records.length === 0 ? (
            <div className="bg-white border border-black/[0.07] rounded-2xl p-4 text-xs text-[#6E6E73]">
              No attendance records available yet.
            </div>
          ) : (
            records.slice(0, 5).map((rec) => (
              <div
                key={rec.id}
                className="bg-white border border-black/[0.07] rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-[#1D1D1F]">
                    {String(rec.attendance_date).slice(0, 10)}
                  </div>
                  <div className="text-[11px] text-[#6E6E73] truncate mt-0.5">
                    {rec.distance_meters}m · Ref: {rec.ref_code}
                  </div>
                </div>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0">
                  {rec.status || 'Present'}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Sign Out Button (Soft-Brutalist Crisp Action) */}
      {typeof onLogout === 'function' && (
        <button
          type="button"
          onClick={onLogout}
          className="w-full bg-white hover:bg-rose-50/70 text-rose-700 border-[1.5px] border-[#1D1D1F] shadow-[3px_3px_0px_#1D1D1F] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#1D1D1F] font-semibold text-xs sm:text-sm py-3 px-4 rounded-2xl transition-all cursor-pointer"
        >
          Sign Out of GeoAttend
        </button>
      )}
    </div>
  );
}