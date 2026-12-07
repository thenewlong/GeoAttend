import React, { useEffect, useRef, useState } from 'react';
import brandLogo from '../assets/logo.jpeg';
import localDemoVideo from '../assets/video/geo.mp4';
import heroEmployeeImg from '../assets/girl.png';

const LOCAL_DEMO_VIDEO = localDemoVideo;

function SunIcon({ className = 'w-4 h-4' }) {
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

function MoonIcon({ className = 'w-4 h-4' }) {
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

function AppleCard({ children, className = '', delayMs = 0 }) {
  const [ref, visible] = useScrollReveal();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`bg-white/95 dark:bg-[#141416]/95 backdrop-blur-sm border border-black/[0.06] dark:border-white/[0.08] rounded-2xl shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.65)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-black/[0.12] dark:hover:border-white/[0.16] hover:shadow-[0_14px_30px_-12px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.8)] ${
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
      accent: 'from-emerald-500/20 via-teal-400/10 to-sky-500/15 dark:from-emerald-500/15 dark:via-teal-500/10 dark:to-sky-500/10',
    },
    {
      badge: '1:1 BIOMETRIC MATCH',
      headline: 'Live Face Identity',
      sub: 'Zero Proxy · Instant Liveness & Match',
      accent: 'from-amber-400/20 via-emerald-500/15 to-slate-400/15 dark:from-amber-500/10 dark:via-emerald-500/15 dark:to-slate-700/20',
    },
    {
      badge: 'INSTANT CLOUD LEDGER',
      headline: 'Verified Attendance Log',
      sub: 'Timestamp · Coordinates · Audit Trail',
      accent: 'from-sky-500/15 via-emerald-500/20 to-indigo-500/10 dark:from-sky-500/10 dark:via-emerald-500/15 dark:to-indigo-500/10',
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
          className="w-full h-full object-cover blur-[6px] scale-105 opacity-45 dark:opacity-25"
        />
      ) : (
        <div className="w-full h-full relative blur-[5px] sm:blur-[6px] scale-105 opacity-75 dark:opacity-55 transition-all duration-1000">
          <div
            className={`absolute inset-0 bg-gradient-to-br ${current.accent} transition-all duration-1000`}
          />

          <div className="absolute -top-16 -right-12 w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-emerald-600/20 dark:border-emerald-400/15 bg-emerald-500/10 animate-pulse" />
          <div className="absolute top-1/3 right-[12%] w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-dashed border-slate-400/30 dark:border-white/15" />

          <div className="hidden sm:flex flex-col justify-between h-full max-w-5xl mx-auto px-8 py-12">
            <div className="self-end bg-white/80 dark:bg-[#141416]/80 border border-black/[0.06] dark:border-white/[0.08] rounded-2xl px-5 py-3.5 shadow-sm max-w-xs">
              <div className="text-[10px] font-mono tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold">
                {current.badge}
              </div>
              <div className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
                {current.headline}
              </div>
              <div className="text-xs text-[#6E6E73] dark:text-[#A1A1AA] mt-0.5">{current.sub}</div>
            </div>

            <div className="grid grid-cols-3 gap-4 opacity-80">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.headline}
                  className={`rounded-xl border px-4 py-3 transition-all duration-700 ${
                    idx === activeScene
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-600/30 dark:border-emerald-400/30'
                      : 'bg-white/60 dark:bg-[#141416]/60 border-black/[0.06] dark:border-white/[0.08]'
                  }`}
                >
                  <div className="text-[10px] font-mono text-[#86868B] dark:text-[#71717A]">0{idx + 1}</div>
                  <div className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5">
                    {sc.headline}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Apple-style soft frosted fade into page surface */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAFAFA]/75 via-[#FAFAFA]/65 to-[#FAFAFA] dark:from-[#0B0B0C]/80 dark:via-[#0B0B0C]/70 dark:to-[#0B0B0C]" />
    </div>
  );
}

function HeroFloatingEmployee() {
  return (
    <div className="relative mx-auto w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[460px] pt-2 select-none">
      {/* Soft Mint Organic Blob Backdrop */}
      <svg
        viewBox="0 0 500 500"
        aria-hidden="true"
        className="w-full h-auto text-[#C6E9D5] dark:text-emerald-950/85 animate-blob-pulse"
      >
        <path
          fill="currentColor"
          d="M417.5,311Q389,372,333.5,414.5Q278,457,207.5,445Q137,433,92.5,375.5Q48,318,52.5,244Q57,170,104.5,112Q152,54,225.5,47Q299,40,362.5,82.5Q426,125,436,187.5Q446,250,417.5,311Z"
        />
      </svg>

      {/* Motion Accent Lines */}
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="w-8 h-8 sm:w-10 sm:h-10 text-[#1D1D1F] dark:text-emerald-300/80 absolute top-6 right-10 sm:right-12"
      >
        <path
          d="M10 30 L18 14 M22 33 L34 20 M28 38 L42 32"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Transparent Cutout Employee Image */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center items-end pointer-events-none">
        <img
          src={heroEmployeeImg}
          alt="Employee marking attendance on mobile"
          className="w-[82%] sm:w-[84%] max-h-[390px] sm:max-h-[420px] object-contain object-bottom animate-hero-float drop-shadow-[0_18px_24px_rgba(15,23,42,0.12)] dark:drop-shadow-[0_20px_28px_rgba(0,0,0,0.75)]"
        />
      </div>
    </div>
  );
}

export default function LandingPage({ onOpenLogin }) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('ga_theme_mode');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installNotice, setInstallNotice] = useState('');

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

  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsInstalled(standalone);
    };

    checkStandalone();

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setInstallNotice('');
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstallNotice('GeoAttend app installed on your device.');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('DOMContentLoaded', checkStandalone);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('DOMContentLoaded', checkStandalone);
    };
  }, []);

  const handleInstallClick = async () => {
    setInstallNotice('');

    if (isInstalled) {
      setInstallNotice('GeoAttend is already installed. You can open it from your home screen.');
      return;
    }

    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstallNotice('Installing GeoAttend app...');
      } else {
        setInstallNotice('Installation cancelled. You can install anytime from here.');
      }
      setDeferredPrompt(null);
      return;
    }

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      setInstallNotice(
        'iPhone/iPad: Safari mein Share (↑) button tap karein aur "Add to Home Screen" chunein.'
      );
    } else {
      setInstallNotice(
        'Android/Chrome: Top-right menu (⋮) mein "Install app" ya "Add to Home screen" tap karein.'
      );
    }
  };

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
      title: 'Live Selfie & Check',
      desc: 'Open the front camera, capture a fresh live selfie, and verify campus presence.',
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
      title: 'Live Selfie Verification',
      desc: 'Capture a fresh front-camera photo attached to each check-in entry.',
      tag: 'Camera',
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
    <div
      className={`min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0C] text-[#1D1D1F] dark:text-[#F5F5F7] antialiased selection:bg-[#1D1D1F] selection:text-white dark:selection:bg-emerald-500 dark:selection:text-slate-950 overflow-x-hidden transition-colors duration-300 ${
        darkMode ? 'dark' : ''
      }`}
    >
      {/* Top Navbar (Apple Frosted Glass) */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/80 dark:bg-[#0B0B0C]/80 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center shrink-0">
            <img
              src={brandLogo}
              alt="Logo"
              className="h-8 sm:h-9 w-auto max-w-[130px] sm:max-w-[180px] object-contain rounded-md"
            />
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('security')}
              className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
            >
              Security
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('connect')}
              className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
            >
              Connect
            </button>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              role="group"
              aria-label="Theme mode"
              className="inline-flex items-center p-0.5 rounded-full bg-white/95 dark:bg-[#141416] border border-black/[0.08] dark:border-white/[0.1] shadow-2xs"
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
            <button
              type="button"
              onClick={handleInstallClick}
              className="bg-white/95 dark:bg-[#141416] hover:bg-white dark:hover:bg-[#1C1C20] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.1] dark:border-white/[0.1] font-medium text-xs sm:text-[13px] px-3.5 py-2 rounded-full shadow-2xs transition-all cursor-pointer"
            >
              {isInstalled ? 'App Installed' : 'Install App'}
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="bg-[#1D1D1F] dark:bg-white hover:bg-[#333336] dark:hover:bg-[#E4E4E7] text-white dark:text-[#0B0B0C] font-medium text-xs sm:text-[13px] px-4 py-2 rounded-full shadow-xs transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section with Blurred Demo-Ad Background + Floating Girl Cutout */}
        <section className="relative overflow-hidden border-b border-black/[0.06] dark:border-white/[0.08]">
          <BlurredDemoAdBackground />

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 pb-14 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 bg-white/90 dark:bg-[#141416]/90 backdrop-blur-md border border-black/[0.08] dark:border-white/[0.1] rounded-full px-3.5 py-1 text-[11px] font-medium tracking-wide text-[#6E6E73] dark:text-[#A1A1AA] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  <span>NIELIT AGARTALA · WORKFORCE ATTENDANCE</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-[-0.03em] leading-[1.06] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  Attendance you can{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">verify.</span>
                  <br />
                  <span className="text-[#6E6E73] dark:text-[#A1A1AA]">Policies you can trust.</span>
                </h1>

                <p className="text-sm sm:text-base lg:text-[17px] text-[#424245] dark:text-[#B4B4BC] max-w-2xl leading-relaxed font-normal">
                  A streamlined attendance platform for{' '}
                  <span className="font-medium text-[#1D1D1F] dark:text-white">
                    NIELIT Agartala employees
                  </span>{' '}
                  and administrators. Combine GPS geofencing, live selfie capture, and
                  transparent campus rules in one reliable system.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="bg-[#1D1D1F] dark:bg-white hover:bg-[#333336] dark:hover:bg-[#E4E4E7] text-white dark:text-[#0B0B0C] font-medium text-sm px-6 py-2.5 rounded-full shadow-xs transition-all cursor-pointer"
                  >
                    Employee / Admin Login →
                  </button>
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-medium text-sm px-6 py-2.5 rounded-full shadow-xs transition-all cursor-pointer"
                  >
                    {isInstalled ? 'App Installed ✓' : 'Install App'}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('how-it-works')}
                    className="bg-white/90 dark:bg-[#141416]/90 hover:bg-white dark:hover:bg-[#1C1C20] text-[#1D1D1F] dark:text-[#F5F5F7] font-medium text-sm px-6 py-2.5 rounded-full border border-black/[0.08] dark:border-white/[0.1] transition-all cursor-pointer"
                  >
                    See How It Works
                  </button>
                </div>

                {installNotice && (
                  <div className="bg-white/95 dark:bg-[#141416]/95 backdrop-blur-md border border-black/[0.08] dark:border-white/[0.1] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs rounded-2xl px-4 py-3 max-w-lg shadow-2xs">
                    {installNotice}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] text-xs font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    GPS Geofence verification
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    Privacy-first design
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    Audit-ready logs
                  </span>
                </div>
              </div>

              {/* Right Column: Floating Girl Cutout + Motion Badges */}
              <div className="lg:col-span-5">
                <HeroFloatingEmployee />
              </div>
            </div>
          </div>
        </section>

        {/* Step-by-Step Section (Apple Light & Dark Surface · 2 Cards Per Row on Mobile) */}
        <section
          id="how-it-works"
          className="bg-[#F5F5F7] dark:bg-[#111114] border-b border-black/[0.06] dark:border-white/[0.08] py-14 sm:py-24 scroll-mt-16 transition-colors duration-300"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-6">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-2">
                  Employee Check-In Flow
                </p>
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  From campus arrival to verified attendance.
                </h2>
              </div>
              <span className="self-start sm:self-auto bg-white dark:bg-[#141416] text-[#6E6E73] dark:text-[#A1A1AA] border border-black/[0.08] dark:border-white/[0.1] rounded-full px-3.5 py-1 text-xs font-mono shadow-2xs">
                06-Step Verification
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {workflowSteps.map((step, idx) => (
                <AppleCard
                  key={step.num}
                  delayMs={(idx % 3) * 50}
                  className="p-4 sm:p-6 flex flex-col justify-between min-h-[155px] sm:min-h-[180px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-700/40 font-mono text-[11px] font-semibold">
                        {step.num}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-[#86868B] dark:text-[#71717A]">
                        {step.stepLabel}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold tracking-tight mt-3 sm:mt-4 text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-[11px] sm:text-[13px] leading-relaxed mt-1.5 sm:mt-2 text-[#6E6E73] dark:text-[#A1A1AA]">
                    {step.desc}
                  </p>
                </AppleCard>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid Section (2 Cards Per Row on Mobile) */}
        <section
          id="features"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 space-y-8 sm:space-y-10 scroll-mt-16"
        >
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Platform Capabilities
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Everything the workflow needs.
            </h2>
            <p className="text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1AA]">
              Engineered for institutional attendance operations, GPS policy enforcement, and
              transparent administrative oversight.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {workflowFeatures.map((item, idx) => (
              <AppleCard
                key={item.num}
                delayMs={(idx % 4) * 45}
                className="p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-3 sm:mb-4">
                    <span className="font-mono text-[11px] font-medium text-[#86868B] dark:text-[#71717A]">
                      {item.num}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-full border border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#1C1C20] text-[#424245] dark:text-[#D4D4D8]">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-[15px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-[13px] text-[#6E6E73] dark:text-[#A1A1AA] mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </AppleCard>
            ))}
          </div>
        </section>

        {/* Privacy & Security Section */}
        <section
          id="security"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 scroll-mt-16"
        >
          <AppleCard className="p-5 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <span className="hidden sm:inline-flex w-10 h-10 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C20] border border-black/[0.06] dark:border-white/[0.08] items-center justify-center text-sm shrink-0">
                🔒
              </span>
              <p className="text-xs sm:text-sm text-[#424245] dark:text-[#B4B4BC] leading-relaxed">
                Location and camera permissions are accessed strictly during active attendance
                check-in and encrypted end-to-end.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-full sm:w-auto shrink-0 bg-[#1D1D1F] dark:bg-white hover:bg-[#333336] dark:hover:bg-[#E4E4E7] text-white dark:text-[#0B0B0C] font-medium text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-xs transition-all cursor-pointer"
            >
              Proceed to Login →
            </button>
          </AppleCard>
        </section>
      </main>

      {/* Apple-Style Footer: Brand + Quick Links + Connect & Contact */}
      <footer
        id="connect"
        className="bg-[#F5F5F7]/90 dark:bg-[#111114] border-t border-black/[0.06] dark:border-white/[0.08] scroll-mt-16 transition-colors duration-300"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-5 space-y-3.5">
              <div className="flex items-center gap-3">
                <img
                  src={brandLogo}
                  alt="WorksyHQ Logo"
                  className="h-8 w-auto max-w-[140px] object-contain rounded-md"
                />
              </div>
              <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1AA] leading-relaxed max-w-sm">
                Verified campus and office attendance with real-time GPS geofencing, live selfie
                capture, and structured administrative oversight.
              </p>
              <div className="inline-flex items-center gap-2 bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] rounded-full px-3 py-1 text-[11px] font-mono text-[#6E6E73] dark:text-[#A1A1AA]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                <span>NIELIT Agartala · Tripura</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#86868B] dark:text-[#71717A]">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium text-[#424245] dark:text-[#B4B4BC]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('how-it-works')}
                    className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    How it works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('features')}
                    className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Platform features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('security')}
                    className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Privacy &amp; security
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Employee / Admin Portal
                  </button>
                </li>
              </ul>
            </div>

            {/* Connect & Contact Us */}
            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#86868B] dark:text-[#71717A]">
                Connect &amp; Contact Us
              </h3>
              <div className="bg-white/95 dark:bg-[#141416]/95 border border-black/[0.06] dark:border-white/[0.08] rounded-2xl p-4 space-y-3 shadow-2xs">
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B] dark:text-[#71717A]">
                    Support &amp; Inquiries
                  </div>
                  <a
                    href="mailto:support@letsbharat.com"
                    className="text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors break-all"
                  >
                    support@letsbharat.com
                  </a>
                </div>

                <div className="space-y-1 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#86868B] dark:text-[#71717A]">
                    Campus Reference
                  </div>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
                    NIELIT Agartala, Agartala, Tripura
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="bg-[#1D1D1F] dark:bg-white hover:bg-[#333336] dark:hover:bg-[#E4E4E7] text-white dark:text-[#0B0B0C] text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="bg-[#F5F5F7] dark:bg-[#1C1C20] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.07] dark:border-white/[0.08] text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
                  >
                    {isInstalled ? 'Installed' : 'Install App'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-10 pt-6 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
            <p>© {new Date().getFullYear()} WorksyHQ · LetsBharat. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection('security')}
                className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors cursor-pointer"
              >
                Guidelines
              </button>
              <a
                href="mailto:support@letsbharat.com"
                className="hover:text-[#1D1D1F] dark:hover:text-white transition-colors"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}