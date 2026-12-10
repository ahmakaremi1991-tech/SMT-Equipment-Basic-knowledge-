---
name: smt-equipment-knowledge
description: Knowledge of SMT (surface-mount) production lines and their equipment — solder paste printer, SPI, pick-and-place, reflow oven, AOI and AOI review table, board handling (loader, unloader, magazines, destacker, laser marker, conveyors, shuttle, scanner, FIFO buffer, inverter/flipper) and offline AOI sorting lines. Use when explaining, documenting, training on, or simulating SMT equipment, machine sequences, magazine handling, inspection and sorting flows, line layouts and EN/RO shop-floor terms.
---

# SMT equipment knowledge

Basic and practical knowledge of an SMT line, collected while building interactive 3D simulations of every machine. Use it to explain equipment, write training material, plan a line, or give a simulator the right motion sequences and numbers.

## Rules
1. **Research first, never invent.** For any specific machine, check the manufacturer's datasheets, drawings, brochures and dealer listings, and ask the owner for photos or videos of their own equipment. Their videos settle disputes: the corrections in `references/handling_and_magazines.md` came from them. If no source exists, say so and mark numbers as estimates.
2. **Brand-free for public work.** Describe machines generically ("triple-magazine loader", "dual-lane 3D AOI"). Keep manufacturer, model, company and person names out of anything published.
3. **Use the line's units and conventions.** Millimetres; boards flow left → right; lane 1 is at the front.
4. **Use the owner's terms.** The lines here use Romanian floor names (PENTRU SORTARE, SORTAT). Keep them and give the English next to them (`references/glossary_en_ro.md`).

## What to read
| Need | File |
|---|---|
| Process flow, purpose of each step, defects, cycle times | [references/process.md](references/process.md) |
| Each machine: modules, motion sequence, key numbers | [references/machines.md](references/machines.md) |
| Loader / unloader mechanics, magazines (widths, pitch, colours), shuttle, buffer, inverter | [references/handling_and_magazines.md](references/handling_and_magazines.md) |
| Offline AOI sorting line: roles, layout, magazine flow, remote judgement | [references/sorting_line.md](references/sorting_line.md) |
| English ↔ Romanian terms | [references/glossary_en_ro.md](references/glossary_en_ro.md) |

## Quick facts
- **Line order:**
  1. loader / destacker
  2. laser marker
  3. scanner
  4. printer
  5. SPI
  6. placement (×n)
  7. reflow
  8. (buffer)
  9. AOI
  10. AOI review table
  11. unloader

  Handling machines move, buffer, turn and identify boards; they never change the board.
- **Machine-to-machine handshake:** SMEMA ("board available" / "machine ready").
- **Belt speed:** typically 14 m/min (≈ 233 mm/s).
- **Transport height:** 900 mm on the process machines, 950 mm on the handling line used here; adjustable around 920 ± 50 mm on many machines.
- **Dual lane:** lane 1 at z = +170 mm and lane 2 at −170 mm from the line axis. The front rail is fixed; the rear rail moves for the width.
- **AOI field of view:** about 58.6 mm, so a 250 × 200 mm board needs 5 × 4 = 20 FOVs.
- **A "false call"** is a good part that the AOI flagged. An operator at the review table confirms OK or marks NG.
