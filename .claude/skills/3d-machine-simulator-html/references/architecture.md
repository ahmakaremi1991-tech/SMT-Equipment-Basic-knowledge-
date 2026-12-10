# Architecture — how a simulator page is put together

## Files and build
- **Single-file page (offline):** a Python builder concatenates:
  1. `common.js`
  2. shared parts (e.g. a PCB kit, handling parts)
  3. the machine code
  4. `perf.js`

  It inlines three.js r147 (`three.min.js`, `OrbitControls.js`, `BufferGeometryUtils.js` from `examples/js`) and calls `page()`. Result: about 750 KB, opens by double-click.
- **Multi-file page (faster for repeat visits):** `index.html` + `app.js` + `lib/three.min.js`, `lib/smt-core.js`… The browser caches the libraries. Use it for the main site; offer a single file when the owner wants "an HTML file".
- **ES-module pages** (three r186, e.g. a downloaded model): bundle with esbuild `--bundle --format=iife --minify` and inline the bundle. To add code that needs module variables, insert it into the entry file before the first `requestAnimationFrame(frame)`.
- **Builders patch, they don't fork:** a v2 builder imports the v1 builder and applies small text patches (`rep(s, a, b)` asserts that the target exists exactly once). One source then feeds both versions.

## Scene conventions
- mm, Y up, +X = flow; the operator stands at +Z; machines are centred on X; lanes at z = ±170.
- Transport height is a constant (`CONV_Y`, e.g. 900 or 950). If a model was built at another height, place it with a Y offset instead of rebuilding it.
- `std(color, rough, metal)` makes a material; `sm()` makes a material that belongs to the X-ray shell list.
- Helpers:
  - `box(parent, w, h, d, mat, x, y, z, {rx, ry, rz, cast})`
  - `cyl(parent, r1, r2, h, mat, x, y, z, {rx, rz, seg})`
  - `label(parent, text, w, h, x, y, z, {bg, fg, size, ry, rx})`
  - `canvasTex(w, h, draw)`

## Machine pattern
```js
const m = machine({key:'unloader', name:'UNLOADER', L:1080, build(m){ … }, reset(m){ … }, *run(m){ … }, update(m,dt){ … }});
// machine(): {g: Group, hoods: [{p: pivot, open, target, ang}], tags: [[text,x,y,z]], lamps: {r,y,g}, inbox, busy, state, outT, procT}
```
- Machines are laid out left to right: `m.x0`, `m.x1`, `m.cx`, `m.X(localX)`.
- **Moving assemblies are Groups** with clear names (car, rod, finger, plat, rot, head, beam, hoodPivot). Poses are set every frame from state variables (`m.cz`, `m.rodX`, `m.hook`, …), never from inside the geometry.

## Coroutine engine (motion and logic)
```js
const FRAME=-1; class Co{…}            // generator runner; `yield seconds` waits, `yield FRAME` waits one frame
function* tw(dur, fn){…}               // tween 0→1
function* conveyTo(b, x, v=233){…}     // move a part on a belt (counts `moving` for the belt texture)
function* hand(m, b){…}                // hand-off: wait until the next station is free, then push into its inbox
```
- **One generator per station:** `while(true){ wait for the inbox; process with tw/conveyTo; set m.st; hand to next }`.
- **Line work** (`cos`) freezes while the line is held (`hold='judge'`); **service work** (`svc`: people, magazine changes) keeps running.
- `stepSim(dt)` sub-steps at ≤ 30 ms. `__sim.ff(seconds)` fast-forwards for tests; `window.__step` fixes dt for headless tests.

## People and floor logistics (`people.js`)
- `makePerson({kind:'handler'|'tech'})`: low-poly body with pivots (hip, knee, shoulder, elbow, head, torso), merged per limb with vertex colours (about 10 draws per person), and a `hold` group for carried items.
- `updatePerson(p, dt)` modes:
  - walk: leg / arm swing, bob, lean
  - carry: arms forward
  - work: hands busy, head down
  - type
  - idle
- `walkPath(p, pts, speed, abort)` is a coroutine.
- **Routes:** a rectangle of aisles around the line, with an `entry` point and an `approach` list per location. When two places share the start of their approach (rooms), route between them directly; never go out to the aisle and back.
- **Job queue:** `callHandler(key, task)` with de-duplication, one coroutine per person working through its queue, and logged actions.
- **Objects off the machines** (magazines on racks or carried) are their own objects. Each frame, positions of their contents are derived from their world matrix.

## Inspection-style views (AOI)
- **Inset 2D:** an `OrthographicCamera` above the head (FOV size), layers 0 + 2 so effects like fringes show.
- **Inset 3D height map:** `scene.overrideMaterial` = a ShaderMaterial colour scale; add `#ifdef USE_INSTANCING p = instanceMatrix * p; #endif` for instanced meshes.
- Render the insets with scissor viewports after the main render; skip them when minimised.

## Test hooks
`window.__sim = {start, ff, rebuild, views, state, CNT, racks, people, …, ready}`. Every scenario a test needs must be reachable through `__sim` or a DOM button.
