# Active Context: Voice Studio

## Current State

**App Status**: ✅ Ready

Voice Studio is a voice clone and voice generator web app built on Next.js 16 + React + Tailwind CSS. It lets users upload a voice sample (or record one), enter text, choose between OpenVoice or Coqui TTS engines (with auto-select), and generate synthesized audio with playback and waveform visualization.

## Recently Completed

- [x] Voice Studio UI and core workflow
- [x] Engine selection (Auto / OpenVoice / Coqui)
- [x] Voice sample upload via drag-and-drop and media recorder
- [x] Text input with character count
- [x] `/api/synthesize` route generating deterministic demo WAV audio
- [x] Audio player with waveform visualization and playback controls
- [x] Generation history with recent outputs
- [x] TypeScript and ESLint passing
- [x] Next.js production build passing

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Voice Studio home page | ✅ Ready |
| `src/app/layout.tsx` | Root layout | ✅ Updated |
| `src/app/globals.css` | Global styles | ✅ Updated |
| `src/app/api/synthesize/route.ts` | Synthesis endpoint (demo engine) | ✅ Ready |
| `src/components/VoiceStudio.tsx` | Main feature orchestrator | ✅ Ready |
| `src/components/EngineSelector.tsx` | Engine cards & toggle | ✅ Ready |
| `src/components/VoiceUpload.tsx` | Upload + record + waveform | ✅ Ready |
| `src/components/TextInput.tsx` | Text area | ✅ Ready |
| `src/components/AudioPlayer.tsx` | Player + waveform | ✅ Ready |
| `src/hooks/useAudioRecorder.ts` | Recording hook | ✅ Ready |
| `src/lib/api.ts` | API client | ✅ Ready |
| `.kilocode/` | AI context & recipes | ✅ Ready |

## Current Focus

The app is functional as a front-end demo. To integrate real inference:
- Replace the WAV generation logic in `src/app/api/synthesize/route.ts` with actual OpenVoice or Coqui model calls, or route to a Python backend.
- Add persistence for generation history (database or localStorage).
- Add voice model management and real-time transcription for sample validation.

## Quick Start

- `bun dev` to run locally
- `bun typecheck` and `bun lint` to validate

## Session History

| Date | Changes |
|------|---------|
| 2026-07-03 | Built Voice Studio: voice clone/generator UI with engine selection, sample upload, recording, synthesis, playback, and history |
