import React, { useEffect, useRef, useState } from 'react';
import brandLogo from '../assets/logo.jpeg';
// Jab aap apni video file file explorer se src/assets/video/ mein rakhein,
// toh neeche ki line ko uncomment karke apna exact filename set karein:
import localDemoVideo from '../assets/video/geo.mp4';

const LOCAL_DEMO_VIDEO = localDemoVideo;

function useScrollReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

function SwissCard({ children, className = '', delayMs = 0 }) {
  const [ref, visible] = useScrollReveal();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-500 ease-out hover:border-slate-300 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function BlurredDemoAdBackground() {
  const [activeScene, setActiveScene] = useState(0);

  const scenes = [
    {
      badge: 'GLOBAL WORKFORCE · DEMO AD',
      headline: 'GPS Geofence Check',
      sub: 'Campus & Office Radius Verified in Real Time',
      accent: 'from-emerald-500/25 via-teal-400/15 to-sky-500/20',
    },
    {
      badge: '1:1 BIOMETRIC MATCH',
      headline: 'Live Face Identity',
      sub: 'Zero Proxy · Instant Liveness & Match',
      accent: 'from-amber-400/25 via-emerald-500/20 to-slate-800/25',
    },
    {
      badge: 'INSTANT CLOUD LEDGER',
      headline: 'Verified Attendance Log',
      sub: 'Timestamp · Coordinates · Audit Trail',
      accent: 'from-sky-500/20 via-emerald-500/25 to-indigo-500/15',
    },
  ];

  useEffect(() => {
    if (LOCAL_DEMO_VIDEO) return;
    const timer = setInterval(() => {
      setActiveScene((prev) => (prev + 1) % scenes.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [scenes.length]);

  const current = scenes[activeScene];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {LOCAL_DEMO_VIDEO ? (
        <video
          src={LOCAL_DEMO_VIDEO}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover blur-[6px] scale-105 opacity-45"
        />
      ) : (
        <div className="w-full h-full relative blur-[5px] sm:blur-[6px] scale-105 opacity-75 transition-all duration-1000">
          <div
            className={`absolute inset-0 bg-gradient-to-br ${current.accent} transition-all duration-1000`}
          />

          {/* Animated international campus/grid motion cues */}
          <div className="absolute -top-16 -right-12 w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-emerald-600/25 bg-emerald-500/10 animate-pulse" />
          <div className="absolute top-1/3 right-[12%] w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-dashed border-slate-700/25" />

          {/* Demo Ad storyboard strip in background */}
          <div className="hidden sm:flex flex-col justify-between h-full max-w-5xl mx-auto px-8 py-12">
            <div className="self-end bg-white/75 border border-slate-300/70 rounded-2xl px-5 py-3.5 shadow-sm max-w-xs">
              <div className="text-[10px] font-mono tracking-widest text-emerald-700 font-semibold">
                {current.badge}
              </div>
              <div className="text-lg font-semibold text-slate-900 mt-0.5">
                {current.headline}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{current.sub}</div>
            </div>

            <div className="grid grid-cols-3 gap-4 opacity-80">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.headline}
                  className={`rounded-xl border px-4 py-3 transition-all duration-700 ${
                    idx === activeScene
                      ? 'bg-emerald-950/15 border-emerald-700/40'
                      : 'bg-white/50 border-slate-300/60'
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-500">0{idx + 1}</div>
                  <div className="text-xs font-semibold text-slate-800 mt-0.5">
                    {sc.headline}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Readability overlay so foreground text stays super sharp */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAFA]/75 via-[#FAFAFA]/65 to-[#FAFAFA]" />
    </div>
  );
}

export default function LandingPage({ onOpenLogin }) {
  const workflowSteps = [
    {
      num: '01',
      stepLabel: 'Step 01',
      title: 'Account Access',
      desc: 'Employees sign in with their assigned ID or email with persistent session support.',
    },
    {
      num: '02',
      stepLabel: 'Step 02',
      title: 'Location Check',
      desc: 'Browser fetches real-time GPS coordinates when you start employee attendance.',
    },
    {
      num: '03',
      stepLabel: 'Step 03',
      title: 'Geofence Boundary',
      desc: 'Coordinates are verified against the NIELIT Agartala campus boundary and radius.',
    },
    {
      num: '04',
      stepLabel: 'Step 04',
      title: 'Time Window',
      desc: 'Accepted only inside the admin-configured check-in window and working days.',
    },
    {
      num: '05',
      stepLabel: 'Step 05',
      title: 'Live Selfie & Face ID',
      desc: 'Open the front camera, capture a fresh live selfie, and verify identity securely.',
    },
    {
      num: '06',
      stepLabel: 'Step 06',
      title: 'Instant Confirmation',
      desc: 'All checks verified; attendance record is saved in PostgreSQL with a reference code.',
    },
  ];

  const workflowFeatures = [
    {
      num: '01',
      title: 'GPS Geofencing',
      desc: 'Verify whether an employee is inside the allowed campus radius.',
      tag: 'Geofence',
    },
    {
      num: '02',
      title: 'Live Selfie & Face Match',
      desc: 'Capture a fresh front-camera photo verified against enrolled face ID.',
      tag: 'Biometric',
    },
    {
      num: '03',
      title: 'Time-Based Attendance',
      desc: 'Enforce configurable check-in windows and GPS accuracy thresholds.',
      tag: 'Policy Rule',
    },
    {
      num: '04',
      title: 'Employee Workspace',
      desc: 'Personal check-in status, reference codes, distance logs, and history.',
      tag: 'Employee',
    },
    {
      num: '05',
      title: 'Admin Control Centre',
      desc: 'Manage employees, geofence radius, time windows, and daily overview.',
      tag: 'Admin',
    },
    {
      num: '06',
      title: 'Holiday Management',
      desc: 'Holidays disable check-ins; special working days supported via override.',
      tag: 'Policy Rule',
    },
    {
      num: '07',
      title: 'Attendance Records & Logs',
      desc: 'Structured check-in entries with timestamps, coordinates, and selfie URLs.',
      tag: 'PostgreSQL',
    },
    {
      num: '08',
      title: 'Audit History',
      desc: 'Administrative policy and employee changes are tracked in audit logs.',
      tag: 'Admin',
    },
    {
      num: '09',
      title: 'Role-Based Workspaces',
      desc: 'Dedicated Employee and Admin portals with token-based authentication.',
      tag: 'Security',
    },
    {
      num: '10',
      title: 'Weekly Off Configuration',
      desc: 'Flexible 7-day or custom weekly off schedule controlled by admin.',
      tag: 'Policy Rule',
    },
    {
      num: '11',
      title: 'Duplicate Entry Protection',
      desc: 'Prevents multiple check-ins on the same day for the same employee ID.',
      tag: 'Validation',
    },
    {
      num: '12',
      title: 'Mobile & Desktop Ready',
      desc: 'Responsive interface crafted for smartphones on campus and PCs in offices.',
      tag: 'All Devices',
    },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center shrink-0">
            <img
              src={brandLogo}
              alt="Logo"
              className="h-8 sm:h-9 w-auto max-w-[140px] sm:max-w-[180px] object-contain"
            />
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-600">
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-slate-950 transition-colors cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-slate-950 transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('security')}
              className="hover:text-slate-950 transition-colors cursor-pointer"
            >
              Security
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLogin}
              className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs sm:text-[13px] px-4 py-2 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section with Blurred Demo-Ad Background (No Right Pipeline Card) */}
        <section className="relative overflow-hidden border-b border-slate-200/70">
          <BlurredDemoAdBackground />

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-24 pb-16 sm:pb-24">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-xs border border-slate-200 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide text-slate-600 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>NIELIT AGARTALA · WORKFORCE ATTENDANCE</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-[-0.03em] leading-[1.06] text-slate-950">
                Attendance you can{' '}
                <span className="text-emerald-700">verify.</span>
                <br />
                <span className="text-slate-600">Policies you can trust.</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-slate-700 max-w-2xl leading-relaxed font-normal">
                A streamlined attendance platform for{' '}
                <span className="font-medium text-slate-950">
                  NIELIT Agartala employees
                </span>{' '}
                and administrators. Combine GPS geofencing, 1:1 live face verification, and
                transparent campus rules in one reliable system.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm px-5 py-2.5 rounded-lg shadow-xs transition-all cursor-pointer"
                >
                  Employee / Admin Login →
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="bg-white/90 hover:bg-white text-slate-700 font-medium text-sm px-5 py-2.5 rounded-lg border border-slate-200 transition-all cursor-pointer"
                >
                  See How It Works
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-slate-300/70 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  1:1 Face verification
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  Privacy-first design
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  Audit-ready logs
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Step-by-Step Section (Linear Dark Contrast) */}
        <section
          id="how-it-works"
          className="bg-slate-950 text-slate-100 border-b border-slate-800 py-16 sm:py-24 scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">
                  Employee Check-In Flow
                </p>
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-white">
                  From campus arrival to verified attendance.
                </h2>
              </div>
              <span className="self-start sm:self-auto bg-slate-900 text-slate-300 border border-slate-800 rounded-full px-3 py-1 text-xs font-mono">
                06-Step Verification
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {workflowSteps.map((step, idx) => (
                <div
                  key={step.num}
                  style={{ transitionDelay: `${idx * 50}ms` }}
                  className="bg-slate-900/70 border border-slate-800/90 hover:border-slate-700 rounded-xl p-6 flex flex-col justify-between min-h-[175px] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-emerald-400">
                        {step.num}
                      </span>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                        {step.stepLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold tracking-tight mt-4 text-white">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-[13px] leading-relaxed mt-2 text-slate-400">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid Section */}
        <section
          id="features"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10 scroll-mt-16"
        >
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono uppercase tracking-widest text-emerald-700">
              Platform Capabilities
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-slate-950">
              Everything the workflow needs.
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Engineered for institutional attendance operations, GPS policy enforcement, and
              transparent administrative oversight.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workflowFeatures.map((item, idx) => (
              <SwissCard
                key={item.num}
                delayMs={(idx % 4) * 50}
                className="p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono text-xs font-medium text-slate-400">
                      {item.num}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md border border-slate-200/80 bg-slate-50 text-slate-600">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </SwissCard>
            ))}
          </div>
        </section>

        {/* Privacy & Security Section */}
        <section
          id="security"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 scroll-mt-16"
        >
          <SwissCard className="p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <span className="hidden sm:inline-flex w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 items-center justify-center text-sm shrink-0">
                🔒
              </span>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Location and camera permissions are accessed strictly during active attendance
                check-in and encrypted end-to-end.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-full sm:w-auto shrink-0 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs sm:text-sm px-5 py-2.5 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              Proceed to Login →
            </button>
          </SwissCard>
        </section>
      </main>
    </div>
  );
}