"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  audioDataUri: string | null;
  onError?: (message: string) => void;
}

export function AudioPlayer({ audioDataUri, onError }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [waveform, setWaveform] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    audio.addEventListener("timeupdate", () => setCurrentTime(audio.currentTime));
    audio.addEventListener("loadedmetadata", () => setDuration(audio.duration));
    audio.addEventListener("ended", () => setIsPlaying(false));

    return () => {
      audio.pause();
      audio.src = "";
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!audioDataUri || !audioRef.current) return;
    audioRef.current.src = audioDataUri;

    const buildWaveform = async () => {
      try {
        const res = await fetch(audioDataUri);
        const blob = await res.blob();
        const arrayBuffer = await blob.arrayBuffer();
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const buffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
        const raw = buffer.getChannelData(0);
        const samples = 80;
        const blockSize = Math.floor(raw.length / samples);
        const data: number[] = [];
        for (let i = 0; i < samples; i++) {
          let sum = 0;
          for (let j = 0; j < blockSize; j++) {
            sum += Math.abs(raw[i * blockSize + j]);
          }
          data.push(sum / blockSize);
        }
        const max = Math.max(...data, 0.01);
        setWaveform(data.map((v) => v / max));
      } catch (err) {
        console.error("Waveform decode failed", err);
        onError?.("Unable to decode audio waveform.");
      }
    };

    buildWaveform();
  }, [audioDataUri, onError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const mid = rect.height / 2;
    const barGap = 2;
    const barWidth = (rect.width - waveform.length * barGap) / waveform.length;

    waveform.forEach((value, i) => {
      const h = Math.max(2, value * (rect.height * 0.85));
      const x = i * (barWidth + barGap);
      const paused = audioRef.current?.paused ?? true;
      const alpha = paused ? 0.35 : 0.7;
      ctx.fillStyle = `rgba(148, 163, 184, ${alpha})`;
      ctx.fillRect(x, mid - h / 2, barWidth, h);
    });

    if (!audioRef.current?.paused && duration > 0) {
      const progress = currentTime / duration;
      const playedX = progress * rect.width;
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.fillRect(0, 0, playedX, rect.height);
    }
  }, [waveform, currentTime, duration]);

  useEffect(() => {
    if (!audioRef.current || duration <= 0) return;
    const tick = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        setCurrentTime(audio.currentTime);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [duration]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true)).catch(() => onError?.("Playback failed."));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seek = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = pct * duration;
      setCurrentTime(pct * duration);
    }
  };

  const format = (t: number) => {
    if (!isFinite(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!audioDataUri) {
    return (
      <div className="flex h-24 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-xs text-neutral-500">
        Generated audio will appear here.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <canvas
        ref={canvasRef}
        onClick={seek}
        className="h-20 w-full cursor-pointer rounded-lg active:opacity-80 sm:h-16"
      />
      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-neutral-100 transition active:scale-95 hover:bg-white/20 sm:h-9 sm:w-9"
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current sm:h-4 sm:w-4" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current sm:h-4 sm:w-4" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <div className="flex flex-1 flex-col gap-1">
          <div className="h-2 w-full cursor-pointer rounded-full bg-white/10 active:bg-white/15" onClick={seek}>
            <div
              className="h-2 rounded-full bg-sky-400 transition-all"
              style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : "0%" }}
            />
          </div>
        </div>

        <span className="min-w-[70px] text-right text-xs tabular-nums text-neutral-400">
          {format(currentTime)} / {format(duration)}
        </span>
      </div>
    </div>
  );
}
