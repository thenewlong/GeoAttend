import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { apiRequest } from '../api/client';

let faceModelsLoaded = false;

async function ensureFaceModelsLoaded() {
  if (faceModelsLoaded) return;
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
    faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
    faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
  ]);
  faceModelsLoaded = true;
}

export default function Attendance({ onSuccess }) {
  // NIELIT Agartala coordinates
  const CAMPUS_LAT = 23.865;
  const CAMPUS_LNG = 91.3353;
  const ALLOWED_RADIUS = 7600; // meters

  const [stepPhase, setStepPhase] = useState('idle'); // 'idle' | 'locating' | 'camera' | 'scanning' | 'submitting' | 'done'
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

  const submitAttendanceAuto = useCallback(
    async (gpsData, selfieBase64, descriptorArray) => {
      setStepPhase('submitting');
      setStatusText('Verifying face & saving attendance...');

      const data = await apiRequest('/attendance', {
        method: 'POST',
        body: {
          lat: gpsData.lat,
          lng: gpsData.lng,
          accuracy: gpsData.accuracy,
          selfieBase64,
          faceDescriptor: descriptorArray,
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
    const maxW = 640;
    const scale = rawW > maxW ? maxW / rawW : 1;
    const width = Math.round(rawW * scale);
    const height = Math.round(rawH * scale);

    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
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
      setStepPhase('scanning');
      setStatusText('Scanning face...');

      await ensureFaceModelsLoaded();
      const detections = await faceapi
        .detectAllFaces(canvas)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detections.length === 0) {
        captureLockedRef.current = false;
        setStepPhase('idle');
        setStatusText('');
        setErrorMsg('Face detect nahi hua. Dobara 1-click try karein aur camera ke saamne dekhein.');
        return;
      }

      if (detections.length > 1) {
        captureLockedRef.current = false;
        setStepPhase('idle');
        setStatusText('');
        setErrorMsg('Frame mein sirf 1 face hona chahiye. Dobara 1-click try karein.');
        return;
      }

      const descriptorArray = Array.from(detections[0].descriptor);
      await submitAttendanceAuto(gpsData, dataUrl, descriptorArray);
    } catch (err) {
      captureLockedRef.current = false;
      setStepPhase('idle');
      setStatusText('');
      setErrorMsg(err.message || 'Auto attendance failed.');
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
      setStatusText('Align face · Auto-capturing...');

      // Auto-capture shortly after camera stream stabilizes (~1.4s)
      autoCaptureTimerRef.current = setTimeout(() => {
        captureAndSubmit();
      }, 1400);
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
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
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
    stepPhase === 'scanning' ||
    stepPhase === 'submitting';

  if (submittedRecord) {
    return (
      <div className="max-w-md mx-auto bg-white border border-slate-200/90 p-6 sm:p-7 rounded-xl shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] text-center space-y-4 mt-4 text-slate-900 antialiased">
        <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto text-lg font-semibold border border-emerald-200">
          ✓
        </div>
        <div className="space-y-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700">
            Verified &amp; Saved
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">
            Attendance Marked
          </h2>
        </div>
        <p className="text-xs sm:text-[13px] text-slate-600">
          Ref: <span className="font-mono font-semibold text-slate-900">{submittedRecord.ref_code}</span> ·{' '}
          Distance: <span className="font-mono font-semibold text-slate-900">{submittedRecord.distance_meters}m</span> ·{' '}
          <span className="text-emerald-700 font-medium">{submittedRecord.status}</span>
        </p>
        {submittedRecord.selfie_url && (
          <img
            src={submittedRecord.selfie_url}
            alt="Uploaded selfie"
            className="w-28 h-24 object-cover rounded-lg mx-auto border border-slate-200"
          />
        )}
        <button
          type="button"
          onClick={resetForm}
          className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-slate-200/90 p-5 sm:p-6 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5 text-slate-900 antialiased">
      <div className="border-b border-slate-100 pb-4 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            <span>One-Click Check-In</span>
          </span>
          <span className="text-[11px] font-mono text-slate-400">NIELIT Agartala</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-slate-950">
          Quick Attendance
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          One click checks campus GPS, captures live face, and marks attendance automatically.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-50/80 border border-rose-200 text-rose-700 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {statusText && (
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-700 text-xs font-medium flex items-center justify-between gap-2">
          <span>{statusText}</span>
          {distance !== null && isInside && (
            <span className="font-mono text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full shrink-0">
              {distance}m
            </span>
          )}
        </div>
      )}

      {/* Live Camera Preview during auto-capture */}
      {cameraActive && (
        <div className="space-y-2">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-52 border border-slate-200 rounded-xl object-cover bg-slate-950"
          />
          <p className="text-[11px] font-mono text-slate-500 text-center">
            Capturing face automatically...
          </p>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {!cameraActive && capturedImage && busy && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <img
            src={capturedImage}
            alt="Captured preview"
            className="w-14 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
          />
          <div className="text-xs text-slate-600">
            <div className="font-medium text-slate-900">
              {stepPhase === 'scanning' ? 'Matching face descriptor...' : 'Saving attendance...'}
            </div>
            <div className="text-[11px] text-slate-400">No extra submit needed</div>
          </div>
        </div>
      )}

      {/* Single Action Button (Auto-submits without separate Submit button) */}
      <button
        type="button"
        disabled={busy}
        onClick={handleOneClickAttendance}
        className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white py-3.5 px-4 rounded-xl font-medium text-sm shadow-xs transition-all cursor-pointer"
      >
        {busy ? statusText || 'Processing...' : 'Mark Attendance Now'}
      </button>

      {coords && (
        <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pt-1">
          <span>GPS: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</span>
          <span>Radius: {ALLOWED_RADIUS}m</span>
        </div>
      )}
    </div>
  );
}