import React, { useState, useRef, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';

export default function Attendance({ onSuccess }) {
  // NIELIT Agartala coordinates
  const CAMPUS_LAT = 23.865;
  const CAMPUS_LNG = 91.3353;
  const ALLOWED_RADIUS = 7600; // meters

  const [stepPhase, setStepPhase] = useState('idle'); // 'idle' | 'locating' | 'camera' | 'submitting' | 'done'
  const [statusText, setStatusText] = useState('');
  const [coords, setCoords] = useState(null);
  const [distance, setDistance] = useState(null);
  const [isInside, setIsInside] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const activeCoordsRef = useRef(null);
  const autoCaptureTimerRef = useRef(null);
  const captureLockedRef = useRef(false);
  const [cameraActive, setCameraActive] = useState(false);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  };

  const clearAutoCaptureTimer = useCallback(() => {
    if (autoCaptureTimerRef.current) {
      clearTimeout(autoCaptureTimerRef.current);
      autoCaptureTimerRef.current = null;
    }
  }, []);

  const stopCameraTracks = useCallback(() => {
    clearAutoCaptureTimer();
    captureLockedRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, [clearAutoCaptureTimer]);

  const formatError = (err, fallback) => {
    if (
      !navigator.onLine ||
      /ERR_INTERNET_DISCONNECTED|Failed to fetch|NetworkError/i.test(err?.message || '')
    ) {
      return 'Internet connection disconnected hai. Net check karke dobara Mark Attendance Now dabayein.';
    }
    const detail = err?.data?.details || err?.details;
    const base = err?.data?.error || err?.message || fallback;
    return detail ? `${base} (${detail})` : base;
  };

  const submitAttendanceAuto = useCallback(
    async (gpsData, selfieBase64) => {
      setStepPhase('submitting');
      setStatusText('Saving selfie & attendance...');

      const data = await apiRequest('/attendance', {
        method: 'POST',
        body: {
          lat: gpsData.lat,
          lng: gpsData.lng,
          accuracy: gpsData.accuracy,
          selfieBase64,
        },
      });

      setSubmittedRecord(data.record);
      setStepPhase('done');
      setStatusText('Attendance marked automatically.');

      if (typeof onSuccess === 'function') {
        onSuccess(data.record);
      }
    },
    [onSuccess]
  );

  const captureAndSubmit = useCallback(async () => {
    if (captureLockedRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const gpsData = activeCoordsRef.current;

    if (!canvas || !video || !gpsData) return;
    if (video.readyState < 2) {
      autoCaptureTimerRef.current = setTimeout(() => {
        captureAndSubmit();
      }, 350);
      return;
    }

    captureLockedRef.current = true;
    clearAutoCaptureTimer();

    const rawW = video.videoWidth || 480;
    const rawH = video.videoHeight || 360;
    const maxW = 480;
    const scale = rawW > maxW ? maxW / rawW : 1;
    const width = Math.round(rawW * scale);
    const height = Math.round(rawH * scale);

    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
    setCapturedImage(dataUrl);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);

    try {
      await submitAttendanceAuto(gpsData, dataUrl);
    } catch (err) {
      captureLockedRef.current = false;
      setStepPhase('idle');
      setStatusText('');
      setErrorMsg(formatError(err, 'Auto attendance failed.'));
    }
  }, [clearAutoCaptureTimer, submitAttendanceAuto]);

  const startCameraAndAutoCapture = useCallback(async () => {
    try {
      setStepPhase('camera');
      setStatusText('Opening camera...');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);
      setStatusText('Auto-capturing selfie...');

      autoCaptureTimerRef.current = setTimeout(() => {
        captureAndSubmit();
      }, 1200);
    } catch (err) {
      stopCameraTracks();
      setStepPhase('idle');
      setStatusText('');
      setErrorMsg('Camera access denied or unavailable: ' + err.message);
    }
  }, [captureAndSubmit, stopCameraTracks]);

  // Attach active media stream once <video> element is mounted in DOM
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  useEffect(() => {
    return () => {
      stopCameraTracks();
    };
  }, [stopCameraTracks]);

  const handleOneClickAttendance = () => {
    setErrorMsg('');
    setCapturedImage(null);
    setSubmittedRecord(null);
    setIsInside(false);
    setCoords(null);
    setDistance(null);
    activeCoordsRef.current = null;
    stopCameraTracks();

    if (!navigator.geolocation) {
      setStepPhase('idle');
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setStepPhase('locating');
    setStatusText('Checking GPS location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        const accuracy = position.coords.accuracy || 0;
        const dist = Math.round(calculateDistance(userLat, userLng, CAMPUS_LAT, CAMPUS_LNG));

        const gpsObj = { lat: userLat, lng: userLng, accuracy };
        activeCoordsRef.current = gpsObj;
        setCoords(gpsObj);
        setDistance(dist);

        if (dist > ALLOWED_RADIUS) {
          setIsInside(false);
          setStepPhase('idle');
          setStatusText('');
          setErrorMsg(`Campus radius se bahar hain (${dist}m away; limit ${ALLOWED_RADIUS}m).`);
          return;
        }

        setIsInside(true);
        setStatusText(`Inside campus (${dist}m) · Starting camera...`);
        await startCameraAndAutoCapture();
      },
      (error) => {
        setIsInside(false);
        setStepPhase('idle');
        setStatusText('');
        setErrorMsg('Location error: ' + error.message);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const resetForm = () => {
    stopCameraTracks();
    activeCoordsRef.current = null;
    setStepPhase('idle');
    setStatusText('');
    setSubmittedRecord(null);
    setCapturedImage(null);
    setIsInside(false);
    setCoords(null);
    setDistance(null);
    setErrorMsg('');
  };

  const busy =
    stepPhase === 'locating' ||
    stepPhase === 'camera' ||
    stepPhase === 'submitting';

  if (submittedRecord) {
    return (
      <div className="w-full max-w-md sm:max-w-lg mx-auto px-3 sm:px-0 mt-3 sm:mt-6 antialiased">
        <div className="bg-[#F8FAFC] dark:bg-[#14161A] border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 rounded-3xl shadow-[0_12px_32px_-18px_rgba(15,23,42,0.16)] text-center space-y-5 text-slate-800 dark:text-[#E6E8EC]">
          <div className="w-12 h-12 bg-emerald-500/12 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 rounded-full flex items-center justify-center mx-auto text-base font-semibold border border-emerald-500/25">
            ✓
          </div>
          <div className="space-y-1">
            <div className="text-[11px] font-medium uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
              Verified &amp; Saved
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-[#F3F4F6]">
              Attendance Marked
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#A0A6B2] leading-relaxed">
            Ref:{' '}
            <span className="font-mono font-medium text-slate-800 dark:text-[#E6E8EC]">
              {submittedRecord.ref_code}
            </span>{' '}
            · Distance:{' '}
            <span className="font-mono font-medium text-slate-800 dark:text-[#E6E8EC]">
              {submittedRecord.distance_meters}m
            </span>{' '}
            ·{' '}
            <span className="text-emerald-700 dark:text-emerald-300 font-medium">
              {submittedRecord.status}
            </span>
          </p>
          {submittedRecord.selfie_url && (
            <img
              src={submittedRecord.selfie_url}
              alt="Saved selfie"
              className="w-28 h-24 sm:w-32 sm:h-28 object-cover rounded-2xl mx-auto border border-slate-200/90 dark:border-white/[0.1] shadow-2xs"
            />
          )}
          <button
            type="button"
            onClick={resetForm}
            className="w-full sm:w-auto bg-slate-800 dark:bg-[#E6E8EC] hover:bg-slate-700 dark:hover:bg-white text-[#F8FAFC] dark:text-[#111317] px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md sm:max-w-lg mx-auto px-3 sm:px-0 antialiased">
      <div className="bg-[#F8FAFC] dark:bg-[#14161A] border border-slate-200/80 dark:border-white/[0.08] p-5 sm:p-7 rounded-3xl shadow-[0_10px_28px_-18px_rgba(15,23,42,0.14)] space-y-5 text-slate-800 dark:text-[#E6E8EC]">
        <div className="border-b border-slate-200/70 dark:border-white/[0.07] pb-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span>One-Click Check-In</span>
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-[#8E95A2]">
              NIELIT Agartala
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-[#F3F4F6]">
            Quick Attendance
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-[#A0A6B2] leading-relaxed">
            One click checks campus GPS, captures live selfie, and marks attendance automatically.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-500/8 dark:bg-rose-500/12 border border-rose-300/80 dark:border-rose-400/25 text-rose-800 dark:text-rose-200 text-xs sm:text-[13px] font-medium leading-relaxed break-words">
            {errorMsg}
          </div>
        )}

        {statusText && (
          <div className="p-3.5 rounded-2xl bg-slate-100/90 dark:bg-[#1C1F26] border border-slate-200/80 dark:border-white/[0.07] text-slate-700 dark:text-[#CBD2DC] text-xs sm:text-[13px] font-medium flex items-center justify-between gap-3">
            <span className="leading-snug">{statusText}</span>
            {distance !== null && isInside && (
              <span className="font-mono text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-500/12 dark:bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 rounded-full shrink-0">
                {distance}m
              </span>
            )}
          </div>
        )}

        {cameraActive && (
          <div className="space-y-2.5">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-52 sm:h-60 border border-slate-200/90 dark:border-white/[0.1] rounded-2xl object-cover bg-slate-900"
            />
            <p className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-[#8E95A2] text-center">
              Capturing selfie automatically...
            </p>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />

        {!cameraActive && capturedImage && busy && (
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-100/90 dark:bg-[#1C1F26] border border-slate-200/80 dark:border-white/[0.07]">
            <img
              src={capturedImage}
              alt="Captured preview"
              className="w-14 h-12 sm:w-16 sm:h-14 rounded-xl object-cover border border-slate-200 dark:border-white/[0.1] shrink-0"
            />
            <div className="text-xs sm:text-[13px] text-slate-600 dark:text-[#A0A6B2]">
              <div className="font-medium text-slate-800 dark:text-[#E6E8EC]">
                Saving attendance...
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#8E95A2]">
                No extra submit needed
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleOneClickAttendance}
          className="w-full bg-slate-800 dark:bg-emerald-600 hover:bg-slate-700 dark:hover:bg-emerald-500 disabled:opacity-60 text-[#F8FAFC] dark:text-white py-3.5 px-5 rounded-2xl font-medium text-sm shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer"
        >
          {busy ? statusText || 'Processing...' : 'Mark Attendance Now'}
        </button>

        {coords && (
          <div className="text-[11px] font-mono text-slate-500 dark:text-[#8E95A2] flex items-center justify-between pt-1">
            <span>
              GPS: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </span>
            <span>Radius: {ALLOWED_RADIUS}m</span>
          </div>
        )}
      </div>
    </div>
  );
}