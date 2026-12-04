# Berlin Snow Globe

A snow globe of Berlin that you shake. Inside: a miniature night-time Berlin — Fernsehturm, Funkturm,
Brandenburger Tor and Berghain (queue included) — and instead of snow, a crowd of party people, confetti and
glitter. Shake it (drag inside the globe, press **Shake it!**, or shake your phone) and they fly while club
lights and beams wash the background; afterwards everything settles back onto the skyline.

## Sources

None. Everything is drawn procedurally on a `<canvas>`; no external images, data or sounds. The shaker sound
is synthesised with the Web Audio API.

## How it was made

Built on 4 December 2026 in one session with the omp coding agent, running the model
`unsloth/unsloth/Qwen4-35B-A3B-GGUF`. Token usage was not recorded for this session. Vite + TypeScript,
no runtime dependencies.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```