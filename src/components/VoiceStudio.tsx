"use client";

import { useState, useCallback } from "react";
import { EngineSelector } from "@/components/EngineSelector";
import { VoiceUpload } from "@/components/VoiceUpload";
import { TextInput } from "@/components/TextInput";
import { AudioPlayer } from "@/components/AudioPlayer";
import { generateVoice, type Engine } from "@/lib/api";

interface HistoryItem {
  id: string;
  text: string;
  engine: string;
  timestamp: number;
  audio: string;
}

export function VoiceStudio() {
  const [engine, setEngine] = useState<Engine>("auto");
  const [preferSpeed, setPreferSpeed] = useState(true);
  const [text, setText] = useState("");
  const [voiceSample, setVoiceSample] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const resolvedEngine = engine === "auto" ? (preferSpeed ? "openvoice" : "coqui") : engine;

  const handleGenerate = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (!text.trim()) {
        setError("Please enter text to synthesize.");
        return;
      }

      setIsGenerating(true);
      try {
        const result = await generateVoice(text.trim(), engine, voiceSample);
        setGeneratedAudio(result.audio);
        setHistory((prev) => [
          { id: crypto.randomUUID(), text: text.trim(), engine: result.engine, timestamp: Date.now(), audio: result.audio },
          ...prev,
        ]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Generation failed.");
      } finally {
        setIsGenerating(false);
      }
    },
    [text, engine, voiceSample]
  );

  const toggleSpeed = () => setPreferSpeed((prev) => !prev);

  return (
    <form onSubmit={handleGenerate} className="flex flex-col">
      <div className="px-4 pb-4 pt-6 sm:px-6 sm:pb-6 sm:pt-10">
        <header className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Voice Studio</h1>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              Clone voices with OpenVoice or Coqui TTS. Auto-selects the best engine for you.
            </p>
          </div>
          {isGenerating && (
            <div className="flex shrink-0 items-center gap-2 text-[10px] text-sky-300 sm:text-xs">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-sky-400 sm:h-2 sm:w-2" />
              Generating...
            </div>
          )}
        </header>

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="mt-5 space-y-4 sm:mt-5 sm:space-y-5">
          <EngineSelector engine={engine} onChange={setEngine} preferSpeed={preferSpeed} onToggleSpeed={toggleSpeed} />

          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <VoiceUpload file={voiceSample} onChange={setVoiceSample} />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <TextInput value={text} onChange={setText} disabled={isGenerating} />
          </div>

          {generatedAudio && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-neutral-300">Output</h3>
                <span className="text-[11px] text-neutral-500 uppercase tracking-wide">{resolvedEngine}</span>
              </div>
              <div className="mt-3">
                <AudioPlayer audioDataUri={generatedAudio} onError={setError} />
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div className="space-y-3 pb-20 sm:pb-4">
              <h3 className="text-xs font-semibold text-neutral-300">Recent generations</h3>
              <div className="space-y-2">
                {history.slice(0, 10).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3"
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <p className="truncate text-sm text-neutral-200">{item.text}</p>
                      <p className="text-[11px] text-neutral-500">{item.engine} · {new Date(item.timestamp).toLocaleTimeString()}</p>
                    </div>
                    <audio controls className="h-8 w-36 opacity-80 sm:w-48" src={item.audio} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 bg-neutral-950/80 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-lg sm:relative sm:bg-transparent sm:px-0 sm:pb-4 sm:pt-0 sm:backdrop-blur-none">
        <button
          type="submit"
          disabled={isGenerating}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 px-4 py-3.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(56,189,248,0.25)] transition hover:shadow-[0_0_30px_rgba(56,189,248,0.35)] disabled:cursor-not-allowed disabled:opacity-60 sm:py-3"
        >
          {isGenerating ? "Synthesizing..." : `Generate with ${resolvedEngine === "openvoice" ? "OpenVoice" : "Coqui"}`}
        </button>
      </div>
    </form>
  );
}
