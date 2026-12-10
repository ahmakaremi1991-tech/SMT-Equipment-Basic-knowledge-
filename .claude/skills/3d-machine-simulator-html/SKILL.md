---
name: 3d-machine-simulator-html
description: Build interactive 3D HTML simulations of machines, robots, robot cells and production lines with three.js, in a proven house style — White / Dark-gray theme, collapsible side panel with on-screen-data toggles, bottom toolbar, status HUD, cycle-time badge, glass hoods, signal towers, X-ray, camera views, EN/RO texts — that run fast with low lag (merged static parts, instancing, render on demand, shadow scheduling, quality switch), work offline as one HTML file, are tested headless and published on GitHub Pages. Use for any "make a 3D/HTML simulation, digital twin, animated machine, robotization or line layout page" request.
---

# 3D machine simulator (HTML)

This recipe and code produced the SMT equipment pages (printer, SPI, placement, reflow, AOI, handling line) and the AOI sorting line with people. Start from `assets/`, follow the workflow, and keep the house style unless the owner asks otherwise.

## Workflow
1. **Research before modelling.** Datasheets, technical drawings and brochures give sizes, modules and motion order. Ask the owner for photos or videos of the real equipment and read the videos frame by frame (ffmpeg at 2 fps, contact sheets). Never make up mechanics; if a source is missing, say so.
2. **Fix scale and conventions.** Units mm, Y up, flow left → right (+X), operator side +Z, a common transport height, and lanes at fixed Z. Every page uses the same scale so machines can be joined into a line later.
3. **Start from the shell.** `assets/page.py` + `shell.css` + `shell.js` + `common.js` give the theme, side panel, overlays, toolbar, renderer, floor and helpers. See [references/ui_shell.md](references/ui_shell.md).
4. **Model the machine** with the helpers (`box`, `cyl`, `label`, `canvasTex`, `std`): cabinet, frame, glass hood on a pivot, function label, signal tower, moving assemblies as Groups. Every part that moves or hides is its own Group. See [references/architecture.md](references/architecture.md).
5. **Animate with coroutines** (`Co`, `tw`, `conveyTo`, `yield FRAME`): one generator per station, with a hand-off between stations; a state text for the HUD; `simTime`, `speed` and `window.__step` / `__sim.ff()` for tests.
6. **Add the UI:** START / PAUSE / STOP / RESET, speed, views, open covers, X-ray, labels, event log, cycle time, minimise buttons, setup panel, EN/RO.
7. **Speed pass (do it, don't skip):** `perf.js` + the recipe in [references/performance.md](references/performance.md). Budget about 300 draw calls for a full line and about 0 frames drawn while paused.
8. **Test headless:** load with no errors, run scenarios through `__sim`, count draw calls, compare screenshots before and after, check a phone viewport. See [references/testing_publishing.md](references/testing_publishing.md).
9. **Publish:** commit and push to the GitHub repo with Pages; keep `docs/PROJECT_HISTORY.md` and `docs/HOW_TO_CONTINUE.md` up to date.

## House rules
- **Brand-free:** no manufacturer, company or person names in published pages, code or repos.
- **Look:**
  - dark-gray default theme with a White option
  - blue (`#1e6fd9`) function labels
  - glass hoods that open, red / amber / green signal towers
  - floor with ESD lines
- **Status colours:** green = running, yellow = paused / waiting, red = stopped / fault (blink).
- **Text:** plain language in UI and logs; units always shown (mm, s, panels/h).
- **Before changing a working page:** build the new version next to it (`/v2/`), let the owner compare, then swap and keep the old one in `/v1/`.
- **Read [references/pitfalls.md](references/pitfalls.md) before debugging.** Most problems met before are listed there with their fix.

## Assets (copy into the new project)
| File | What it is |
|---|---|
| `page.py` | Builds the page shell around your scene, toolbar, side sections and script |
| `shell.css`, `shell.js` | Theme (White / Dark gray), collapsible side panel, overlay toggles, cycle badge, insets |
| `common.js` | Renderer, scene, camera, OrbitControls, lights, environment map, floor, helpers |
| `perf.js` | `freezeStatic`, `shareMaterials`, `instanceRepeat`, `machineLOD`, `ShadowSched`, `RenderGate`, `Quality`, `PerfHUD` |
| `v2shim.js` | Drop-in speed layer for an existing page: shadow and inset throttling, skip frames while paused, merge by probe |
| `people.js` | Low-poly worker / technician with walk, carry and work animations, merged per limb |
| `instanced_panels_example.js` | Instancing many identical moving objects, with a full / light level of detail |
| `starter_cell.js` + `build_starter.py` | Working template: robot cell (conveyor, 4-axis arm with IK, tray, hood, tower, HUD, speed layer) |
| `starter.html` | The built starter: open it to see the style |
| `tests/probe_dyn.js` | Finds every moving part automatically, so merging never freezes one |
| `tests/perf_all.js` | Real WebGL draw calls per frame, v1 vs v2, while running and while paused |
| `tests/visual_v1_v2.js` | Screenshots of two versions at the same moments, for pixel comparison |

Build the starter:
```
npm install three@0.147.0 --prefix lib
python3 build_starter.py lib/node_modules/three
```
three.js r147 (global `THREE` build) is the version used; r186 ES modules also work through esbuild (see `architecture.md`).
