"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";

interface Props {
  file: File | null;
  onChange: (file: File | null) => void;
}

export function VoiceUpload({ file, onChange }: Props) {
  const { isRecording, audioUrl, duration, startRecording, stopRecording, resetRecording } =
    useAudioRecorder();
  const [waveform, setWaveform] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const drawWaveform = useCallback((blob: Blob) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const buffer = await audioCtx.decodeAudioData(reader.result as ArrayBuffer);
        const raw = buffer.getChannelData(0);
        const samples = 64;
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
        console.error(err);
      }
    };
    reader.readAsArrayBuffer(blob);
  }, []);

  const handleFile = useCallback(
    (blob: Blob) => {
      const f = new File([blob], blob.type.includes("audio") ? "voice-sample.webm" : "voice-sample.wav", {
        type: blob.type || "audio/webm",
      });
      onChange(f);
      drawWaveform(blob);
    },
    [drawWaveform, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const dropped = e.dataTransfer.files[0];
      if (dropped && dropped.type.startsWith("audio/")) {
        handleFile(dropped);
      }
    },
    [handleFile]
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) handleFile(selected);
    },
    [handleFile]
  );

  useEffect(() => {
    if (audioUrl) {
      audioRef.current = new Audio(audioUrl);
    }
  }, [audioUrl]);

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

    if (waveform.length === 0) {
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(0, rect.height / 2 - 0.5, rect.width, 1);
      return;
    }

    const barGap = 2;
    const barWidth = (rect.width - waveform.length * barGap) / waveform.length;
    const mid = rect.height / 2;

    waveform.forEach((value, i) => {
      const h = Math.max(2, value * (rect.height * 0.8));
      const x = i * (barWidth + barGap);
      const gradient = ctx.createLinearGradient(x, mid - h / 2, x, mid + h / 2);
      gradient.addColorStop(0, "#38bdf8");
      gradient.addColorStop(1, "#818cf8");
      ctx.fillStyle = gradient;
      ctx.fillRect(x, mid - h / 2, barWidth, h);
    });
  }, [waveform]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const onRecordClick = () => {
    if (isRecording) stopRecording();
    else startRecording();
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="relative rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-5 text-center transition active:border-white/40 active:bg-white/[0.06]"
      >
        <input
          type="file"
          accept="audio/*"
          onChange={handleInput}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        <div className="pointer-events-none">
          <p className="text-sm font-medium text-neutral-300 sm:text-xs">
            {file ? file.name : "Drop a voice sample here, or tap to browse"}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            WAV, MP3, OGG, WebM supported
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onRecordClick}
          className={`inline-flex h-12 w-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition active:scale-95 sm:h-9 sm:w-auto sm:px-3 sm:text-xs ${
            isRecording
              ? "bg-red-500/20 text-red-300 ring-1 ring-red-400/30"
              : "bg-white/10 text-neutral-200 active:bg-white/15"
          }`}
        >
          <span className={`h-2.5 w-2.5 rounded-full sm:h-2 sm:w-2 ${isRecording ? "animate-pulse bg-red-400" : "bg-neutral-400"}`} />
          <span className="sm:inline">{isRecording ? "Stop" : "Record"}</span>
        </button>

        {(file || audioUrl) && (
          <button
            onClick={() => {
              onChange(null);
              setWaveform([]);
              resetRecording();
            }}
            className="inline-flex h-12 min-w-[48px] cursor-pointer items-center justify-center rounded-xl px-4 text-sm font-medium text-neutral-400 transition active:scale-95 hover:text-neutral-200 sm:h-9 sm:px-3 sm:text-xs"
          >
            Clear
          </button>
        )}

        {audioUrl && (
          <span className="text-xs text-neutral-500">
            {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, "0")}
          </span>
        )}
      </div>

      <div className="h-24 w-full rounded-xl bg-white/[0.03] p-2 sm:h-20">
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </div>
  );
}
