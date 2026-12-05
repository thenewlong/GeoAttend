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

  const [locationStatus, setLocationStatus] = useState('');
  const [coords, setCoords] = useState(null);
  const [distance, setDistance] = useState(null);
  const [isInside, setIsInside] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [faceDescriptor, setFaceDescriptor] = useState(null);
  const [faceStatus, setFaceStatus] = useState('');
  const [scanningFace, setScanningFace] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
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

  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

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

  const verifyLocation = () => {
    setErrorMsg('');
    setLocationStatus('Fetching real-time GPS coordinates...');

    if (!navigator.geolocation) {
      setIsInside(false);
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        const accuracy = position.coords.accuracy || 0;
        const dist = Math.round(calculateDistance(userLat, userLng, CAMPUS_LAT, CAMPUS_LNG));

        setCoords({ lat: userLat, lng: userLng, accuracy });
        setDistance(dist);

        if (dist <= ALLOWED_RADIUS) {
          setIsInside(true);
          setLocationStatus(
            `Verified! Inside NIELIT Agartala zone (${dist}m away, accuracy ±${Math.round(accuracy)}m).`
          );
        } else {
          setIsInside(false);
          setLocationStatus(
            `Outside radius! You are ${dist}m away (Limit: ${ALLOWED_RADIUS}m).`
          );
        }
      },
      (error) => {
        setIsInside(false);
        setLocationStatus('Location error: ' + error.message);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const startCamera = async () => {
    setErrorMsg('');
    setCapturedImage(null);
    setFaceDescriptor(null);
    setFaceStatus('');
    stopCameraTracks();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      stopCameraTracks();
      setErrorMsg('Camera access denied or unavailable: ' + err.message);
    }
  };

  const capturePhoto = async () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const width = video.videoWidth || 480;
    const height = video.videoHeight || 360;

    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopCameraTracks();

    try {
      setScanningFace(true);
      setErrorMsg('');
      setFaceStatus('Verifying live face geometry...');

      await ensureFaceModelsLoaded();
      const detections = await faceapi
        .detectAllFaces(canvas)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detections.length === 0) {
        setCapturedImage(null);
        setFaceDescriptor(null);
        setFaceStatus('');
        setErrorMsg('Face detect nahi hua. Clear front selfie ke liye Retake karein.');
        return;
      }

      if (detections.length > 1) {
        setCapturedImage(null);
        setFaceDescriptor(null);
        setFaceStatus('');
        setErrorMsg('Frame mein sirf 1 employee ka face hona chahiye.');
        return;
      }

      const descriptorArray = Array.from(detections[0].descriptor);
      setCapturedImage(dataUrl);
      setFaceDescriptor(descriptorArray);
      setFaceStatus('Live face captured & ready for backend verification');
    } catch (err) {
      setCapturedImage(null);
      setFaceDescriptor(null);
      setFaceStatus('');
      setErrorMsg(err.message || 'Face scan failed. Check /models folder.');
    } finally {
      setScanningFace(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!coords || !isInside) {
      setErrorMsg('Pehle campus geofence ke andar GPS location verify karein.');
      return;
    }

    if (!capturedImage || !Array.isArray(faceDescriptor) || faceDescriptor.length !== 128) {
      setErrorMsg('Pehle live selfie capture aur face scan complete karein.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await apiRequest('/attendance', {
        method: 'POST',
        body: {
          lat: coords.lat,
          lng: coords.lng,
          accuracy: coords.accuracy,
          selfieBase64: capturedImage,
          faceDescriptor,
        },
      });

      setSubmittedRecord(data.record);
      if (typeof onSuccess === 'function') {
        onSuccess(data.record);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Attendance submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    stopCameraTracks();
    setSubmittedRecord(null);
    setCapturedImage(null);
    setFaceDescriptor(null);
    setFaceStatus('');
    setScanningFace(false);
    setIsInside(false);
    setCoords(null);
    setDistance(null);
    setLocationStatus('');
    setErrorMsg('');
  };

  if (submittedRecord) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-gray-200 p-8 rounded-2xl shadow-sm text-center space-y-5 mt-8">
        <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold border border-emerald-200">
          ✓
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          Attendance Logged Successfully
        </h2>
        <p className="text-sm text-gray-600">
          Ref: <b>{submittedRecord.ref_code}</b> · Distance: <b>{submittedRecord.distance_meters}m</b> · Status:{' '}
          <span className="text-emerald-700 font-semibold">{submittedRecord.status}</span>
        </p>
        {submittedRecord.selfie_url && (
          <img
            src={submittedRecord.selfie_url}
            alt="Uploaded selfie"
            className="w-32 h-24 object-cover rounded-xl mx-auto border border-gray-200 shadow-sm"
          />
        )}
        <button
          type="button"
          onClick={resetForm}
          className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer"
        >
          Mark Another Entry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto bg-white border border-gray-200/80 p-8 rounded-2xl shadow-sm space-y-6 mt-6"
    >
      <div className="border-b border-gray-100 pb-5">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            Employee Verification Portal
          </span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 mt-1">
          Mark Attendance
        </h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Authenticate via GPS geofence, 1:1 face scan, and live selfie (uploaded securely via backend to ImgBB &amp; PostgreSQL).
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Step 1: GPS Geofence Verification */}
      <div className="border border-gray-200/80 p-5 rounded-xl bg-gray-50/40 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-medium">
              1
            </span>
            Geofence Verification (NIELIT Agartala)
          </h3>
          {isInside && (
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-3 py-1 rounded-full font-medium">
              Verified ({distance}m)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={verifyLocation}
          className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-all cursor-pointer"
        >
          Check My Location
        </button>

        {locationStatus && (
          <p className="text-xs font-medium text-gray-600 bg-white border border-gray-200 p-2.5 rounded-lg">
            {locationStatus}
          </p>
        )}
      </div>

      {/* Step 2: Live Selfie Capture + Face Descriptor */}
      {isInside && (
        <div className="border border-gray-200/80 p-5 rounded-xl bg-gray-50/40 space-y-4">
          <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-medium">
              2
            </span>
            Live Selfie &amp; Face Verification
          </h3>

          {scanningFace && (
            <p className="text-xs font-medium text-gray-600 bg-white border border-gray-200 p-2.5 rounded-lg">
              {faceStatus || 'Scanning face...'}
            </p>
          )}

          {!cameraActive && !capturedImage && (
            <button
              type="button"
              disabled={scanningFace}
              onClick={startCamera}
              className="bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-all cursor-pointer"
            >
              {scanningFace ? 'Scanning Face...' : 'Open Camera Feed'}
            </button>
          )}

          {cameraActive && (
            <div className="space-y-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-w-xs h-48 border border-gray-200 rounded-xl object-cover bg-black shadow-inner"
              />
              <div>
                <button
                  type="button"
                  disabled={scanningFace}
                  onClick={capturePhoto}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-all cursor-pointer"
                >
                  {scanningFace ? 'Scanning Face...' : 'Capture Snapshot'}
                </button>
              </div>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />

          {capturedImage && faceDescriptor && (
            <div className="space-y-3">
              <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 p-2 rounded-lg inline-block">
                ✓ {faceStatus || 'Snapshot & face descriptor ready for backend upload'}
              </p>
              <div>
                <img
                  src={capturedImage}
                  alt="Selfie preview"
                  className="w-32 h-24 border border-gray-200 rounded-xl object-cover shadow-sm"
                />
              </div>
              <div>
                <button
                  type="button"
                  disabled={scanningFace}
                  onClick={startCamera}
                  className="text-xs text-gray-600 hover:text-gray-900 font-medium underline cursor-pointer"
                >
                  Retake photo
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Final Submit */}
      {isInside && capturedImage && faceDescriptor && (
        <button
          type="submit"
          disabled={submitting || scanningFace}
          className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white p-3.5 rounded-xl font-semibold text-sm shadow-sm tracking-wide transition-all cursor-pointer"
        >
          {submitting ? 'Uploading to ImgBB & Saving to DB...' : 'Submit Verified Attendance'}
        </button>
      )}
    </form>
  );
}