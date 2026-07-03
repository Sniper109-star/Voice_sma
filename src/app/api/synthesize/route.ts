export const runtime = "nodejs";

function stringToHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function hashToFrequency(hash: number): number {
  return 200 + (hash % 400);
}

function encodeWav(samples: Float32Array, sampleRate: number, numChannels = 1): Buffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }

  return Buffer.from(view.buffer);
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let body: { text?: string; engine?: string; voiceSample?: string } = {};

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      const formData = await request.formData();
      body = {
        text: formData.get("text")?.toString(),
        engine: formData.get("engine")?.toString(),
        voiceSample: formData.get("voiceSample")?.toString(),
      };
    }

    const text = body.text || "Hello, this is a voice clone demo.";
    const engine = body.engine || "openvoice";
    const hash = stringToHash(text + (body.voiceSample || ""));
    const baseFreq = hashToFrequency(hash);

    const duration = engine === "openvoice" ? 1.2 : 2.0;
    const sampleRate = engine === "openvoice" ? 22050 : 44100;
    const samples = new Float32Array(Math.floor(sampleRate * duration));

    for (let i = 0; i < samples.length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 3);
      const voice =
        engine === "coqui"
          ? Math.sin(2 * Math.PI * baseFreq * t) * 0.6 +
            Math.sin(2 * Math.PI * baseFreq * 2.01 * t) * 0.25 +
            Math.sin(2 * Math.PI * baseFreq * 3.02 * t) * 0.15
          : Math.sin(2 * Math.PI * baseFreq * 1.005 * t) * 0.8;

      samples[i] = voice * envelope * 0.8;
    }

    const wavBuffer = encodeWav(samples, sampleRate);
    const base64 = wavBuffer.toString("base64");
    const dataUri = `data:audio/wav;base64,${base64}`;

    return Response.json({ audio: dataUri, engine, duration, sampleRate });
  } catch (err) {
    return Response.json({ error: "Synthesis failed" }, { status: 500 });
  }
}
