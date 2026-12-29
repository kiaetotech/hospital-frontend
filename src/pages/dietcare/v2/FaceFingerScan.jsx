import React, { useCallback, useEffect, useRef, useState } from 'react';
import api from '../../../services/api';

const CONSENT_TEXT = 'I understand this web feature uses my phone camera locally to check whether my face or fingertip is visible. Camera frames are processed in this browser and are not uploaded or stored. This does not measure pulse, blood pressure, oxygen, glucose or diagnose any condition.';
const DETECTOR_VERSION = 'web-presence-check-1.0.0';
const FACE_MODEL_URL = process.env.REACT_APP_HEALTH_SCAN_FACE_MODEL_URL || 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite';
const MEDIAPIPE_WASM_URL = process.env.REACT_APP_MEDIAPIPE_WASM_URL || 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';

const isMobileBrowser = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');

function sampleFrame(video, canvas, ctx) {
  const w = 160, h = 120;
  canvas.width = w; canvas.height = h;
  ctx.drawImage(video, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

function fingerContactCheck(imageData) {
  const { data, width, height } = imageData;
  let centreSkin = 0, centreTotal = 0, lumaSum = 0;
  const x0 = Math.floor(width * 0.30), x1 = Math.floor(width * 0.70);
  const y0 = Math.floor(height * 0.20), y1 = Math.floor(height * 0.80);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const Y = 0.299 * r + 0.587 * g + 0.114 * b;
      const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      lumaSum += Y;
      const skin = Y > 40 && Y < 245 && Cr > 132 && Cr < 178 && Cb > 77 && Cb < 130;
      if (skin) centreSkin += 1;
      centreTotal += 1;
    }
  }
  const skinRatio = centreTotal ? centreSkin / centreTotal : 0;
  const meanLuma = centreTotal ? lumaSum / centreTotal : 0;
  let variance = 0;
  for (let y = y0; y < y1; y += 4) {
    for (let x = x0; x < x1; x += 4) {
      const i = (y * width + x) * 4;
      const Y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      variance += (Y - meanLuma) ** 2;
    }
  }
  variance /= Math.max(1, ((y1 - y0) / 4) * ((x1 - x0) / 4));
  const excessiveMotion = variance > 2200;
  const poorLighting = meanLuma < 28 || meanLuma > 245;
  const likelyFinger = skinRatio > 0.45 && !excessiveMotion && !poorLighting;
  return { likelyFinger, skinRatio, meanLuma, excessiveMotion, poorLighting };
}

export default function FaceFingerScan() {
  const videoRef = useRef(null);
  const detectorRef = useRef(null);
  const streamRef = useRef(null);
  const animRef = useRef(null);
  const canvasRef = useRef(null);
  const activeRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [consentChecked, setConsentChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [scanLabel, setScanLabel] = useState('');

  const stopCamera = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = null;
    if (streamRef.current) streamRef.current.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (detectorRef.current) { try { detectorRef.current.close(); } catch (_) {} }
    detectorRef.current = null;
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [s, h] = await Promise.all([api.get('/dietcare/scan/status'), api.get('/dietcare/scan/history?limit=8')]);
      setStatus(s.data.data || null); setHistory(h.data.data || []);
    } catch (e) { setError(e.response?.data?.message || 'Unable to load scan status.'); }
  }, []);

  useEffect(() => { loadData(); return () => stopCamera(); }, [loadData, stopCamera]);

  async function updateConsent(action) {
    setBusy(true); setError(''); setMessage('');
    try { await api.post('/dietcare/scan/consent', { action }); setConsentChecked(false); setMessage(action === 'granted' ? 'Camera presence-check consent saved.' : 'Camera consent withdrawn.'); await loadData(); }
    catch (e) { setError(e.response?.data?.message || 'Unable to update consent.'); } finally { setBusy(false); }
  }

  async function closeSession(sessionId, modality, startedAt, frames, detections, flags, cancelled = false) {
    const durationSeconds = Math.max(0, Math.round((Date.now() - startedAt) / 1000));
    const detected = detections >= 12 && durationSeconds >= 10 && frames >= 10;
    try {
      const r = await api.patch(`/dietcare/scan/sessions/${sessionId}/complete`, {
        status: cancelled ? 'cancelled' : (detected ? 'completed' : 'failed'),
        durationSeconds, framesAnalyzed: frames, detectionCount: detections,
        clientReportedPresence: detected, qualityFlags: [...new Set(flags)], detectorVersion: DETECTOR_VERSION
      });
      setMessage(r.data.data?.message || 'Scan session closed.');
    } catch (e) { setError(e.response?.data?.message || 'Unable to save scan session.'); }
    finally { activeRef.current = null; stopCamera(); setBusy(false); setProgress(0); setScanLabel(''); await loadData(); }
  }

  async function startScan(modality) {
    if (!status?.consentGranted) { setError('Grant consent first.'); return; }
    setBusy(true); setError(''); setMessage(''); setProgress(0);
    let sessionId = null;
    try {
      const created = await api.post('/dietcare/scan/sessions', { modality, browser: navigator.userAgent, platform: isMobileBrowser() ? 'mobile_web' : 'desktop_web', detectorVersion: DETECTOR_VERSION });
      sessionId = created.data.data.sessionId;
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera not available in this browser.');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: modality === 'face' ? 'user' : { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30, max: 30 } } });
      streamRef.current = stream;
      const video = videoRef.current; if (!video) throw new Error('Camera preview unavailable.');
      video.srcObject = stream; await video.play();

      let detector = null; const flags = [];
      if (modality === 'face') {
        const vision = await import('@mediapipe/tasks-vision');
        const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
        detector = await vision.FaceDetector.createFromOptions(fileset, { baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' }, runningMode: 'VIDEO', minDetectionConfidence: 0.65 });
        detectorRef.current = detector;
      } else {
        const track = stream.getVideoTracks()[0]; let torch = false;
        try { const caps = track.getCapabilities ? track.getCapabilities() : {}; if (caps.torch) { await track.applyConstraints({ advanced: [{ torch: true }] }); torch = true; } } catch (_) {}
        if (!torch) flags.push('torch_unavailable');
      }

      activeRef.current = { sessionId, modality, startedAt: Date.now(), frames: 0, detections: 0, flags, lastSampleAt: 0, cancelled: false, motionStreak: 0, lightingStreak: 0 };
      setScanLabel(modality === 'face' ? 'Keep your full face inside the guide and remain still.' : 'Gently cover the rear camera with your fingertip — do not press hard.');
      const sampleCanvas = canvasRef.current; const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      const loop = (ts) => {
        const active = activeRef.current; if (!active) return;
        if (active.cancelled) { closeSession(sessionId, modality, active.startedAt, active.frames, active.detections, active.flags, true); return; }
        if (ts - active.lastSampleAt >= 200 && video.readyState >= 2) {
          active.lastSampleAt = ts; active.frames += 1;
          try {
            if (modality === 'face') {
              const result = detector.detectForVideo(video, ts);
              if ((result.detections || []).length > 0) active.detections += 1;
            } else {
              const frame = sampleFrame(video, sampleCanvas, ctx);
              const check = fingerContactCheck(frame);
              if (check.likelyFinger) active.detections += 1;
              if (check.excessiveMotion) active.motionStreak += 1; else active.motionStreak = 0;
              if (check.poorLighting) active.lightingStreak += 1; else active.lightingStreak = 0;
            }
          } catch (_) { active.flags.push('camera_interrupted'); }
          setProgress(Math.min(100, Math.round(((Date.now() - active.startedAt) / 15000) * 100)));
        }
        if (Date.now() - active.startedAt >= 15000) {
          if (active.detections < 12) active.flags.push(modality === 'face' ? 'face_not_found' : 'finger_not_covering_camera');
          if (active.motionStreak >= 5) active.flags.push('excessive_motion');
          if (active.lightingStreak >= 5) active.flags.push('poor_lighting');
          closeSession(sessionId, modality, active.startedAt, active.frames, active.detections, active.flags);
          return;
        }
        animRef.current = requestAnimationFrame(loop);
      };
      animRef.current = requestAnimationFrame(loop);
    } catch (e) {
      if (sessionId) { try { await api.patch(`/dietcare/scan/sessions/${sessionId}/complete`, { status: 'failed', durationSeconds: 0, framesAnalyzed: 0, detectionCount: 0, clientReportedPresence: false, qualityFlags: ['camera_interrupted'] }); } catch (_) {} }
      stopCamera(); setBusy(false); setError(e.response?.data?.message || e.message || 'Unable to start camera scan.'); await loadData();
    }
  }

  const cancelScan = () => { if (activeRef.current) activeRef.current.cancelled = true; };
  const dueText = item => !item ? 'Loading…' : item.due ? 'Available now' : `Available after ${new Date(item.nextAvailableAt).toLocaleDateString()}`;

  return <div className="dietcare-v2-section dc-health-scan">
    <header><h2>Weekly face &amp; fingertip check</h2><p>Use your phone camera to check face or fingertip positioning. This first web release records camera-target presence only; it does not measure vital signs.</p></header>
    {error && <p role="alert" className="dcv2-error">{error}</p>}
    {message && <p role="status" className="dcv2-notice">{message}</p>}

    <section className="dc-health-scan__consent">
      <h2>Camera privacy and consent</h2>
      <p>{CONSENT_TEXT}</p>
      {status?.consentGranted ? (
        <div><p role="status">Consent is active for this notice version.</p><button type="button" className="dc-health-scan__secondary" disabled={busy} onClick={() => updateConsent('withdrawn')}>Withdraw camera consent</button></div>
      ) : (
        <div><label className="dc-health-scan__consent-check"><input type="checkbox" checked={consentChecked} onChange={e => setConsentChecked(e.target.checked)} />I have read and agree to this camera-processing notice.</label><button type="button" disabled={!consentChecked || busy} onClick={() => updateConsent('granted')}>Grant consent</button></div>
      )}
    </section>

    <section className="dc-health-scan__cards">
      <article><h3>Face camera</h3><p>Front camera · face-presence detection · 15-second check</p><p><strong>Weekly status:</strong> {dueText(status?.schedule?.face)}</p><button type="button" disabled={busy || !status?.consentGranted || !status?.schedule?.face?.due} onClick={() => startScan('face')}>Start face check</button></article>
      <article><h3>Fingertip camera</h3><p>Rear camera + flash where supported · fingertip-contact detection</p><p><strong>Weekly status:</strong> {dueText(status?.schedule?.finger)}</p><button type="button" disabled={busy || !status?.consentGranted || !status?.schedule?.finger?.due} onClick={() => startScan('finger')}>Start fingertip check</button></article>
    </section>

    {busy && <section className="dc-health-scan__live" aria-live="polite">
      <h3>{scanLabel || 'Preparing camera…'}</h3>
      <video ref={videoRef} autoPlay muted playsInline aria-label="Live camera preview" />
      <div className="dc-health-scan__progress"><span style={{ width: `${progress}%` }} /></div>
      <p>{progress}% · Camera frames are processed in this browser and are not uploaded.</p>
      {scanLabel && <button type="button" className="dc-health-scan__secondary" onClick={cancelScan}>Stop check</button>}
    </section>}

    <canvas ref={canvasRef} width="160" height="120" className="dc-health-scan__hidden-canvas" aria-hidden="true" />

    <section><h2>Recent scan checks</h2>
      {history.length ? <ul className="dc-health-scan__history">{history.map(item => <li key={item._id}><strong>{item.modality === 'face' ? 'Face' : 'Fingertip'} · {item.status}</strong><span>{new Date(item.createdAt || item.startedAt).toLocaleString()}</span><small>Presence check only · no vital signs measured</small></li>)}</ul> : <p>No scan checks recorded yet.</p>}
    </section>
    <small className="dc-health-scan__disclaimer">This is an early camera-presence prototype, not a medical device or a validated physiological measurement. Do not use it to make diet, medication or medical decisions. All other DietCare nutrition features remain available without completing a camera check.</small>
  </div>;
}