"use client";

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function TextInput({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-neutral-300 sm:text-xs">Text to synthesize</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={4}
        className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] p-4 text-base text-neutral-100 placeholder-neutral-600 outline-none transition focus:border-sky-500/50 focus:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        placeholder="Enter the text you want to convert into speech..."
      />
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-neutral-500">
          Cloning works best with 15–200 characters. Longer text auto-chunks.
        </p>
        <span className="text-[11px] tabular-nums text-neutral-500">{value.length} chars</span>
      </div>
    </div>
  );
}
