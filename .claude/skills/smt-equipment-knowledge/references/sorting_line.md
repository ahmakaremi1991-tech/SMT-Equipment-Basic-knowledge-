# Offline AOI sorting line

**Purpose:** suspect panels (already assembled with all SMT components) are re-inspected offline and sorted into good and defect magazines.

## Equipment (single lane, lane 1)
Loader (3 magazines) → Flipper 1 → Scanner → AOI → Flipper 2 → Unloader.

Unloader magazines:
- **Mag 1** good
- **Mag 2** good (used when Mag 1 is full)
- **Mag 3** defects (red tag)

## Setup parameters
| Parameter | Values |
|---|---|
| Inspection side | TOP = both flippers bypass; BOT = both flippers flip 180° |
| AOI program | — |
| Magazine width | 164 / 175 / 190 / 212 mm (conveyor and flipper width = magazine width; label colour black / yellow / green / blue) |
| Pitch | 3 / 4 / 5 |
| Magazines to sort | every magazine is full |
| Magazine capacity | maximum = positions per magazine |

START is allowed only with a valid setup. Defaults when there is no setup: TOP, 212 mm, pitch 3, Program 1.

## Floor layout (spacing that "fits people")
- **Racks behind the line, about 2 m away.** Two rows with a 1.2 m aisle between them, and two groups 1.5 m apart:
  - **PENTRU SORTARE** (to be sorted, blue)
  - **SORTAT** (sorted, green)
  - **EMPTY MAGAZINES** (grey-blue)
  - **DEFECT LINE** (red)
- **Analysis room**, glass, about 5 × 4 m, 2.5 m in front of the line. It holds:
  - the **remote PC** (shows the same screen as the AOI monitor)
  - a microscope bench
  - a rack for defect magazines
- **The other SMT line** further away; the handler works there between calls.

## People and magazine flow
- **Handler (magazine operator)** normally works at another line and comes when called:
  - **START:** brings 3 full magazines from PENTRU SORTARE into the loader, then leaves.
  - **Loader magazine empty:** takes it to EMPTY MAGAZINES and brings a full one (if any is left).
  - **Both good magazines full** (Mag 1, then Mag 2): carries them to SORTAT and puts empty ones in (taken from EMPTY MAGAZINES; a spare stack is used if the area is empty).
  - **Defect magazine full:** carries it to the DEFECT LINE and puts an empty one in.
- **Quality technician** works in the analysis room (microscope / quality tasks):
  - **Judgement:** the line pauses, the same pop-up shows on the AOI and the remote PC, and he walks to the remote PC. PASS → good magazine, FAIL → Mag 3.
  - **Defect magazine on the defect line:** he carries it into the analysis room for double-check and quality-engineer verification.
- **The line waits, it does not fail**, while a magazine is out or full; the tower light shows yellow (waiting for the handler) or red (magazine full).

## Judgement rule used in the simulator
Every panel is GOOD unless the operator marks it while it is in the AOI. A marked panel can only be judged once.
