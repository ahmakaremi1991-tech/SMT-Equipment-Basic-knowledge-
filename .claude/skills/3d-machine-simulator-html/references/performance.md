# Performance — high speed, low lag

**What usually makes a page slow:** draw calls (one per mesh per pass), shadows recalculated every frame, a render loop that never rests, retina pixel ratio, and a long blank build at start. The triangle count rarely matters.

## Results measured on the SMT pages (WebGL draw calls per frame)
| Page | Before | After | While paused |
|---|---|---|---|
| sorting line (line + racks + room + 2 people) | 764 | 224–311 | 0 |
| placement (≈ 400 components) | 1700 | 618 | 0 |
| reflow | 799 | 267 | 0 |
| handling line (60+ panels in magazines) | 428 | 79 | 0 |

## The recipe (in this order)
1. **Merge parts that never move.** Use `freezeStatic(root, dynSet)`: per rigid body, meshes that share a material, shadow flags, layers and render order become one mesh. Every sub-group that is not in `dynSet` is flattened into its nearest moving ancestor.
   - `dynSet` must hold every object that moves, rotates, scales, hides or is removed (hood pivots, shuttles, rods, fingers, lifts, rotors, heads, doors, toggled effect meshes).
   - Generate it with **`tests/probe_dyn.js`**: it runs the page for minutes, presses every toolbar button and records every changing object as a path of child indices. Store it as JSON and resolve the paths at start-up.
   - Merge right after building and **before** anything is spawned.
2. **Share identical materials** with `shareMaterials(root, shellMats, keepSet)`. Keep out anything animated per object: emissive lamps, LED rings, foil / cover materials changed by buttons.
3. **Instancing for repeated moving things** (panels, components, feeders, boxes):
   - one `InstancedMesh` per part geometry, with per-frame matrices from each object's hidden template meshes
   - `castShadow=false`, `frustumCulled=false`, `count=n`, **`visible = n > 0`** (count 0 still costs a draw)
   - for big parts, use a **full / light level of detail**: full detail only near the camera or where it matters (inside the inspection machine); a light vertex-coloured box version elsewhere
4. **Progressive placement:** if parts appear one by one at fixed spots (placement), build one merged layer per material sorted by time and reveal it with `geometry.setDrawRange(0, n)`.
5. **Level of detail per machine:** use `machineLOD(m, detailGroup, {near, always})` to hide inner mechanisms when the camera is far and the cover is closed. If an inset camera needs them, show them during the inset render only.
6. **Shadows:** set `renderer.shadowMap.autoUpdate=false`; set `needsUpdate` only when a big part moved (a signature string), at most 10 times a second. Moving small parts don't cast. Shadow map 2048; size the shadow camera to the scene.
7. **Render on demand:** draw only if
   - the sim is advancing, or
   - the camera changed (`controls.update()` returns true), or
   - a tween or follow is active, or
   - a hood is moving, or
   - a blink state changed, or
   - the UI was clicked (`RenderGate.dirty`).

   While paused, expect 0 frames drawn.
8. **Pixel ratio** ≤ 1.5 (1 on Low).
9. **Quality switch** Auto / High / Low: Auto drops to Low (no shadows, pixel ratio 1) if the measured fps is below 28 over 2 s. Measure with real `performance.now()` deltas, never with the clamped frame dt.
10. **Insets** (extra camera views): render into a render target at ≤ 10 Hz and copy it each frame, or rely on frustum culling of a tiny orthographic camera. Skip them when hidden or minimised.
11. **Loading screen:**
    - an overlay with a progress bar
    - build in steps with `await nextFrame()`
    - `renderer.compile(scene, camera)` before hiding it
    - a static "Loading 3D library…" text while the scripts download
12. **Shared libraries cached** (multi-file version) when the site has many pages.
13. **Add a Performance overlay:** fps, draw calls, triangles, shaders, quality, build time.

## Retrofitting an existing page without rewriting it
`v2shim.js` wraps the renderer:
- shadow `needsUpdate` limited to 10 Hz
- inset renders cached in render targets
- whole frames skipped while paused and unchanged (wraps `clear` and `render`)
- `v2Init({roots, paths (from the probe), dyn, keepMats, shell, paused, beforeRender})` merges static parts and sets quality, HUD and loading

## Budgets
- **Full line page:** ≤ 300–320 draw calls in the overview.
- **Single machine:** ≤ 150.
- **While paused:** 0 frames drawn.
- **Check:** `tests/perf_all.js` (v1 vs v2) and a screenshot comparison (`tests/visual_v1_v2.js`); differences should be text or timing only.
- **Headless SwiftShader** is fill-bound, so its fps doesn't show the gain: report draw calls, not headless fps.
