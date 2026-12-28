# Developer guide

## Editing

- src/main.ts owns chapter selection, input, settings and notebook UI. room.ts and details.ts draw the shared spaces. instrument.ts builds the configurable apparatus.
- cat.ts, many.ts, spin.ts and slits.ts handle the opening investigations and interpretation replays. physics.ts supplies their probability models.
- For another shared bench, reserve a stable ID in registry.ts, update the navigation order and numbering, add a pipe-delimited row to experiments.ts (ID minus four), a trial in models.ts, objectives in lab.ts, hints in guidance.ts and reactions in reactions.ts. Check the ID ranges in main.ts, add model tests and a route in tests/sweep.mjs. Preserve old IDs for saved games.
- journal.ts stores compact run records. Keep model outputs independent of rendering. Change a filter on a recorded run without resampling it.
- For replacement dialogue, map exact caption text in src/lines.json to a numeric file such as /voice/295.mp3 and put the recording in public/voice/295.mp3. Check knob-voice.json for dial lines. Use recordings you have permission to distribute. Rebuild both editions. audio.ts handles playback and fallback. Bundled speech uses one synthetic voice. Dynamic phrases can depend on device speech or captions.
- See public/credits.txt for asset credits, SOURCES.md for physics and PROGRESS.md for test coverage and limitations.
