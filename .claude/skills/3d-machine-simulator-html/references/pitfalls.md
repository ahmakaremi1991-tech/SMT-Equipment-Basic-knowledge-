# Pitfalls met before — and the fix

| Symptom | Cause | Fix |
|---|---|---|
| Screenshot shows the wrong view | the camera fly-to tween is still running (headless renders at ~1 fps) | set the tween to its end (`endTween()`) before the screenshot, or wait; don't null the tween mid-flight (it freezes there) |
| A moving part stopped moving after the speed pass | it was merged by `freezeStatic` | add it to the moving set; better, regenerate the set with `probe_dyn.js`; check with a visual diff at several sim times |
| A button changes the colour or transparency of the wrong parts | `shareMaterials` merged an animated or toggled material with a look-alike | pass such materials in the keep set (lamps, LED rings, cover / foil materials) |
| A person walks out of a room and back in between two places in the same room | the route always went via the aisle entry | turn at the last shared approach point when entries match |
| Instanced parts appear at the origin in a height-map / override view | a custom ShaderMaterial ignores `instanceMatrix` | `#ifdef USE_INSTANCING p = instanceMatrix * p; #endif` in the vertex shader |
| Draw calls don't drop although nothing is visible | `InstancedMesh` with `count = 0` still draws | `visible = count > 0` |
| Racks look empty | the first objects fill the bottom shelf, which the line blocks from view | fill shelves at waist height first |
| The inset camera shows simplified parts | the level of detail chose the light version by main-camera distance | force full detail for the object being inspected |
| The inset camera shows no fringe projection | that mechanism was hidden by the LOD | show the detail group during the inset render only |
| Auto quality never reacts | fps measured with the clamped frame dt (≤ 0.05 s) | measure with real `performance.now()` deltas |
| github.io link gives 404 | wrong letter case in the URL | use the repository's exact name |
| The same panel can be judged several times | the panel stays in the AOI after the decision | block marking when `cur.judged` |
| The carried object floats beside the gripper | joint angles were applied only in the render loop, not during fast-forward | apply the pose before measuring (`applyPose()`) |
| Loader / unloader motion wrong | assumed mechanics | follow the owner's video: loader bottom → top with the puller under the panel; unloader belts feed the panel in, then the pusher pushes it home and stops at the entrance |
| The line deadlocks waiting for empty magazines | reuse of empties needs enough loader empties | add a spare stock (logged), or set capacity = full magazine |
| `const` used before init across concatenated files | top-level code runs before a later file's `const` | put files with top-level code that runs first earlier, or start with `async boot()` that awaits a frame |
| Rebuilding the page leaks memory | merged geometries are not disposed | keep a list (`FROZEN`) and dispose it on rebuild |
| Text overlaps in small panel headers | long live labels | `white-space:nowrap`, ellipsis, shortened labels |
| Phone portrait shows only the middle of the line | camera distance tuned for landscape | scale the overview distance by `1.75 / aspect` |
