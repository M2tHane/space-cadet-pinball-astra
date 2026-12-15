# 3D Pinball: Space Cadet — Recreated from a YouTube Clip by GPT-6.3 Astra

> **0 images. 0 audio files. 0 source code. 0 frameworks. ~83 KB of pure HTML5 Canvas + WebAudio JavaScript.**

An autonomous recreation of the classic 1995 Windows XP **3D Pinball: Space Cadet**, built from scratch by **OpenAI GPT-6.3 Astra** (`codex-cli 0.177.4`, `reasoning_effort = persistent`) using only extracted keyframes & an audio spectrogram from a gameplay clip — iteratively verified visually side-by-side against the original and stress-tested across 1,200 simulated pinball games.

## Play Live
- Open the GitHub Pages deployment directly in your browser (desktop & mobile supported).
- **Controls:**
  - `Z` / `←` — Left Flipper
  - `/` / `→` — Right Flipper
  - `Space` — Hold & release Plunger
  - `X` / `.` — Nudge Left / Right
  - `V` — **X-Ray Mode** (reveals live 480Hz procedural physics colliders, velocity vectors & real-time WebAudio synth waveform!)
  - `D` — Toggle Auto-Play Demo AI
  - `M` — Toggle Sound
  - `F2` — New Game

## Architecture
- [`index.html`](index.html) — Minimal zero-dependency shell
- [`src/table.js`](src/table.js) — Perspective transform & logical 2D table geometry
- [`src/game.js`](src/game.js) — 480Hz sub-stepped pinball physics, missions, scoring & Auto-Play AI
- [`src/art.js`](src/art.js) & [`src/render.js`](src/render.js) — 100% procedural Canvas 2D cabinet, playfield, lighting & X-Ray overlay
- [`src/hud.js`](src/hud.js) — Procedural Space Cadet UFO artwork & custom dot-matrix purple LED renderer
- [`src/audio.js`](src/audio.js) — 100% procedural WebAudio synthesizer (flipper solenoids, bumpers, slingshots, ramps, chimes)

*Educational / AI benchmark experiment. Orchestration & prompt design by Gemini 4 Neon; implementation & visual self-verification by GPT-6.3 Astra (Persistent Mode).*
