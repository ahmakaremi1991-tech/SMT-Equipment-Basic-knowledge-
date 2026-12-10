# Testing and publishing

## Headless testing (Playwright + Chromium, SwiftShader)
```js
const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
await page.addInitScript(() => { window.__step = 0; localStorage.setItem('smt-quality','high'); });
await page.goto('file://…/index.html');
await page.waitForFunction(() => window.__sim && (window.__sim.ready === undefined || window.__sim.ready));
await page.evaluate(() => { __sim.start(); __sim.ff(120); });   // fast-forward simulated time
```
- **Collect errors:** `pageerror` and console `error`. A page is not done until it shows **0 errors**.
- **Scenario tests:**
  - **Setup gating:** START is disabled until the setup is valid.
  - **Every routing branch:** PASS → good, FAIL → defect.
  - **Capacity and blocking**, e.g. a full magazine.
  - **Controls:** PAUSE / STOP / RESET.
  - **Language switch** (EN / RO).
  - **A full run to completion:** counters, racks and the log must agree.
- **Path checks for people:** sample their position while walking (e.g. never outside a room on a room-internal trip).
- **Draw calls:** wrap `WebGLRenderingContext.prototype.drawElements` / `drawArrays` (+ the instanced variants) and count per `requestAnimationFrame` tick (`tests/perf_all.js`). Before measuring, run whatever the frame normally runs before render (e.g. `PANELS.update()`).
- **Visual regression:** the same moments in the old and new versions. Use fixed sim times; `endTween()` / set the tween to its end before the screenshot; compare pixels (ignore log text) — `tests/visual_v1_v2.js`.
- **Phone:** `devices['iPhone 13']`. Check the collapsed side panel, the toolbar, and that modals fit.
- **Screenshots for the owner:** take them after the camera tween finishes, with the HUD visible, and show both themes.

## Reading the owner's videos and photos
```
ffmpeg -i video.mp4 -vf "fps=2,scale=640:-1" frames/f_%03d.jpg   # then build contact sheets with PIL (3 × 4 grids)
```
Compare model frames with video frames side by side before saying a motion is correct.

## Publishing (GitHub Pages)
- **Repo layout:**
  - `index.html` (catalogue or main page)
  - `machines/*.html`
  - `img/*.jpg` (thumbnails at 800 × 500)
  - `source/` (builders + sources)
  - `docs/`
  - `machines/v1/` or `/v1/` for the previous versions
- **Pages:** Settings → Pages → Branch `main`, folder `/ (root)`. **The github.io URL is case-sensitive:** use the repository's exact capitals (e.g. `…github.io/SMT-AOI-sorting-line/`).
- **Commit and push** after every finished step. Never commit `lib/` (npm), `out/`, caches or secrets (`.gitignore`).
- **Keep two docs current:**
  - `docs/PROJECT_HISTORY.md`: every request and decision, dated, brand-free.
  - `docs/HOW_TO_CONTINUE.md`: rebuild commands, tests, what lives where, how to start a new session ("Read docs/PROJECT_HISTORY.md and docs/HOW_TO_CONTINUE.md, then continue").
- **Catalogue cards:** thumbnail, title, one-paragraph description, a "BASIC KNOWLEDGE" box, and tags with the key numbers.
- **Before publishing,** grep for brand, company and person names.
