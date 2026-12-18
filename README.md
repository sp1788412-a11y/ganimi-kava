# Ganimi Kava — Indian Guerrilla Archer

A 2D HTML5 Canvas tactical archery game inspired by 16th–17th century Indian guerrilla warfare (*Ganimi Kava*), set across the Sahyadri and Aravalli hills.

## Features
- **Welcome → Campaign Flow:** Clean intro screen leading into a progressive campaign path with historical notes for each stage.
- **Step 0 — Aim & Controls Training:** Interactive range with live drill checklist (`Move`, `Climb`, `Hide in Bush`, `Bullseyes`, `Moving Dummy`, `Rope & Barrel`) and extended trajectory preview.
- **5 Progressive Historical Missions:**
  1. **Pratapgad Scout Ambush (1659)** — Small skirmish starter
  2. **Ambush at Umbarkhind Pass (1661)** — Medium convoy ambush
  3. **Night Raid on Sinhagad Approach (1670)** — Night stealth, torches & powder caches
  4. **Arrows of Haldighati Ridge (1576)** — Armored patrols & rockfall traps
  5. **Panhala Mist Siege-Break (1660)** — Dawn mist siege finale
- **4 Arrow Types:**
  - `1` **Teer** (Standard unlimited silent arrow)
  - `2` **Agni-Baan** (Fire arrow — burns carts & ignites barrels)
  - `3` **Shabda-Baan** (Chime decoy — lures guards away)
  - `4` **Tri-Baan** (Triple volley)
- **Procedural Web Audio & GSAP UI:** Zero external audio files; local GSAP UI animations.

## Controls
- **Aim & Shoot:** Hold Left Mouse Button to draw bow, release to fire (**Right Click** or `R` to cancel)
- **Move along ledge:** `A` / `D` or Arrow Left/Right
- **Climb ledges:** `W` / `S` or Arrow Up/Down
- **Crouch / Hide in green bush:** `C` or `Space` (2x Ambush damage while hidden)
- **Switch arrows:** `1`–`4`

## Run Locally
Serve the `ganimi-kava` folder with any static server:
```bash
python -m http.server 4173
```
Then open `http://localhost:4173` in your browser (or deploy directly to GitHub Pages).
