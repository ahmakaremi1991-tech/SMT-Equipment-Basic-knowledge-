# Machines — modules, motion sequences, numbers

Generic descriptions (no brands). Sizes are L × W × H in mm, L along the flow. "Sequence" is the step order a simulator should animate.

## Solder paste printer (single lane)
- **Size:** about 1180 × 1840 × 1606 mm. Print format 80 × 50 – 510 × 510 mm; stencil frame 450 × 450 – 800 × 900 mm.
- **Modules:**
  - board conveyor with stopper pin
  - lift table (nest) with support pins and side clamps
  - stencil frame
  - squeegee head on a Y beam: 2 blades, one per print direction
  - vision camera on an X/Y gantry, looking up at the stencil and down at the board
  - under-stencil cleaner: wiper roll, solvent, vacuum
  - glass hood
- **Sequence:**
  1. Board in, stopper up, clamp.
  2. The camera finds the fiducials on the board and the stencil; the table corrects X / Y / θ.
  3. The table lifts the board to the stencil (snap-off 0).
  4. The squeegee drops and travels; the paste roll moves along.
  5. The table lowers (separation speed).
  6. Board out.
  7. Every n prints the cleaner wipes the underside.
- **Numbers:** alignment ±12.5 µm at 6σ; core cycle ≈ 7 s + print time; squeegee 1–300 mm/s, 40–250 N.

## SPI — 3D solder paste inspection (dual lane, one head)
- **Size:** about 1000 × 1460 × 1727 mm. PCB 50 × 50 – 490 × 580 mm; transfer height 870–950 mm.
- **Modules:**
  - 12 MP telecentric camera
  - 4-way moiré projectors
  - RGB ring light
  - X/Y gantry (linear motors)
  - two conveyors with stoppers
- **Sequence per board:**
  1. Fiducials.
  2. FOV grid (≈ 61 × 46 mm; 25 FOV for 250 × 200 mm).
  3. At each FOV: 2D image plus fringe images from 4 directions.
  4. Compute height, area, volume and offset per pad.
  5. PASS / NG with a defect list.
- **Defect types:** missing, insufficient, excessive, offset, bridging.

## Pick-and-place (dual lane, dual gantry)
- **Size:** about 1280 × 2332 × 1444 mm.
- **Modules:**
  - 2 gantries, each with a 16-nozzle head
  - up-looking "on-the-fly" component camera
  - feeder carts (4 × 30 slots of 8 mm tape)
  - board conveyors per lane
  - front and rear covers / doors
- **Sequence:**
  1. Board in and clamped.
  2. Fiducial check.
  3. Trips of 16 parts: pick from tape → scan on the fly → place with offset correction.
  4. Board out.
- **Numbers:** 42 000 cph class, ±40 µm per chip. The demo board (289 parts) takes about 99 s per board per lane.

## Reflow oven (dual lane)
- **Size:** about 7200 × 1600 × 1500 mm; heated length 4550 mm.
- **Zones:** 9 preheat + 4 peak + 4 cooling, each with a circulation fan behind a nozzle plate.
- **Conveyor:** 2 pin chains with asynchronous speeds; N₂ atmosphere.
- **SAC305 profile:**
  - ramp ≤ 3 °C/s
  - soak 150–200 °C (flux activates)
  - liquidus 217 °C, TAL ≈ 60–90 s, peak ≈ 245 °C
  - cooling 2–4 °C/s
- **Simulation idea:** show the paste soaking, the flux evaporating, melting at the liquidus and solidifying in the cooling zone, with a live thermal profile chart.

## AOI — 3D automated optical inspection (dual lane, one head)
- **Size:** about 1250 × 1500 × 1600 mm. PCB 50 × 50 – 330 × 280 mm.
- **Modules:**
  - 15 MP telecentric top camera (FOV 58.56 × 58.56 mm at 15 µm)
  - multi-colour LED dome: white coax plus red, green and blue rings
  - 4 angled side cameras
  - 4 moiré projectors
  - linear-motor X/Y gantry
  - lift-up hood, front doors, signal tower, operator monitor
- **Sequence per board:**
  1. 2 fiducial marks.
  2. FOV grid, 5 × 4 snake order for a 250 × 200 mm board.
  3. At every FOV: 2D images under white coax, red, green, blue and the side cameras (≈ 0.05 s each), then 4 moiré phases at 0°, 90°, 180° and 270° (≈ 0.1 s each).
  4. Analyse; PASS / NG; calls go to the review table.

  A full inspection is about 15–18 s per board.
- **Views worth showing:** a TOP CAMERA · 2D inset (orthographic view of the current FOV, fringes visible during moiré) and a 3D HEIGHT MAP inset (colour scale 0–6 mm).

## AOI review table
- An operator console after the AOI:
  - a colour camera with ring light on an X/Y gantry drives to each call position
  - left screen: magnified call; right screen: call list
  - OK / NG keypad
- False call → OK, and the board continues. Real defect → NG: the board goes into a red tray and is taken out by hand.

## Handling machines
See `handling_and_magazines.md` for the loader, unloader, destacker, laser marker, scanner, linking conveyor, shuttle, FIFO buffer and inverter / flipper.
