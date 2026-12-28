# Quantum Games — The Unseen Lab · expanded playable build

The index contains 30 numbered investigations, seven named perspectives A–G and The Missing Page. All have interactive routes. This is a playable educational build with shared laboratory environments. The source includes the assets and build scripts for both web and standalone editions.

## Checks performed during development

- Node 24, TypeScript, Vite, Vitest. Production build and standalone bundling succeeded. All 45 tests passed, covering the registry, assets, repeatability, probability limits, distributions, correlations, saved bins and selected protocols. Vite flags the main bundle above its 500 kB advisory threshold.
- Chromium with software WebGL. The flagship walkthrough exercised cat, both Many-Worlds entry routes, Copenhagen and slit presets A–F. Continuity checks covered a fresh spin run, reload and reuse of a cat record across perspectives, both single films, disconnected detector and connected detector with display off and on, which-path completion, record pinning, resize, rapid dialogue changes and mute.
- The desktop sweep used programmatic button clicks in a real browser. It completed 33 shared-bench routes (04–30, C–G, finale), checking readings and journal entries. The finale compared a zero difference with a hypothetical 0.049 difference. The sweep ran muted without a speech API. A separate pointer test hovered and dragged the physical phase dial to 45° and fired the red button.
- Portrait layout sweeps at 390 × 844 exercised the shared modules in batches. An incorrect hydrogen test setting was corrected before rerunning the latter group. The first portrait finale run selected identical accounts on its second trial. The corrected different-account test passed on desktop and portrait mobile emulation. The mobile camera was adjusted after inspection.
- The offline touch test waits for the production cache, goes offline, reloads and taps through narration pause/resume/replay, notebook, movement stick, focus, seated mode, cat sketch and slit controls. Playback events include local rain and narration. The standalone test supplies only the HTML to an offline browser through Playwright interception and reaches the cat sketch. Direct file navigation was restricted in this test browser.
- Later maintenance fixed the saved first spin axis, scaled joystick centering and Windows asset path separators. Full walkthroughs preceded these last edits. The build, unit suite, spin route and offline checks were rerun. The spin test verified that Z remained the first axis after the change to X. A subsequent CSS-only adjustment allowed longer instrument labels to wrap and was followed by another build and portrait finale test. See the shots directory for selected screenshots.

## Reproduce

Run the README setup first. Browser scripts use Playwright and /usr/bin/chromium on Linux. Change executablePath for another installation. Keep dev on port 5173 and production preview on 4173. Run these one at a time.

```sh
node tests/play.mjs
node tests/physical.mjs
node tests/sweep.mjs
MOBILE=1 node tests/sweep.mjs
node tests/continuity.mjs
node tests/offline.mjs
node tests/file.mjs
```

## Remaining work

1. Profile real Iris Xe and Android hardware. SwiftShader in this cloud machine was slow, with 8 FPS on the offline retest and 4 FPS under concurrent automation. The 30–60 FPS target remains unverified. Check sustained thermal performance, input latency, PWA installation and local-file storage on target browsers.
2. Expand short guided exercises toward the requested 3–7 minutes with observational playtesting. Open experimentation varies by chapter. Several routes use discrete settings and repeatable trials on a shared bench. The opening uses layered artwork and camera motion. Lab interaction uses animated props and accessible action panels. Full hand animation and individually art-directed rooms for every investigation remain outstanding.
3. Review all 294 clips by ear, check caption timing with assistive technology, and test more devices without local voices. The roles share one synthesized voice. Narration accompanies key events and selected settings. Some UI operations are silent.
4. Have an independent physics educator check each simplification and historical attribution. Pilot-wave paths are illustrative. The collapse comparison is a sensitivity exercise. Saved traces are compact summaries. The game does not retain every raw trial indefinitely.
5. Repeat all routes with hardware touch and pointer input, including the revised portrait finale. Automated completion does not cover every possible action order, knob combination, browser permission, restart or button.
