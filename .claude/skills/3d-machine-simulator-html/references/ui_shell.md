# UI shell — theme, layout, controls

## Page layout (from `page.py`)
```
┌ rail ┬ side panel (collapsible) ┬──────────── stage (canvas) ────────────────┐
│ ☰    │ title + subtitle          │ [title panel]   [cycle badge]   [status HUD]│
│ ☾/☀  │ Theme: White | Dark gray  │                                  event log  │
│ vtxt │ On-screen data toggles    │ [inset 2D] [inset 3D]          [tags]        │
│      │ extra sections (setup…)   │ ┌──────────── bottom toolbar ─────────────┐ │
│      │ machine / spec table      │ │ START PAUSE STOP RESET · speed · views  │ │
│      │ flow strip (line order)   │ └──────────────────────────────────────────┘ │
└──────┴───────────────────────────┴────────────────────────────────────────────┘
```
`page(dict(title, fn, sub, overlays=[(id,label,default)], specs=[(k,v)], extra_side, machine_html, flow, flow_title, stage_html, toolbar, libs, script, css))`

## Theme
- `:root` (dark gray) and `:root[data-theme=light]` (White) CSS variables:
  - `--pan` (panel background)
  - `--line`
  - `--tx`
  - `--mut`
  - `--acc` (#1e6fd9)
  - `--cy` (cyan accent)
  - `--btn` / `--btnh`
  - `--ok` / `--ng` / `--warn`
  - `--scene`
- **3D side:** `SMT.onTheme(dark => …)` sets the scene background (0x10151d dark / 0xeef1f5 light), floor texture, stub colours, light intensity and tone-mapping exposure.
- **Storage:** the theme is saved in localStorage (`smt-theme`), as are the side-panel state (`smt-side`) and each overlay (`smt-ov-<id>`).

## Overlays (on-screen data)
- Any stage element with `data-ov="<id>"` is shown or hidden by the matching checkbox.
- **Typical set:**
  - title
  - cycle
  - hud (status)
  - log
  - insets (camera views)
  - hint
  - perf (performance)
- **Minimise buttons (–/+):** on the title, status HUD and insets, with the state remembered. Minimised, only the header remains, and an inset is not rendered.

## Controls
- **Toolbar:**
  - START / PAUSE(RESUME) / STOP / RESET
  - process action buttons (e.g. "Mark panel for judgement")
  - speed 0.5× / 1× / 2× / 4×
  - camera views (Overview, per machine, Follow object, Top, special close-ups)
  - Open covers, X-ray, Labels
- **Side panel:** setup (an "Activate setup" switch; fields disabled until active; START disabled until valid; locked while running), counters, magazine fill bars, language, quality, demo actions.
- **Status HUD:**
  - line state pill
  - one row per station with a state pill: ok / idle / cl (yellow) / ng (red)
  - people's status
  - event log, newest on top: green ok, yellow cl, red ng
- **Cycle badge:** `SMT.cycle(value, sub, label)`, e.g. "8.4 s · 428 panels/h · lead time 27.6 s".
- **Modals:** for operator decisions (PASS / FAIL) and the run summary. A decision modal can disable its buttons until a condition is met (e.g. the technician reaches the PC).
- **Click on a hood** to open it: raycast against `hoods[].p`.

## Language (EN / RO)
- `I18N = {en:{…}, ro:{…}}`, `T(key, {vars})`, and `data-t="key"` on static elements.
- `i18nDom()` refreshes the DOM and `setLang()` rebuilds the 3D labels when the line is not running.
- Keep shop-floor names (e.g. PENTRU SORTARE) in both languages, with a translated subtitle.

## Phone layout (`@media (max-width:820px)`)
- The side panel starts collapsed.
- Compact toolbar with bigger buttons; hide secondary buttons.
- The HUD folds (tap its title).
- The cycle badge goes to the corner.
- Modals are 92vw wide.
- Hide the insets and the performance panel.
- The overview camera steps back on portrait screens: `k = clamp(1.75 / aspect, 1, 3.2)`.

## Visual vocabulary
- **Labels:** blue function label band on every machine; Mag 1/2 green and Mag 3 red tags; magazine width labels coloured.
- **Signal tower:** r / y / g emissive materials.
- **Glass:** transparent, `depthWrite:false`, `renderOrder:5`.
- **X-ray:** every shell material goes `transparent`, opacity 0.12.
- **Floor zones:** tinted transparent planes with signs on posts.
