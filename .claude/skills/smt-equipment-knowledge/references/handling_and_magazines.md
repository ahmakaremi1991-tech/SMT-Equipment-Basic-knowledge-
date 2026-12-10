# Board handling and magazines

Transport height on the handling line: **950 mm**. Belt speed **14 m/min**. On each conveyor the front rail is fixed and the rear rail moves for the width (crank or servo).

## Magazines
- **Body:** open frame (side plates with diagonal braces), about 355 mm long and 570 mm high. Inside, a **comb rail every 10 mm** on both sides; panels sit on the comb teeth.
- **Inner width = magazine size:** 164 / 175 / 190 / 212 mm. The conveyor and flipper width is set **exactly to the magazine width**.
- **Label colour by width** (owner's standard):

  | Width (mm) | Label colour |
  |---|---|
  | 164 | black |
  | 175 | yellow |
  | 190 | green |
  | 212 | blue |
- **Pitch** (panel every n comb slots): 3, 4 or 5, i.e. 30 / 40 / 50 mm. Positions per magazine = floor(45 / pitch): 15 / 11 / 9. The top positions stay empty.
- **Gap:** a panel in every n-th slot leaves the gap the loader's puller needs.

## Triple-magazine loader (≈ 1080 × 1750 × 1750 mm)
- **Build:** 3 magazines side by side on one servo **lift platform**; a **shuttle conveyor** travels front ↔ back to line up with each magazine and with the lane.
- **Unloads from the bottom slot upward.** Correct mechanics, confirmed from the owner's video:
  1. The shuttle lines up with the magazine; the lift brings the slot to conveyor height.
  2. A **white puller rod runs under the panel** into the magazine.
  3. Its **finger flips up behind the far edge** of the panel.
  4. The rod pulls the panel onto the shuttle conveyor; the finger goes down.
  5. The shuttle travels to the lane and the belt carries the panel out.
- **Loading time:** ≈ 18–24 s per board (rear magazine). An operator swaps an empty magazine without stopping the machine.

## Triple-magazine unloader (mirror of the loader)
- **Fills from top to bottom.**
- **Correct pusher mechanics** (owner's top-view video). The pusher does **not** travel into the magazine with the panel:
  1. The panel arrives; the conveyor carries it to the **end sensor**. The pusher waits at its **reference point**, raised.
  2. The shuttle lines up with the free slot (lift to slot height).
  3. The **conveyor belts drive the panel into the magazine as far as they reach**.
  4. The pusher, a **black lever on a linear actuator with a red drive belt** beside the conveyor, drops behind the trailing edge, travels to it and **pushes the panel home**. It **stops at the magazine entrance**.
  5. The lever lifts and returns to its reference point.
- **Sorting:** good and bad panels can go to different magazines.

## Destacker (logistics loader)
- Buffer of 8 bare-board stacks (60 mm each, FIFO).
- A clamp separator takes the top board off the stack, so the force does not depend on the stack weight.
- It also passes loader boards through.

## Laser marker
- **Size:** ≈ 830 × 1565 × 1550 mm.
- A CO₂ or fibre laser on X/Y burns a 2D data-matrix code into the solder resist while a side clamp holds the board.
- A camera reads the code back. Window 80 × 80 mm, ±100 µm.

## Scanning conveyor
500 mm dual track, one code reader per lane, smoked hinged hood, lane-width knobs.

## Linking conveyor
1000 mm in 2 zones of 500 mm (one board per zone, so it is a small buffer). ESD belt, no cleaning head.

## Shuttle conveyor (1 → 2 lanes)
- The conveyor traverses sideways (servo) to lane 1 or 2.
- Its output section then **extends towards the downstream machine** (≈ 500 mm), carrying the board, **hands it over (pushes it on)**, and retracts.
- It skips a lane that is full downstream.

## Belt FIFO buffer
- Tall cabinet (≈ 500 × … × 1700 mm) with a rounded window.
- **Two stacks of belt segments, one per lane**, 20 boards per lane at 27 mm pitch.
- A drive engages the selected segment. Modes: FIFO / LIFO / bypass.
- Often placed between the reflow oven and the AOI.

## Inverter / flipper
- Rotates the board **180° about the travel (X) axis**, so the second side can be processed. Cycle ≈ 8 s, torque limiter.
- In a sorting line: for **BOT-side** inspection both flippers turn every panel; for **TOP side** they just pass it through (bypass).
