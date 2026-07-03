# Project Brief: Voice Studio

## Purpose

Voice Studio is a voice clone and voice generator web app. It lets users choose between OpenVoice and Coqui TTS engines (or auto-select), upload or record a voice sample, enter text, and generate synthesized speech with a polished UI including waveform visualization, playback, and generation history.

## Target Users

- Developers and creators experimenting with voice cloning
- Users wanting fast text-to-speech with voice style transfer
- Prototypers evaluating OpenVoice vs Coqui TTS

## Core Use Case

1. User uploads or records a voice sample.
2. User selects synthesis engine (Auto / OpenVoice / Coqui).
3. User enters text.
4. App calls `/synthesize` to produce audio.
5. Playback and waveform visualization are shown.
6. Output saved to history for reuse.

## Key Requirements

### Must Have

- Modern Next.js 16 + React 19 + Tailwind CSS 4
- Engine selection: Auto / OpenVoice / Coqui
- Voice sample upload and recording
- Text input with character count
- Audio playback with waveform visualization
- `/api/synthesize` backend integration point
- Clean, professional dark-themed UI
- Bun as package manager

### Nice to Have

- Real OpenVoice / Coqui model integration
- Persistent history and downloads
- Voice model library and previews

## Success Metrics

- Clean, zero-error TypeScript setup
- Passing lint and type checks
- Smooth UX from upload to playback in under 3s (demo mode)

## Constraints

- Minimal dependencies by default
- Frontend-first demo with placeholder synthesis until real models are connected
- Framework: Next.js 16 + React 19 + Tailwind CSS 4
