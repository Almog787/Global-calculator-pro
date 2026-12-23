import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Circle,
  Columns2,
  Download,
  Eye,
  EyeOff,
  Grid2X2,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  PenTool,
  PictureInPicture2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  ZoomIn,
} from 'lucide-react';
import type {
  PipPosition,
  PipSize,
  StageLayout,
  ZoomAnchorMode,
  ZoomKeyframe,
} from '../../lib/demoStudio/types';
import { createId } from '../../lib/demoStudio/types';
import {
  computeSmartZoomTransform,
  pickSupportedVideoMimeType,
} from '../../lib/demoStudio/exporters';

const REC_W = 1280;
const REC_H = 720;

interface ActiveSource {
  id: string;
  kind: 'screen' | 'camera' | 'canvas';
  label: string;
  stream: MediaStream;
  videoEl: HTMLVideoElement;
  muted: boolean;
}

interface MultiSourceRecorderProps {
  boardCanvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
  isHebrew: boolean;
}

export default function MultiSourceRecorder({
  boardCanvasRef,
  isHebrew,
}: MultiSourceRecorderProps) {
  const [sources, setSources] = useState<ActiveSource[]>([]);
  const [layout, setLayout] = useState<StageLayout>('pip');
  const [pipPos, setPipPos] = useState<PipPosition>('bottom-right');
  const [pipSize, setPipSize] = useState<PipSize>('md');
  const [micEnabled, setMicEnabled] = useState(true);
  const [smartZoomEnabled, setSmartZoomEnabled] = useState(true);
  const [defaultZoomScale, setDefaultZoomScale] = useState(1.65);
  const defaultEaseMs = 380;
  const [showWatermark, setShowWatermark] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [recordedDurationMs, setRecordedDurationMs] = useState(0);
  const [keyframes, setKeyframes] = useState<ZoomKeyframe[]>([]);
  const [isExportingEdited, setIsExportingEdited] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const reviewVideoRef = useRef<HTMLVideoElement | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const recStartRef = useRef<number>(0);
  const sourcesRef = useRef<ActiveSource[]>([]);
  const keyframesRef = useRef<ZoomKeyframe[]>([]);
  const [reviewTimeMs, setReviewTimeMs] = useState(0);
  const recordedBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    sourcesRef.current = sources;
  }, [sources]);

  useEffect(() => {
    keyframesRef.current = keyframes;
  }, [keyframes]);

  useEffect(() => {
    recordedBlobUrlRef.current = recordedBlobUrl;
  }, [recordedBlobUrl]);

  // Cleanup all streams & ObjectURLs on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sourcesRef.current.forEach((s) => s.stream.getTracks().forEach((t) => t.stop()));
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedBlobUrlRef.current) URL.revokeObjectURL(recordedBlobUrlRef.current);
    };
  }, []);

  const drawVideoCover = (
    ctx: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ) => {
    const vw = video.videoWidth || REC_W;
    const vh = video.videoHeight || REC_H;
    const scale = Math.max(dw / vw, dh / vh);
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = (vw - sw) / 2;
    const sy = (vh - sh) / 2;
    try {
      ctx.drawImage(video, sx, sy, sw, sh, dx, dy, dw, dh);
    } catch {
      // Video frame not ready yet
    }
  };

  const renderCompositeFrame = useCallback(
    (ctx: CanvasRenderingContext2D, timeMs: number) => {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, REC_W, REC_H);

      const active = sourcesRef.current;
      if (active.length === 0) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 24px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          isHebrew
            ? 'חברו עד 4 מקורות (מסך, מצלמה או לוח ציור) כדי להתחיל'
            : 'Connect up to 4 sources (Screen, Camera, or Canvas) to begin',
          REC_W / 2,
          REC_H / 2,
        );
        ctx.restore();
        return;
      }

      // Compute Smart Zoom camera during live recording
      const cam =
        isRecording && smartZoomEnabled
          ? computeSmartZoomTransform(keyframesRef.current, timeMs)
          : { scale: 1, x: 0.5, y: 0.5, activeKeyframeId: null };

      if (cam.scale > 1.001) {
        const tx = REC_W / 2 - cam.x * REC_W * cam.scale;
        const ty = REC_H / 2 - cam.y * REC_H * cam.scale;
        const clampedX = Math.min(0, Math.max(REC_W - REC_W * cam.scale, tx));
        const clampedY = Math.min(0, Math.max(REC_H - REC_H * cam.scale, ty));
        ctx.translate(clampedX, clampedY);
        ctx.scale(cam.scale, cam.scale);
      }

      if (layout === 'focus' || active.length === 1) {
        drawVideoCover(ctx, active[0].videoEl, 0, 0, REC_W, REC_H);
      } else if (layout === 'pip') {
        drawVideoCover(ctx, active[0].videoEl, 0, 0, REC_W, REC_H);
        const pipScale = pipSize === 'sm' ? 0.2 : pipSize === 'lg' ? 0.34 : 0.26;
        const pw = Math.round(REC_W * pipScale);
        const ph = Math.round(REC_H * pipScale);
        const pad = 22;
        const px = pipPos.includes('right') ? REC_W - pw - pad : pad;
        const py = pipPos.includes('bottom') ? REC_H - ph - pad : pad;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 16);
        ctx.fill();
        ctx.clip();
        drawVideoCover(ctx, active[1].videoEl, px, py, pw, ph);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 16);
        ctx.stroke();
      } else if (layout === 'split') {
        const gap = 8;
        const halfW = (REC_W - gap) / 2;
        drawVideoCover(ctx, active[0].videoEl, 0, 0, halfW, REC_H);
        drawVideoCover(ctx, active[1].videoEl, halfW + gap, 0, halfW, REC_H);
      } else {
        // grid (2..4 sources)
        const gap = 8;
        const cw = (REC_W - gap) / 2;
        const ch = (REC_H - gap) / 2;
        active.slice(0, 4).forEach((s, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          drawVideoCover(ctx, s.videoEl, col * (cw + gap), row * (ch + gap), cw, ch);
        });
      }

      ctx.restore();

      // Subtle PLG brand attribution badge
      if (showWatermark) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.roundRect(REC_W - 220, REC_H - 38, 204, 24, 12);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('globalcalcpro.com · Demo Studio', REC_W - 118, REC_H - 22);
        ctx.restore();
      }
    },
    [isHebrew, isRecording, layout, pipPos, pipSize, showWatermark, smartZoomEnabled],
  );

  // Continuous live composition preview loop
  useEffect(() => {
    const loop = () => {
      const canvas = stageCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const now = isRecording ? performance.now() - recStartRef.current : 0;
          if (isRecording) setElapsedMs(now);
          renderCompositeFrame(ctx, now);
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRecording, renderCompositeFrame]);

  const attachSource = (kind: ActiveSource['kind'], label: string, stream: MediaStream) => {
    const videoEl = document.createElement('video');
    videoEl.srcObject = stream;
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.play().catch(() => {});

    const src: ActiveSource = {
      id: createId('src'),
      kind,
      label,
      stream,
      videoEl,
      muted: kind !== 'camera',
    };

    stream.getVideoTracks().forEach((track) => {
      track.onended = () => {
        setSources((prev) => prev.filter((item) => item.id !== src.id));
      };
    });

    setSources((prev) => {
      if (prev.length >= 4) {
        stream.getTracks().forEach((t) => t.stop());
        return prev;
      }
      return [...prev, src];
    });
  };

  const addScreenSource = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setErrorMsg(
        isHebrew
          ? 'הדפדפן אינו תומך בלכידת מסך. מומלץ להשתמש בדפדפן Chrome/Edge שולחני.'
          : 'Screen capture is not supported in this browser. Please use desktop Chrome or Edge.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false,
      });
      attachSource(
        'screen',
        isHebrew ? `מסך ${sources.length + 1}` : `Screen ${sources.length + 1}`,
        stream,
      );
    } catch {
      setErrorMsg(
        isHebrew
          ? 'הרשאת שיתוף מסך בוטלה או לא אושרה.'
          : 'Screen sharing permission was canceled or denied.',
      );
    }
  };

  const addCameraSource = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        isHebrew
          ? 'הדפדפן אינו תומך בגישה למצלמה.'
          : 'Camera capture is not supported in this browser.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      attachSource('camera', isHebrew ? 'מצלמת רשת' : 'Webcam', stream);
    } catch {
      setErrorMsg(
        isHebrew
          ? 'לא ניתן לגשת למצלמה — בדקו הרשאות דפדפן.'
          : 'Could not access webcam — check browser permissions.',
      );
    }
  };

  const addBoardCanvasSource = () => {
    setErrorMsg(null);
    const board = boardCanvasRef.current;
    if (!board || typeof board.captureStream !== 'function') {
      setErrorMsg(
        isHebrew
          ? 'עברו תחילה ללשונית "לוח ציור" כדי לטעון את הקנבס, או שהדפדפן אינו תומך בלכידת קנבס.'
          : 'Open the Rough Canvas tab briefly first, or canvas stream capture is unsupported.',
      );
      return;
    }
    const stream = board.captureStream(30);
    attachSource('canvas', isHebrew ? 'לוח ציור חי' : 'Live Rough Canvas', stream);
  };

  const removeSource = (id: string) => {
    setSources((prev) => {
      const target = prev.find((s) => s.id === id);
      target?.stream.getTracks().forEach((t) => t.stop());
      return prev.filter((s) => s.id !== id);
    });
  };

  const swapPrimarySource = (id: string) => {
    setSources((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx <= 0) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.unshift(item);
      return copy;
    });
  };

  const addZoomEventAt = (normX: number, normY: number, timeMs: number) => {
    const kf: ZoomKeyframe = {
      id: createId('zm'),
      timeMs: Math.max(0, Math.round(timeMs)),
      durationMs: 2200,
      easeMs: defaultEaseMs,
      x: Math.max(0.1, Math.min(0.9, normX)),
      y: Math.max(0.1, Math.min(0.9, normY)),
      scale: defaultZoomScale,
      enabled: true,
      anchorMode: 'cursor',
      label: isHebrew ? `זום ${keyframes.length + 1}` : `Zoom ${keyframes.length + 1}`,
    };
    setKeyframes((prev) => [...prev, kf].sort((a, b) => a.timeMs - b.timeMs));
  };

  const handleStageClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isRecording || !smartZoomEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    addZoomEventAt(nx, ny, performance.now() - recStartRef.current);
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (sources.length === 0) {
      setErrorMsg(
        isHebrew
          ? 'חברו לפחות מקור אחד (מסך, מצלמה או לוח ציור) לפני תחילת ההקלטה.'
          : 'Connect at least one source (Screen, Camera, or Canvas) before recording.',
      );
      return;
    }

    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const composedStream = canvas.captureStream(30);

    if (micEnabled && navigator.mediaDevices?.getUserMedia) {
      try {
        const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = mic;
        mic.getAudioTracks().forEach((track) => composedStream.addTrack(track));
      } catch {
        setErrorMsg(
          isHebrew
            ? 'ההקלטה מתחילה ללא מיקרופון (ההרשאה לא אושרה).'
            : 'Recording started without microphone (permission denied).',
        );
      }
    }

    if (recordedBlobUrl) {
      URL.revokeObjectURL(recordedBlobUrl);
      setRecordedBlobUrl(null);
    }
    setKeyframes([]);
    chunksRef.current = [];

    const mimeType = pickSupportedVideoMimeType();
    const recorder = new MediaRecorder(
      composedStream,
      mimeType ? { mimeType, videoBitsPerSecond: 4_000_000 } : undefined,
    );

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunksRef.current.push(ev.data);
    };

    recorder.onstop = () => {
      const duration = Math.max(500, performance.now() - recStartRef.current);
      setRecordedDurationMs(duration);
      const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordedBlobUrl(url);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
      setIsRecording(false);
    };

    recStartRef.current = performance.now();
    setElapsedMs(0);
    setIsRecording(true);
    mediaRecorderRef.current = recorder;
    recorder.start(200);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const exportEditedVideoWithZoom = async () => {
    if (!recordedBlobUrl) return;
    setIsExportingEdited(true);
    setExportProgress(0);

    const tempVideo = document.createElement('video');
    tempVideo.src = recordedBlobUrl;
    tempVideo.playsInline = true;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = REC_W;
    exportCanvas.height = REC_H;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) {
      setIsExportingEdited(false);
      return;
    }

    try {
      await new Promise<void>((resolve, reject) => {
        tempVideo.onloadedmetadata = () => resolve();
        tempVideo.onerror = () => reject(new Error('Failed to load recorded video'));
      });

      const stream = exportCanvas.captureStream(30);
      const mimeType = pickSupportedVideoMimeType();
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType, videoBitsPerSecond: 4_500_000 } : undefined,
      );
      const outChunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) outChunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(outChunks, { type: mimeType || 'video/webm' }));
      });

      recorder.start(100);
      await tempVideo.play();

      const drawTick = () => {
        if (tempVideo.ended || tempVideo.paused) {
          if (recorder.state !== 'inactive') recorder.stop();
          return;
        }
        const curMs = tempVideo.currentTime * 1000;
        const durMs = Math.max(1, (tempVideo.duration || recordedDurationMs / 1000) * 1000);
        setExportProgress(Math.min(99, Math.round((curMs / durMs) * 100)));

        const cam = computeSmartZoomTransform(keyframes, curMs);
        ctx.save();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, REC_W, REC_H);
        if (cam.scale > 1.001) {
          const tx = REC_W / 2 - cam.x * REC_W * cam.scale;
          const ty = REC_H / 2 - cam.y * REC_H * cam.scale;
          ctx.translate(
            Math.min(0, Math.max(REC_W - REC_W * cam.scale, tx)),
            Math.min(0, Math.max(REC_H - REC_H * cam.scale, ty)),
          );
          ctx.scale(cam.scale, cam.scale);
        }
        ctx.drawImage(tempVideo, 0, 0, REC_W, REC_H);
        ctx.restore();
        requestAnimationFrame(drawTick);
      };
      requestAnimationFrame(drawTick);

      const finalBlob = await donePromise;
      const dlUrl = URL.createObjectURL(finalBlob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = `demo-smart-zoom-${new Date().toISOString().slice(0, 10)}.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
      setExportProgress(100);
    } catch {
      setErrorMsg(
        isHebrew
          ? 'שגיאה בייצוא הווידאו הערוך. ניתן להוריד את הקובץ המקורי ישירות.'
          : 'Failed to export edited video. You can still download the raw recording directly.',
      );
    } finally {
      tempVideo.pause();
      tempVideo.src = '';
      setIsExportingEdited(false);
    }
  };

  const reviewCam = computeSmartZoomTransform(keyframes, reviewTimeMs);
  const fmtTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Privacy & Source Connection Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={sources.length >= 4}
            onClick={addScreenSource}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{isHebrew ? 'הוסף מסך / טאב' : 'Add Screen / Tab'}</span>
          </button>
          <button
            type="button"
            disabled={sources.length >= 4}
            onClick={addCameraSource}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-teal-700" />
            <span>{isHebrew ? 'מצלמת רשת' : 'Webcam'}</span>
          </button>
          <button
            type="button"
            disabled={sources.length >= 4}
            onClick={addBoardCanvasSource}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50 text-teal-900 text-xs font-semibold hover:bg-teal-100 disabled:opacity-40 cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5 text-teal-700" />
            <span>{isHebrew ? 'לוח ציור חי' : 'Live Canvas'}</span>
          </button>
          <span className="text-xs font-semibold text-slate-500 px-2">
            {sources.length}/4 {isHebrew ? 'מקורות' : 'sources'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setMicEnabled((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-semibold cursor-pointer ${
              micEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 bg-slate-100 text-slate-600'
            }`}
          >
            {micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>{micEnabled ? (isHebrew ? 'מיקרופון פעיל' : 'Mic On') : (isHebrew ? 'מושתק' : 'Muted')}</span>
          </button>
          <span className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isHebrew ? 'הקלטה מקומית בלבד' : '100% Local Recording'}</span>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Active Sources Pills */}
      {sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {sources.map((src, idx) => (
            <div
              key={src.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-800">
                {idx === 0 ? (isHebrew ? 'ראשי: ' : 'Main: ') : ''}
                {src.label}
              </span>
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => swapPrimarySource(src.id)}
                  title={isHebrew ? 'הפוך למקור ראשי' : 'Make Primary'}
                  className="text-slate-500 hover:text-teal-700 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => removeSource(src.id)}
                className="text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Layout + Smart Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'focus', icon: <Maximize2 className="w-3.5 h-3.5" />, label: 'Focus' },
            { id: 'pip', icon: <PictureInPicture2 className="w-3.5 h-3.5" />, label: 'PiP' },
            { id: 'split', icon: <Columns2 className="w-3.5 h-3.5" />, label: 'Split' },
            { id: 'grid', icon: <Grid2X2 className="w-3.5 h-3.5" />, label: 'Grid' },
          ] as Array<{ id: StageLayout; icon: React.ReactNode; label: string }>).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLayout(l.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                layout === l.id
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              {l.icon}
              <span>{l.label}</span>
            </button>
          ))}

          {layout === 'pip' && (
            <>
              <select
                value={pipPos}
                onChange={(e) => setPipPos(e.target.value as PipPosition)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
              >
                <option value="bottom-right">{isHebrew ? 'ימין למטה' : 'Bottom Right'}</option>
                <option value="bottom-left">{isHebrew ? 'שמאל למטה' : 'Bottom Left'}</option>
                <option value="top-right">{isHebrew ? 'ימין למעלה' : 'Top Right'}</option>
                <option value="top-left">{isHebrew ? 'שמאל למעלה' : 'Top Left'}</option>
              </select>
              <select
                value={pipSize}
                onChange={(e) => setPipSize(e.target.value as PipSize)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
              >
                <option value="sm">S</option>
                <option value="md">M</option>
                <option value="lg">L</option>
              </select>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={smartZoomEnabled}
              onChange={(e) => setSmartZoomEnabled(e.target.checked)}
              className="accent-teal-700"
            />
            <ZoomIn className="w-3.5 h-3.5 text-teal-700" />
            <span>Smart Zoom</span>
          </label>
          <label className="flex items-center gap-1 text-slate-600">
            <span>{defaultZoomScale.toFixed(2)}×</span>
            <input
              type="range"
              min={1.2}
              max={2.4}
              step={0.05}
              value={defaultZoomScale}
              onChange={(e) => setDefaultZoomScale(parseFloat(e.target.value))}
              className="w-16 accent-teal-700"
            />
          </label>
          <label className="flex items-center gap-1 text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showWatermark}
              onChange={(e) => setShowWatermark(e.target.checked)}
              className="accent-teal-700"
            />
            <span>{isHebrew ? 'ייחוס' : 'Badge'}</span>
          </label>
          {!isRecording ? (
            <button
              type="button"
              onClick={startRecording}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 shadow-sm cursor-pointer"
            >
              <Circle className="w-3.5 h-3.5 fill-current" />
              <span>{isHebrew ? 'התחל הקלטה' : 'Start Recording'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shadow-sm cursor-pointer animate-pulse"
            >
              <Square className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>
                {isHebrew ? 'עצור' : 'Stop'} ({fmtTime(elapsedMs)})
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Live Composite Stage */}
      <div className="relative w-full aspect-[16/9] rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden shadow-lg">
        <canvas
          ref={stageCanvasRef}
          width={REC_W}
          height={REC_H}
          onClick={handleStageClick}
          className={`w-full h-full block ${isRecording && smartZoomEnabled ? 'cursor-zoom-in' : ''}`}
        />
        {isRecording && (
          <div className="pointer-events-none absolute top-3 start-3 flex items-center gap-2 px-3 py-1 rounded-full bg-rose-600/90 text-white text-xs font-bold shadow">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span>REC {fmtTime(elapsedMs)}</span>
            {smartZoomEnabled && (
              <span className="opacity-90 font-normal">
                · {isHebrew ? 'לחצו על המסך ליצירת Smart Zoom' : 'Click stage to trigger Smart Zoom'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Post-Capture Smart Zoom Editor & Export */}
      {recordedBlobUrl && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-700" />
              <span>
                {isHebrew
                  ? 'עורך Smart Zoom לאחר הקלטה וייצוא'
                  : 'Post-Capture Smart Zoom Editor & Export'}
              </span>
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => addZoomEventAt(0.5, 0.5, reviewTimeMs)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-teal-300 bg-teal-50 text-teal-900 text-xs font-semibold hover:bg-teal-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {isHebrew
                    ? `הוסף זום ב-${fmtTime(reviewTimeMs)}`
                    : `Add Zoom at ${fmtTime(reviewTimeMs)}`}
                </span>
              </button>
              <a
                href={recordedBlobUrl}
                download={`demo-raw-${new Date().toISOString().slice(0, 10)}.webm`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isHebrew ? 'הורד קובץ גולמי' : 'Download Raw'}</span>
              </a>
              <button
                type="button"
                disabled={isExportingEdited}
                onClick={exportEditedVideoWithZoom}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
              >
                {isExportingEdited ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{exportProgress}%</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>{isHebrew ? 'ייצוא WebM עם Smart Zoom' : 'Export Edited WebM'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="relative w-full aspect-[16/9] max-w-3xl mx-auto rounded-xl overflow-hidden bg-slate-950 border border-slate-300">
            <video
              ref={reviewVideoRef}
              src={recordedBlobUrl}
              controls
              onTimeUpdate={(e) => setReviewTimeMs(e.currentTarget.currentTime * 1000)}
              className="w-full h-full object-contain transition-transform duration-150"
              style={{
                transformOrigin: `${reviewCam.x * 100}% ${reviewCam.y * 100}%`,
                transform: `scale(${reviewCam.scale})`,
              }}
            />
          </div>

          {/* Timeline Zoom Markers */}
          <div className="space-y-2">
            <div className="relative h-6 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
              {keyframes.map((kf) => {
                const dur = Math.max(1000, recordedDurationMs);
                const leftPct = Math.min(98, (kf.timeMs / dur) * 100);
                const widthPct = Math.max(3, Math.min(100 - leftPct, (kf.durationMs / dur) * 100));
                return (
                  <button
                    key={kf.id}
                    type="button"
                    onClick={() => {
                      if (reviewVideoRef.current) {
                        reviewVideoRef.current.currentTime = kf.timeMs / 1000;
                        setReviewTimeMs(kf.timeMs);
                      }
                    }}
                    title={`${kf.label} (${kf.scale.toFixed(2)}×)`}
                    className={`absolute top-1 bottom-1 rounded text-[10px] font-bold text-white px-1 truncate cursor-pointer ${
                      kf.enabled ? 'bg-teal-600 hover:bg-teal-700' : 'bg-slate-400 opacity-60'
                    }`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  >
                    {kf.scale.toFixed(1)}×
                  </button>
                );
              })}
            </div>

            {keyframes.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-2">
                {isHebrew
                  ? 'אין עדיין נקודות זום. לחצו "הוסף זום" כדי ליצור מעבר ממוקד על הסרטון.'
                  : 'No zoom keyframes yet. Click "Add Zoom" to create a smooth focal transition.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {keyframes.map((kf) => (
                  <div
                    key={kf.id}
                    className={`flex flex-col gap-2 p-3 rounded-xl border text-xs ${
                      kf.enabled
                        ? 'border-teal-200 bg-teal-50/40'
                        : 'border-slate-200 bg-slate-50 opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {kf.label} · {fmtTime(kf.timeMs)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setKeyframes((prev) =>
                              prev.map((item) =>
                                item.id === kf.id ? { ...item, enabled: !item.enabled } : item,
                              ),
                            )
                          }
                          className="p-1 rounded hover:bg-white cursor-pointer"
                        >
                          {kf.enabled ? (
                            <Eye className="w-3.5 h-3.5 text-teal-700" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setKeyframes((prev) => prev.filter((item) => item.id !== kf.id))
                          }
                          className="p-1 rounded hover:bg-white text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <label className="flex items-center justify-between gap-1 text-slate-700">
                        <span>{isHebrew ? 'הגדלה' : 'Scale'}: {kf.scale.toFixed(2)}×</span>
                        <input
                          type="range"
                          min={1.15}
                          max={2.6}
                          step={0.05}
                          value={kf.scale}
                          onChange={(e) =>
                            setKeyframes((prev) =>
                              prev.map((item) =>
                                item.id === kf.id
                                  ? { ...item, scale: parseFloat(e.target.value) }
                                  : item,
                              ),
                            )
                          }
                          className="w-16 accent-teal-700"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-1 text-slate-700">
                        <span>{isHebrew ? 'החלקה' : 'Ease'}: {kf.easeMs}ms</span>
                        <input
                          type="range"
                          min={150}
                          max={900}
                          step={20}
                          value={kf.easeMs}
                          onChange={(e) =>
                            setKeyframes((prev) =>
                              prev.map((item) =>
                                item.id === kf.id
                                  ? { ...item, easeMs: parseInt(e.target.value, 10) }
                                  : item,
                              ),
                            )
                          }
                          className="w-16 accent-teal-700"
                        />
                      </label>
                      <select
                        value={kf.anchorMode}
                        onChange={(e) =>
                          setKeyframes((prev) =>
                            prev.map((item) =>
                              item.id === kf.id
                                ? { ...item, anchorMode: e.target.value as ZoomAnchorMode }
                                : item,
                            ),
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                      >
                        <option value="cursor">{isHebrew ? 'מרכז סמן' : 'Cursor Focus'}</option>
                        <option value="region">{isHebrew ? 'מרכז אזור' : 'Active Region'}</option>
                      </select>
                      <label className="flex items-center justify-between gap-1 text-slate-700">
                        <span>{isHebrew ? 'משך' : 'Hold'}: {(kf.durationMs / 1000).toFixed(1)}s</span>
                        <input
                          type="range"
                          min={800}
                          max={6000}
                          step={200}
                          value={kf.durationMs}
                          onChange={(e) =>
                            setKeyframes((prev) =>
                              prev.map((item) =>
                                item.id === kf.id
                                  ? { ...item, durationMs: parseInt(e.target.value, 10) }
                                  : item,
                              ),
                            )
                          }
                          className="w-16 accent-teal-700"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
