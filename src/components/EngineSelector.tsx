"use client";

type Engine = "auto" | "openvoice" | "coqui";

const engines: { value: Engine; label: string; subtitle: string; color: string }[] = [
  {
    value: "auto",
    label: "Auto-select",
    subtitle: "Best engine for your hardware",
    color: "from-violet-500 to-fuchsia-500",
  },
  {
    value: "openvoice",
    label: "OpenVoice",
    subtitle: "Fast, low-latency cloning",
    color: "from-sky-500 to-blue-600",
  },
  {
    value: "coqui",
    label: "Coqui TTS",
    subtitle: "High quality, expressive",
    color: "from-emerald-500 to-teal-600",
  },
];

interface Props {
  engine: Engine;
  onChange: (e: Engine) => void;
  preferSpeed: boolean;
  onToggleSpeed: () => void;
}

export function EngineSelector({ engine, onChange, preferSpeed, onToggleSpeed }: Props) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-neutral-200">Synthesis Engine</h2>
            <p className="mt-0.5 text-xs text-neutral-400 sm:mt-1">
              OpenVoice is faster. Coqui is more expressive. Auto picks for you.
            </p>
          </div>
          <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-300">
            <input
              type="checkbox"
              checked={preferSpeed}
              onChange={onToggleSpeed}
              className="h-5 w-5 rounded border-neutral-600 bg-neutral-800 text-sky-500 focus:ring-sky-500"
            />
            Prefer speed
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {engines.map((item) => (
          <button
            key={item.value}
            onClick={() => onChange(item.value)}
            className={`relative overflow-hidden rounded-xl border p-4 text-left transition-all active:scale-[0.98] ${
              engine === item.value
                ? "border-white/20 bg-white/10 shadow-lg shadow-black/20"
                : "border-white/10 bg-white/5 active:border-white/20 active:bg-white/10"
            }`}
          >
            <div
              className={`absolute inset-0 -z-10 bg-gradient-to-br ${item.color} opacity-0 transition-opacity ${
                engine === item.value ? "opacity-20" : ""
              }`}
            />
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-white sm:text-sm">{item.label}</span>
              {engine === item.value && (
                <span className="h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)] sm:h-2 sm:w-2" />
              )}
            </div>
            <p className="mt-1 text-xs text-neutral-400">{item.subtitle}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
