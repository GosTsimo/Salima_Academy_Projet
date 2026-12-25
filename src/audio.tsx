// ─────────────────────────────────────────────────────────────────────────────
// Audio architecture (the absolute priority of this platform)
//
// 1. Real pre-generated MP3 files ship with the app for every listening,
//    reading, dictation and speaking-model text, in BOTH en-GB and en-US.
//    Playback therefore never depends on the browser's language settings.
// 2. Web Speech API is only a fallback for short items (vocabulary words,
//    grammar examples). The language is always explicit in the data
//    (en-GB / en-US / fr-FR), voices are awaited until loaded, and a voice
//    is only used if it truly matches the requested language. An English
//    text is NEVER silently read by a French voice: if no compatible voice
//    exists, Salima sees a clear message instead.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import {
  Download,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Rewind,
  Volume2,
} from "lucide-react";
import type { Accent } from "./content";
import { audioTranscript } from "./content";

import { AUDIO_FILES } from "./audio-files";

export function mp3Url(audioKey: string, accent: Accent): string | null {
  return AUDIO_FILES[`${audioKey}-${accent}`] ?? null;
}

function fmt(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const SPEEDS = [0.75, 1, 1.25, 1.5];

export function AudioPlayer({
  audioKey,
  accent,
  onAccentChange,
  title,
  defaultShowTranscript = false,
}: {
  audioKey: string;
  accent: Accent;
  onAccentChange: (a: Accent) => void;
  title: string;
  defaultShowTranscript?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(defaultShowTranscript);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const stopAtRef = useRef<number | null>(null);
  const lines = audioTranscript(audioKey);
  const url = mp3Url(audioKey, accent);

  // Sentence boundaries estimated from character share of the transcript.
  const totalChars = lines.reduce((n, l) => n + l.text.length, 0) || 1;
  const lineStart = (i: number) =>
    duration *
    (lines.slice(0, i).reduce((n, l) => n + l.text.length, 0) / totalChars);
  const lineEnd = (i: number) => (i + 1 < lines.length ? lineStart(i + 1) : duration);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = speed;
    el.loop = loop;
  }, [speed, loop, url]);

  useEffect(() => {
    setPlaying(false);
    setTime(0);
    setActiveLine(null);
    stopAtRef.current = null;
  }, [url]);

  const toggle = async () => {
    const el = audioRef.current;
    if (!el) return;
    setError(null);
    try {
      if (el.paused) {
        stopAtRef.current = null;
        await el.play();
      } else {
        el.pause();
      }
    } catch {
      setError(
        "La lecture n'a pas pu démarrer. Vérifie le son de ton appareil, puis réessaie.",
      );
    }
  };

  const playLine = async (i: number) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    setError(null);
    setActiveLine(i);
    el.currentTime = lineStart(i);
    stopAtRef.current = lineEnd(i);
    try {
      await el.play();
    } catch {
      setError("La lecture n'a pas pu démarrer. Réessaie dans un instant.");
    }
  };

  if (!url) {
    return (
      <div className="card p-4" role="alert">
        <p className="font-bold">Audio indisponible</p>
        <p className="text-sm text-[var(--dim)]">
          Le fichier audio de « {title} » est introuvable. La transcription
          ci-dessous reste disponible pour travailler.
        </p>
        <Transcript lines={lines} activeLine={null} onLine={undefined} />
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="bg-gradient-to-r from-[var(--accent-soft)] via-[var(--lavender-soft)] to-[var(--gold-soft)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-extrabold">
            <Volume2 size={20} aria-hidden /> {title}
          </p>
          <div
            className="flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
            role="group"
            aria-label="Choisir l'accent audio"
          >
            {(["en-GB", "en-US"] as Accent[]).map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={accent === a}
                onClick={() => onAccentChange(a)}
                className={`rounded-full px-3 py-1 text-sm font-extrabold ${
                  accent === a
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--dim)]"
                }`}
              >
                {a === "en-GB" ? "🇬🇧 British" : "🇺🇸 American"}
              </button>
            ))}
          </div>
        </div>

        <audio
          ref={audioRef}
          src={url}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setTime(t);
            if (stopAtRef.current !== null && t >= stopAtRef.current - 0.05) {
              e.currentTarget.pause();
              stopAtRef.current = null;
            }
            if (duration > 0) {
              const idx = lines.findIndex(
                (_, i) => t >= lineStart(i) && t < lineEnd(i),
              );
              if (idx >= 0) setActiveLine(idx);
            }
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() =>
            setError(
              "Ce fichier audio n'a pas pu être chargé (réseau ou format). Tu peux réessayer ou lire la transcription.",
            )
          }
        />

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? `Mettre en pause : ${title}` : `Écouter : ${title}`}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-lg transition active:scale-95"
          >
            {playing ? <Pause size={26} /> : <Play size={26} className="ml-1" />}
          </button>
          <div className="min-w-0 flex-1">
            <input
              type="range"
              className="audio-range w-full"
              aria-label={`Progression de l'audio ${title}`}
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(time, duration || 0)}
              onChange={(e) => {
                const el = audioRef.current;
                if (el) el.currentTime = Number(e.target.value);
              }}
            />
            <div className="mt-1 flex justify-between text-xs font-bold text-[var(--dim)] tabular-nums">
              <span>{fmt(time)}</span>
              <span>
                {accent === "en-GB" ? "Anglais britannique" : "Anglais américain"} · {fmt(duration)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn-soft !min-h-10 !px-3 !py-1.5 text-sm"
            aria-label="Reculer de 5 secondes"
            onClick={() => {
              const el = audioRef.current;
              if (el) el.currentTime = Math.max(0, el.currentTime - 5);
            }}
          >
            <Rewind size={16} /> 5 s
          </button>
          <button
            type="button"
            className="btn-soft !min-h-10 !px-3 !py-1.5 text-sm"
            aria-label="Recommencer l'audio depuis le début"
            onClick={() => {
              const el = audioRef.current;
              if (el) {
                el.currentTime = 0;
                void el.play().catch(() => setError("Lecture impossible pour le moment."));
              }
            }}
          >
            <RotateCcw size={16} /> Recommencer
          </button>
          <div className="flex items-center gap-1" role="group" aria-label="Vitesse de lecture">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                aria-label={`Vitesse ${s} fois`}
                onClick={() => setSpeed(s)}
                className={`rounded-full px-2.5 py-1.5 text-sm font-extrabold ${
                  speed === s
                    ? "bg-[var(--lavender)] text-white"
                    : "bg-[var(--surface)] text-[var(--dim)] border border-[var(--border)]"
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-soft !min-h-10 !px-3 !py-1.5 text-sm"
            aria-pressed={loop}
            aria-label="Répéter l'audio en boucle"
            onClick={() => setLoop(!loop)}
          >
            <Repeat size={16} /> Répéter
          </button>
          <a
            href={url}
            download={`${audioKey}-${accent}.mp3`}
            className="btn-soft !min-h-10 !px-3 !py-1.5 text-sm"
            aria-label={`Télécharger l'audio ${title} en MP3`}
          >
            <Download size={16} /> MP3
          </a>
          <button
            type="button"
            className="btn-soft !min-h-10 !px-3 !py-1.5 text-sm"
            aria-expanded={showTranscript}
            onClick={() => setShowTranscript(!showTranscript)}
          >
            {showTranscript ? "Masquer la transcription" : "Afficher la transcription"}
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-2xl bg-[var(--bad-soft)] p-3 text-sm font-semibold" role="alert">
            {error}{" "}
            <button
              type="button"
              className="underline font-extrabold"
              onClick={() => {
                setError(null);
                audioRef.current?.load();
              }}
            >
              Réessayer
            </button>
          </div>
        )}
      </div>

      {showTranscript && (
        <div className="p-4 sm:p-5">
          <p className="mb-2 text-sm font-bold text-[var(--dim)]">
            Transcription exacte — touche une phrase pour l'écouter seule :
          </p>
          <Transcript lines={lines} activeLine={activeLine} onLine={playLine} />
        </div>
      )}
    </div>
  );
}

function Transcript({
  lines,
  activeLine,
  onLine,
}: {
  lines: { speaker?: string; text: string }[];
  activeLine: number | null;
  onLine?: (i: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      {lines.map((l, i) => (
        <button
          key={i}
          type="button"
          disabled={!onLine}
          onClick={() => onLine?.(i)}
          aria-label={`Écouter la phrase ${i + 1} : ${l.text}`}
          className={`block w-full rounded-xl px-3 py-2 text-left leading-relaxed transition ${
            activeLine === i
              ? "bg-[var(--accent-soft)] font-bold"
              : "hover:bg-[var(--surface-2)]"
          }`}
        >
          {l.speaker && (
            <span className="mr-2 font-extrabold text-[var(--accent-strong)]">
              {l.speaker}:
            </span>
          )}
          <span lang="en">{l.text}</span>
        </button>
      ))}
    </div>
  );
}

// ── Web Speech fallback (short items only, strict language matching) ────────

async function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  let voices = synth.getVoices();
  if (voices.length > 0) return voices;
  // Voices load asynchronously; the historic bug was reading this list too
  // early and falling back to the browser's default (French) voice.
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 1800);
    const onChange = () => {
      if (synth.getVoices().length > 0) {
        clearTimeout(timer);
        synth.removeEventListener("voiceschanged", onChange);
        resolve();
      }
    };
    synth.addEventListener("voiceschanged", onChange);
  });
  voices = synth.getVoices();
  return voices;
}

export async function speakText(
  text: string,
  lang: Accent | "fr-FR",
  rate = 0.92,
): Promise<{ ok: boolean; message?: string }> {
  if (!("speechSynthesis" in window)) {
    return {
      ok: false,
      message:
        "La synthèse vocale n'est pas disponible sur cet appareil. Utilise les lecteurs audio MP3 des leçons, qui fonctionnent partout.",
    };
  }
  const voices = await loadVoices();
  const norm = (s: string) => s.replace("_", "-").toLowerCase();
  const wanted = norm(lang);
  const voice =
    voices.find((v) => norm(v.lang) === wanted) ??
    voices.find((v) => norm(v.lang).startsWith(wanted.split("-")[0] + "-"));
  if (!voice) {
    return {
      ok: false,
      message: `Aucune voix ${lang === "fr-FR" ? "française" : "anglaise"} n'est installée sur cet appareil, donc je ne lis pas ce texte avec une voix d'une autre langue. Les audios MP3 des leçons restent disponibles.`,
    };
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.voice = voice;
  utter.lang = lang; // explicit language, never the browser default
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
  return { ok: true };
}

export function SpeakButton({
  text,
  lang,
  label,
  small = false,
}: {
  text: string;
  lang: Accent | "fr-FR";
  label?: string;
  small?: boolean;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={busy}
        aria-label={label ?? `Écouter la prononciation de : ${text}`}
        className={
          small
            ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] transition active:scale-95"
            : "btn-soft !min-h-10 !px-3 !py-1.5 text-sm"
        }
        onClick={async () => {
          setBusy(true);
          setMsg(null);
          const res = await speakText(text, lang);
          setBusy(false);
          if (!res.ok) setMsg(res.message ?? "Lecture impossible.");
        }}
      >
        <Volume2 size={small ? 17 : 16} aria-hidden />
        {!small && <span>Écouter</span>}
      </button>
      {msg && (
        <span className="max-w-xs rounded-xl bg-[var(--gold-soft)] px-3 py-2 text-xs font-semibold" role="status">
          {msg}
        </span>
      )}
    </span>
  );
}
