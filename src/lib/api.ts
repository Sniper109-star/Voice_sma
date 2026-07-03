export type Engine = "openvoice" | "coqui" | "auto";

export interface GenerateResponse {
  audio: string;
  engine: string;
  duration: number;
  sampleRate: number;
}

export async function generateVoice(
  text: string,
  engine: Engine = "auto",
  voiceSample?: File | null
): Promise<GenerateResponse> {
  const resolvedEngine = engine === "auto" ? "openvoice" : engine;

  const form = new FormData();
  form.append("text", text);
  form.append("engine", resolvedEngine);
  if (voiceSample) {
    form.append("voiceSample", voiceSample);
  }

  const res = await fetch("/api/synthesize", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Synthesis failed");
  }

  return res.json();
}
