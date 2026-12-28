<div align="center">

**QUANTUM GAMES**

# The Unseen Lab

*What is reality when nobody is watching?*

**30 investigations** &nbsp; · &nbsp; **7 perspectives** &nbsp; · &nbsp; **1 finale**

**[Download the offline game](https://raw.githubusercontent.com/KANCHARLAVENKATASURYAPRAKASHREDDY/quantum-games-the-unseen-lab/downloads/Quantum-Games-Offline.zip)** &nbsp; · &nbsp; [Web build](https://raw.githubusercontent.com/KANCHARLAVENKATASURYAPRAKASHREDDY/quantum-games-the-unseen-lab/downloads/Quantum-Games-Web.zip) &nbsp; · &nbsp; [SHA-256 checksums](https://github.com/KANCHARLAVENKATASURYAPRAKASHREDDY/quantum-games-the-unseen-lab/blob/downloads/SHA256SUMS)

[First experiment](#start-with-the-box) · [Lab guide](#lab-guide) · [Controls](#controls) · [Further reading](#further-reading)

</div>

![The Unseen Lab opening desk with a sealed wooden box and the chapter selector](shots/start.jpg)

A clock ticks beside a sealed box. Inside, a detector may already have recorded an event. Before you lift the lid, write down what you think has happened. If the detector has a record, what exactly changes when you look?

**Quantum Games — The Unseen Lab** is a first-person browser game about quantum mechanics. Step into the laboratory, set up an experiment and compare your prediction with the evidence. A spoken inner monologue follows your actions while a field notebook keeps your readings.

## Play offline

[Download the 7 MB ZIP](https://raw.githubusercontent.com/KANCHARLAVENKATASURYAPRAKASHREDDY/quantum-games-the-unseen-lab/downloads/Quantum-Games-Offline.zip), extract it, and open **Quantum-Games-The-Unseen-Lab.html** in a desktop browser with WebGL 2. All 294 narration clips are included. If your browser blocks local HTML, use the web build or run the source below.

## Run from source

Install [Node.js 24](https://nodejs.org/) and run these commands in a terminal.

```sh
git clone https://github.com/KANCHARLAVENKATASURYAPRAKASHREDDY/quantum-games-the-unseen-lab.git
cd quantum-games-the-unseen-lab
npm ci
npm run dev
```

Open the local address printed by Vite in a browser with WebGL 2. Select the box to begin or turn the page to browse all chapters. Sound starts with your first interaction. No accounts, API keys or subscriptions are required to play.

## Start with the box

1. **The Unopened Box** — Sketch Schrödinger’s thought experiment, connect a simulated decay detector and set the timer to one half-life. Predict the outcome before you open the box.
2. **Many-Worlds** — Follow the two correlated records in an illustrated replay. Each observer remembers a single outcome. The replay illustrates the interpretation. The observers cannot communicate across branches.
3. **Copenhagen** — Measure a spin twice along the same axis, then rotate the apparatus. Revisit the original box record and compare how each account explains it.
4. **The Double Slit** — Build a pattern one electron at a time. Leave the path detector connected and switch off its monitor. Now disconnect the detector itself. Which change brings back the fringes?

| The branch comparison | Individual electron impacts |
| :---: | :---: |
| ![Two records of the same experiment](shots/both.jpg) | ![Electron interference building up on a screen](shots/slits-1.jpg) |

## Lab guide

| Investigations | What you can test |
| :--- | :--- |
| 01–07 · States and measurements | Change slit settings, shift phase, predict counts and rotate a spin analyzer. |
| 08–13 · Correlations and records | Compare Bell correlations, sort quantum eraser records and vary environmental coupling. |
| 14–20 · Matter and light | Probe a barrier, scan a surface and match a photon to a hydrogen transition. |
| 21–25 · Interference and confinement | Vary measurement frequency, overlap two photons and change the width of a quantum well. |
| 26–30 · Quantum information and paths | Try to copy a state, apply teleportation corrections and sort entanglement-swapping results. |

**Seven perspectives** cover Many-Worlds, Copenhagen, pilot-wave theory, relational quantum mechanics, QBism, consistent histories and objective collapse. The finale, *The Missing Page*, asks what an experiment would need to resolve to tell two predictions apart.

<details>
<summary>Explore the optical bench, Bell test and finale</summary>

![Optical bench with interactive phase dial](shots/apparatus.jpg)

![Bell correlations and the CHSH bound](shots/chapter-9.jpg)

![The Missing Page compares two proposed accounts](shots/chapter-36.jpg)

</details>

## Controls

| Action | Desktop | Touch |
| :--- | :--- | :--- |
| Walk | W, A, S, D | On-screen stick |
| Look around | Drag or use arrow keys | Swipe the room |
| Operate equipment | Click, drag a dial or press E for the first action | Tap a control or drag a dial |
| Return to the apparatus | R or Focus | Focus |
| Compare two runs | Log → pin two records | Log → pin two records |
| Return to the study | Escape or Desk | Desk |

Open **Notebook** to check the current objective, live readings and diagrams. **Go deeper** reveals the mathematical model. Settings include seated play, reduced motion, text size and narration speed.

## Behind the experiments

The game uses TypeScript, Three.js, WebGL 2 and Vite. Scientific calculations are separate from the 3D scenes. A simulated decay time is sampled once per run, so reopening the same box preserves the result. The slit screen samples individual impacts from a calculated distribution. Saved readings stay in your browser.

Historical dialogue is original dramatization. The cat experiment takes place entirely on paper and in simulation. The game distinguishes measured effects from interpretations and treats objective collapse as a proposed change to the dynamics.

<details>
<summary>See the phone layout</summary>

<img src="shots/mobile.jpg" alt="Opening study on mobile" width="310"> <img src="shots/touch-chapter-36.jpg" alt="Touch controls in the finale" width="310">

</details>

## How the game was made

I designed the experiments and the first-person storytelling, then used **ChatGPT Codex** to build the game. Codex wrote the TypeScript simulations, built the Three.js laboratories and ran automated tests and browser walkthroughs.

The opening artwork was generated with ImageGen, the rain ambience with Sound, and the spoken dialogue with Piper. See the [asset credits](public/credits.txt) and [test results and limitations](PROGRESS.md).

## Build and test

| Command | Result |
| --- | --- |
| `npm test` | Run the physics, reproducibility and asset checks |
| `npm run build` | Check types and generate the installable web edition in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run standalone` | Bundle the game and its audio into `Quantum-Games-The-Unseen-Lab.html` |

For offline play, open the production version at localhost or serve `dist/` at the root of a dedicated HTTPS origin. Allow the service worker to cache the files before disconnecting. Clearing site data removes local saves.

[Developer guide](DEVELOPMENT.md) · [Test coverage and limitations](PROGRESS.md) · [Science by chapter](SOURCES.md) · [Asset credits](public/credits.txt)

## Further reading

- [OpenStax · University Physics, Volume 3](https://openstax.org/details/books/university-physics-volume-3) — optics, atomic physics and quantum mechanics
- [Nobel Prize in Physics 2022](https://www.nobelprize.org/prizes/physics/2022/popular-information/) — Bell tests and entanglement
- [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/entries/qt-issues/) — what the formalism leaves open
- [Englert · Fringe Visibility and Which-Way Information](https://doi.org/10.1103/PhysRevLett.77.2154) — the connection between path information and interference
