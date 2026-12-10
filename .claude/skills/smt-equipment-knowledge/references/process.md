# SMT process — what happens, why, and what goes wrong

## Flow
```
bare board ─► loader / destacker ─► laser marker (2D code) ─► scanner (MES login)
          ─► solder paste printer ─► SPI (3D paste check) ─► pick-and-place (1…n)
          ─► reflow oven ─► (FIFO buffer) ─► AOI ─► AOI review table ─► unloader
```
- **Double-sided boards:** the first side goes through the whole line, an **inverter** turns the board, and the second side follows (often on the same line).
- **Dual-lane lines:** a **shuttle** splits one input into two lanes, so dual-lane machines double their output on the same floor space.

## Steps
| Step | Purpose | Main parameters | Typical defects caught later |
|---|---|---|---|
| Laser marking | Unique 2D data-matrix code per board, for traceability | window 80 × 80 mm, ±100 µm, read back by camera | unreadable code → "no read" stop at the scanner |
| Scanning | Board logs into the MES, which sends each machine its program | 1 reader per lane | wrong program, if skipped |
| Printing | A stencil (≈ 0.13 mm thick, laser-cut apertures) sits on the board; the squeegee pushes paste through onto the pads | squeegee speed 1–300 mm/s, force 40–250 N, snap-off, under-stencil cleaning interval, ±12.5 µm alignment; core cycle ≈ 7 s + print | insufficient / excessive paste, bridging, offset — about 60–70 % of solder defects start here |
| SPI | 3D measurement of every paste deposit: projected moiré fringes bend over the paste, giving height, area, volume and offset | FOV ≈ 61 × 46 mm, Z resolution < 1 µm, 0–250 µm height | missing, insufficient, excessive, shifted or bridged paste |
| Placement | Vacuum nozzles pick parts from tape feeders; a camera measures offset and rotation on the fly; the head corrects them while placing | speed in cph (e.g. 42 000 cph class), ±40 µm per chip, 2 × 16-nozzle heads, feeder carts 4 × 30 slots (8 mm) | missing, shifted or rotated parts, wrong polarity |
| Reflow | Melts the paste into solder joints along a thermal profile | SAC305: preheat → soak (flux activates, solvents evaporate) → reflow above the 217 °C liquidus (peak ≈ 245 °C, TAL ≈ 60–90 s) → controlled cooling; N₂ atmosphere, residual O₂ monitored | tombstoning, voids, cold joints, bridging, solder balls |
| Buffer | Absorbs short stops downstream (often between reflow and AOI) | 20 boards per lane at 27 mm pitch; FIFO / LIFO / bypass | — |
| AOI | 2D images under different light angles and colours plus 3D moiré; a decision per component against limits | 15 MP top camera, FOV 58.56 mm, 4 side cameras, 4-way moiré; 20 FOV per 250 × 200 mm board | missing, shifted, tombstone, rotated, wrong polarity, lifted lead, fillet shape |
| AOI review | An operator checks every call; a camera on X/Y drives to each call and shows a magnified image | 1–3 calls per board, OK / NG keypad | false call → OK; real defect → NG, the board goes out by hand for repair |
| Unloading | The board goes back into a magazine (good / bad magazines possible) | filling top → bottom | — |

## Key ideas to explain to beginners
- **Process machines** (printer, SPI, placement, reflow, AOI) change or judge the board. **Handling machines** only move, buffer, turn and identify it.
- **Cycle time** is the time between two boards leaving a machine. **Lead time** is the time one board spends inside. The slowest machine (the **bottleneck**) sets the line output; a full AOI inspection can be 15–20 s per board.
- **AOI is set strictly**, so most calls are false calls. Operator judgement at the review table (or remotely) is part of the process.
- **Traceability:** the code read at the scanner links the board to all process and test data.

## Sorting (offline)
Suspect panels are re-inspected offline and sorted into good and defect magazines; see `sorting_line.md`.
