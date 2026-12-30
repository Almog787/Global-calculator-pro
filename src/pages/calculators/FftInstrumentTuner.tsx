import React, { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import {
  detectPitchAutocorrelation,
  freqToNoteInfo,
  NotePitchInfo,
} from '../../lib/algorithms/mediaAudio';
import { trackCalculation } from '../../lib/analytics';
import { AudioWaveform, Mic, MicOff, Volume2, Play, Square, Music2 } from 'lucide-react';

const dict = {
  en: {
    title: 'Instrument Tuner & Audio Frequency Spectrum (FFT)',
    subtitle: 'Real-Time Microphone Pitch Detection + Standard Tuning Reference Tones via Web Audio API',
    meta: 'Web Audio AnalyserNode · Autocorrelation Pitch & FFT Spectrum · A4 = 440 Hz Calibration',
    startMic: 'Start Microphone Tuner',
    stopMic: 'Stop Microphone',
    a4Cal: 'A4 Reference (Hz)',
    refTones: 'Play Reference Pitch Tone (Guitar & Concert A4)',
    micHint: 'Allow microphone access for live tuning, or click any reference tone button below to synthesize and verify a pure sine note.',
    detectedNote: 'Detected Musical Note',
    freqLabel: 'Frequency',
    centsLabel: 'Deviation (Cents)',
    inTune: 'In Tune',
    tuneFlat: 'Flat — Tighten String',
    tuneSharp: 'Sharp — Loosen String',
    waiting: 'Listening / Waiting for tone...',
  },
  he: {
    title: 'טיונר ומנתח תדרים לכלי נגינה (FFT + Web Audio)',
    subtitle: 'זיהוי תווים מוזיקליים בזמן אמת מהמיקרופון ומחולל צלילי ייחוס לכיוון גיטרה, כינור ופסנתר',
    meta: 'Web Audio API · ניתוח פוריה מהיר (FFT) · כיול A4 = 440 Hz מקומי בדפדפן',
    startMic: 'הפעל מיקרופון לכיוון',
    stopMic: 'כבה מיקרופון',
    a4Cal: 'כיול תדר ייחוס A4 (Hz)',
    refTones: 'השמע צליל כיוון ייחוס (גיטרה EADGBE ו-A4)',
    micHint: 'העניקו גישה למיקרופון לזיהוי בזמן אמת, או לחצו על תו ייחוס להשמעת צליל בדיקה ישירות בדפדפן.',
    detectedNote: 'תו מזוהה',
    freqLabel: 'תדר נמדד',
    centsLabel: 'סטייה בסנטים',
    inTune: 'מכוון במדויק',
    tuneFlat: 'נמוך (Flat) — יש למתוח',
    tuneSharp: 'גבוה (Sharp) — יש לשחרר',
    waiting: 'ממתין לצליל...',
  },
  es: {
    title: 'Afinador de Instrumentos y Analizador de Frecuencia (FFT)',
    subtitle: 'Detección de notas musicales por micrófono y tonos de referencia vía Web Audio API',
    meta: 'Transformada FFT · Autocorrelación en tiempo real · Calibración A4 = 440 Hz',
    startMic: 'Activar Micrófono',
    stopMic: 'Detener Micrófono',
    a4Cal: 'Referencia A4 (Hz)',
    refTones: 'Tonos de Referencia (Guitarra EADGBE)',
    micHint: 'Permite el acceso al micrófono para afinar en vivo o reproduce un tono de referencia.',
    detectedNote: 'Nota Detectada',
    freqLabel: 'Frecuencia',
    centsLabel: 'Desviación (Cents)',
    inTune: 'Afinado',
    tuneFlat: 'Bajo — Tensar',
    tuneSharp: 'Alto — Aflojar',
    waiting: 'Esperando sonido...',
  },
  fr: {
    title: 'Accordeur d’Instruments & Spectre Audio (FFT)',
    subtitle: 'Détection de hauteur en temps réel par microphone et générateur de diapason A4 / Guitare',
    meta: 'Web Audio API · Autocorrélation & FFT · Calibration A4 = 440 Hz',
    startMic: 'Activer le Micro',
    stopMic: 'Arrêter le Micro',
    a4Cal: 'Diapason A4 (Hz)',
    refTones: 'Sons de Référence (Guitare EADGBE)',
    micHint: 'Autorisez le micro pour accorder ou jouez un son de référence.',
    detectedNote: 'Note Détectée',
    freqLabel: 'Fréquence',
    centsLabel: 'Écart (Cents)',
    inTune: 'Accordé',
    tuneFlat: 'Trop bas — Tendre',
    tuneSharp: 'Trop haut — Détendre',
    waiting: 'En attente de note...',
  },
  ar: {
    title: 'موالف الآلات الموسيقية ومحلل الترددات (FFT)',
    subtitle: 'التعرف الفوري على النغمات الموسيقية عبر الميكروفون وتوليد نغمات معايرة قياسية',
    meta: 'Web Audio API · تحليل FFT · معايرة A4 = 440 Hz داخل المتصفح',
    startMic: 'تشغيل الميكروفون',
    stopMic: 'إيقاف الميكروفون',
    a4Cal: 'مرجع A4 (هيرتز)',
    refTones: 'نغمات مرجعية للجيتار (EADGBE)',
    micHint: 'اسمح بالوصول للميكروفون للموالفة الحية أو اضغط على أي نغمة مرجعية.',
    detectedNote: 'النغمة المكتشفة',
    freqLabel: 'التردد',
    centsLabel: 'الانحراف (سنت)',
    inTune: 'مضبوط بدقة',
    tuneFlat: 'منخفض — شد الوتر',
    tuneSharp: 'مرتفع — أرخِ الوتر',
    waiting: 'في انتظار الصوت...',
  },
  ru: {
    title: 'Тюнер для инструментов и БПФ-анализатор частот (FFT)',
    subtitle: 'Распознавание музыкальных нот с микрофона и эталонные камертоны через Web Audio API',
    meta: 'Web Audio AnalyserNode · Автокорреляция и FFT · Калибровка A4 = 440 Гц',
    startMic: 'Включить микрофон',
    stopMic: 'Выключить микрофон',
    a4Cal: 'Опорная A4 (Гц)',
    refTones: 'Эталонные ноты (Гитара EADGBE / Ля4)',
    micHint: 'Разрешите доступ к микрофону или нажмите кнопку ниже для синтеза эталонного звука.',
    detectedNote: 'Нота',
    freqLabel: 'Частота',
    centsLabel: 'Отклонение (центы)',
    inTune: 'Точно в строй',
    tuneFlat: 'Низит — подтянуть',
    tuneSharp: 'Высит — ослабить',
    waiting: 'Ожидание сигнала...',
  },
};

const REF_NOTES = [
  { label: 'E2 (82.4 Hz)', hz: 82.41 },
  { label: 'A2 (110 Hz)', hz: 110.0 },
  { label: 'D3 (146.8 Hz)', hz: 146.83 },
  { label: 'G3 (196 Hz)', hz: 196.0 },
  { label: 'B3 (246.9 Hz)', hz: 246.94 },
  { label: 'E4 (329.6 Hz)', hz: 329.63 },
  { label: 'A4 (440 Hz)', hz: 440.0 },
];

export default function FftInstrumentTuner() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [listening, setListening] = useState(false);
  const [a4Hz, setA4Hz] = useUrlState('a4Hz', 440);
  const [pitch, setPitch] = useState<NotePitchInfo | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [bpm, setBpm] = useState(120);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const toneRef = useRef<{
    stop: () => void;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopMic = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setListening(false);
  };

  useEffect(() => {
    return () => {
      stopMic();
      toneRef.current?.stop();
    };
  }, []);

  const toggleMetronome = async () => {
    if (metronomeOn) {
      toneRef.current?.stop();
      toneRef.current = null;
      setMetronomeOn(false);
      setActiveBeat(0);
      return;
    }
    try {
      const Tone = await import('tone');
      await Tone.start();
      const synth = new Tone.MembraneSynth({
        octaves: 3,
        envelope: { attack: 0.001, decay: 0.08, sustain: 0 },
      }).toDestination();
      let step = 0;
      const transport = Tone.getTransport();
      transport.bpm.value = Math.max(40, Math.min(240, bpm));
      const loop = new Tone.Loop((time) => {
        const currentBeat = (step % beatsPerBar) + 1;
        step += 1;
        synth.triggerAttackRelease(currentBeat === 1 ? 'C5' : 'G4', '16n', time, currentBeat === 1 ? 0.85 : 0.45);
        Tone.getDraw().schedule(() => {
          setActiveBeat(currentBeat);
        }, time);
      }, '4n');
      loop.start(0);
      transport.start();
      toneRef.current = {
        stop: () => {
          loop.stop();
          loop.dispose();
          transport.stop();
          synth.dispose();
        },
      };
      setMetronomeOn(true);
      trackCalculation('fft-instrument-tuner', { mode: 'metronome', bpm, beatsPerBar });
    } catch {
      setMicError('Audio synthesizer could not start in this browser context.');
    }
  };

  const playChord = async (label: string, notes: string[]) => {
    try {
      const Tone = await import('tone');
      await Tone.start();
      const poly = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.02, decay: 0.25, sustain: 0.3, release: 0.8 },
      }).toDestination();
      poly.volume.value = -10;
      poly.triggerAttackRelease(notes, '2n');
      setTimeout(() => poly.dispose(), 1600);
      trackCalculation('fft-instrument-tuner', { mode: 'chord', chord: label });
    } catch {
      // Audio playback blocked
    }
  };

  const startMic = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      setListening(true);
      trackCalculation('fft-instrument-tuner', { mode: 'mic', a4Hz });

      const timeBuf = new Float32Array(analyser.fftSize);
      const freqBuf = new Uint8Array(analyser.frequencyBinCount);

      const loop = () => {
        analyser.getFloatTimeDomainData(timeBuf);
        analyser.getByteFrequencyData(freqBuf);

        const detectedHz = detectPitchAutocorrelation(timeBuf, ctx.sampleRate);
        if (detectedHz) {
          setPitch(freqToNoteInfo(detectedHz, a4Hz));
        }

        const canvas = canvasRef.current;
        if (canvas) {
          const g = canvas.getContext('2d');
          if (g) {
            g.fillStyle = '#0f172a';
            g.fillRect(0, 0, canvas.width, canvas.height);
            const barWidth = Math.max(2, canvas.width / 80);
            for (let i = 0; i < 80; i++) {
              const mag = freqBuf[i * 2] || 0;
              const h = (mag / 255) * (canvas.height - 16);
              g.fillStyle = '#38bdf8';
              g.fillRect(i * barWidth, canvas.height - h, barWidth - 1, h);
            }
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (err) {
      setMicError(err instanceof Error ? err.message : 'Microphone access unavailable');
    }
  };

  const playReferenceTone = (hz: number) => {
    trackCalculation('fft-instrument-tuner', { refHz: hz });
    setPitch(freqToNoteInfo(hz, a4Hz));
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = hz * (a4Hz / 440);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.1);
    osc.onended = () => ctx.close().catch(() => {});
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <AudioWaveform className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={listening ? stopMic : startMic}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold whitespace-nowrap ${
              listening ? 'bg-red-600 hover:bg-red-700' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{listening ? c.stopMic : c.startMic}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      {micError && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
          {micError}
        </div>
      )}

      {/* Tuner Gauge Readout */}
      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-6 text-center space-y-4">
        <div className="flex justify-center">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
            <span>{c.a4Cal}:</span>
            <input
              type="number"
              min={415}
              max={466}
              value={a4Hz}
              onChange={(e) => setA4Hz(Math.max(415, Math.min(466, Number(e.target.value) || 440)))}
              className="w-20 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface-container-low font-mono text-on-surface text-center"
            />
          </label>
        </div>

        <div className="py-2">
          <div className="text-xs font-semibold text-on-surface-variant">{c.detectedNote}</div>
          <div className="text-6xl font-black font-mono tabular-nums text-on-surface mt-1">
            {pitch ? `${pitch.noteName}${pitch.octave}` : '--'}
          </div>
          <div className="text-sm font-mono text-sky-600 mt-1">
            {pitch ? `${pitch.frequencyHz} Hz` : c.waiting}
          </div>
          {pitch && (
            <div
              className={`text-sm font-bold mt-2 ${
                pitch.inTune ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {pitch.inTune
                ? `${c.inTune} (0 cents)`
                : pitch.centsOff < 0
                ? `${c.tuneFlat} (${pitch.centsOff} cents)`
                : `${c.tuneSharp} (+${pitch.centsOff} cents)`}
            </div>
          )}
        </div>

        {/* Cents Needle Bar */}
        <div className="max-w-md mx-auto">
          <div className="relative h-3 rounded-full bg-stone-200 dark:bg-slate-800 overflow-hidden">
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-emerald-600 -translate-x-1/2" />
            <div
              className={`absolute top-0 bottom-0 w-3 rounded-full transition-all ${
                pitch?.inTune ? 'bg-emerald-500' : 'bg-sky-600'
              }`}
              style={{
                left: `${Math.max(4, Math.min(96, 50 + (pitch ? pitch.centsOff : 0)))}%`,
                transform: 'translateX(-50%)',
              }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-on-surface-variant mt-1">
            <span>-50¢</span>
            <span>0¢</span>
            <span>+50¢</span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={560}
          height={110}
          className="w-full max-w-xl mx-auto h-28 rounded-xl bg-slate-900 border border-border-subtle block"
        />
      </div>

      {/* Reference Tone Synthesizer */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
          <Volume2 className="w-4 h-4 text-sky-600" />
          <h2>{c.refTones}</h2>
        </div>
        <p className="text-xs text-on-surface-variant">{c.micHint}</p>
        <div className="flex flex-wrap gap-2">
          {REF_NOTES.map((note) => (
            <button
              key={note.label}
              type="button"
              onClick={() => playReferenceTone(note.hz)}
              className="px-3.5 py-2 rounded-xl border border-border-subtle bg-surface-container-low hover:border-sky-500 text-xs font-mono font-bold text-on-surface cursor-pointer"
            >
              {note.label}
            </button>
          ))}
        </div>
      </section>

      {/* Tone.js Metronome & Chord Synth (Lazy-Loaded) */}
      <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
            <Music2 className="w-4 h-4 text-sky-600" />
            <h2>BPM Metronome & Chord Synth (Tone.js)</h2>
          </div>
          <button
            type="button"
            onClick={toggleMetronome}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer ${
              metronomeOn ? 'bg-red-600 hover:bg-red-700' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {metronomeOn ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{metronomeOn ? 'Stop' : 'Start Metronome'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
            <span>BPM:</span>
            <input
              type="number"
              min={40}
              max={240}
              value={bpm}
              onChange={(e) => setBpm(Math.max(40, Math.min(240, Number(e.target.value) || 120)))}
              className="w-20 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-low font-mono text-on-surface text-center"
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
            <span>Meter:</span>
            <select
              value={beatsPerBar}
              onChange={(e) => setBeatsPerBar(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-low font-mono text-on-surface"
            >
              <option value={3}>3/4</option>
              <option value={4}>4/4</option>
              <option value={6}>6/8</option>
            </select>
          </label>
          <div className="flex items-center gap-1.5" aria-label="Beat indicator">
            {Array.from({ length: beatsPerBar }, (_, i) => {
              const beat = i + 1;
              const isLit = metronomeOn && activeBeat === beat;
              return (
                <span
                  key={beat}
                  className={`w-6 h-6 rounded-md text-xs font-mono font-bold flex items-center justify-center border ${
                    isLit
                      ? beat === 1
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-sky-600 text-white border-sky-600'
                      : 'bg-surface-container-low text-on-surface-variant border-border-subtle'
                  }`}
                >
                  {beat}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { label: 'C Major', notes: ['C4', 'E4', 'G4'] },
            { label: 'A Minor', notes: ['A3', 'C4', 'E4'] },
            { label: 'G Major', notes: ['G3', 'B3', 'D4'] },
            { label: 'F Major', notes: ['F3', 'A3', 'C4'] },
            { label: 'D Minor', notes: ['D4', 'F4', 'A4'] },
            { label: 'E7', notes: ['E3', 'G#3', 'B3', 'D4'] },
          ].map((chord) => (
            <button
              key={chord.label}
              type="button"
              onClick={() => {
                void playChord(chord.label, chord.notes);
              }}
              className="px-3 py-1.5 rounded-lg border border-border-subtle bg-surface-container-low hover:border-sky-500 text-xs font-semibold text-on-surface cursor-pointer"
            >
              {chord.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
