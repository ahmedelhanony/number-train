# ART report

Status: done. Everything in `src/art/index.ts` is a real drawing; signatures, sizes and origins are unchanged.

## 1. The brief, line by line
| Line | State |
|---|---|
| 1 Fennok: 160 x 200, 12 poses, joints, real mouth, lids, idle motion | done, 40 to 75 items; every pose, mouth, lid and moment stays in the box; read at 90 px high |
| 2 Riders: 10 looks, sit / stand, with / without bag, 24 x 32 | done, at most 14 items |
| 3 Flowers 6, critters 5 with motion, things 40 | done, things at most 10 items, looked at in 30 px |
| 4 Wagon and engine, nile and sun, empty seats visible, `seat(i)` unchanged | done, tested for 2 to 12 seats with every rider |
| 5 Backdrops: 9 garden + 28 places, three layers, any size, no text | done, 37 to 85 items, every fill has contrast 4.5 or more with ink text |
| 6 Avatars 12, decor 12 | done |
| Icon: `ICON_APP`, 512 x 512 from the top left corner | done; a round Android mask would cut the ear tips, so a maskable icon should draw it at 80% on nile blue |
| Tests | done, 81 |
| Preview `preview/art.html?set=fennok, riders, things, critters, train, backdrops, avatars, decor` | done; also `fennok-close`, `backdrops-tablet`, `backdrops-small` |
| Every sheet as SVG and through the canvas painter | done, compared pixel by pixel |

Files: `draw.ts` (ink line, smooth shapes, `mirror`), `fennok/`, `riders.ts`, `train.ts`, `flowers.ts`, `critters.ts`, `things/`, `backdrops/` (kit, garden, north, south), `avatars.ts`, `decor.ts`, `icon.ts`.

## 2. Tests
`npx vitest run tests/art`
```
 Test Files  1 passed (1)
      Tests  81 passed (81)
   Start at  09:54:16
   Duration  6.32s (tests 98%, transform 1%)
```
Type check: `npx tsc --noEmit | grep -E "src/art|preview/art|tests/art"` prints nothing.
SVG against canvas (`tools/browser.sh node preview/art.shots.mjs`): mean difference 0.03 to 0.22 of 255 in the ten sheets, no console errors.
Speed on this machine: a backdrop is built in 0.24 ms, built and painted at 720 x 1280 in 0.7 ms; Fennok is built in 0.05 ms.

## 3. Pictures looked at (`evidence/art/`)
- `fennok.png`: 12 poses, the same at 90 px, mouth in 6 steps, lids in 5. Fixed: ears left the box by up to 19 px, the thinking arm was a lump, the listening hand covered an eye, brows hid under the cap, the chalk was hidden, sleep looked like a blanket, looking direction now shows in the highlights.
- `riders.png`, `train.png`: fixed beard-like mouths under hijab and glasses, bags hidden behind the body, a square bumper.
- `things.png`, `critters.png`: redrawn: egg box, date (was an acorn), sandwich (was a burger), bread (was a cookie), duck bill, yellow and red flowers.
- `avatars.png`: redrawn turtle (the shell was a hat), camel (looked angry), lion. `decor.png`: decor and the icon in four sizes.
- `backdrops.png` (all 37), `backdrops-tablet.png`, `backdrops-small.png`: fixed a waterwheel that looked like a Ferris wheel, square trees, spiky reeds, floating fields, smiling statues, islands that stood upright.

## 4. Decisions
1. Fennok and the critters look to the right, the engine to the left (wagons follow on its right). The contract has no side, so `index.ts` also exports `mirror(items, width)`: `mirror(fennok(s).items, 160)`, `mirror(engine(t), 90)`, `mirror(critter(k))`.
2. Fennok wears a blue waistcoat: his arms stay readable in front of it at 90 px.
3. Riders: 0 man in a galabeya and white turban, 1 woman with a pink hijab, 2 school girl, 3 man with glasses, 4 grandmother, 5 young man with curly hair, 6 school boy, 7 tall boy with a red cap, 8 woman with curly hair, 9 small girl.
4. Flowers: 0 pink, 1 yellow, 2 red, 3 purple, 4 blue, 5 white; each has its own shape too.
5. Bread is a fino roll, the cup is a tea cup, the pen is a pen and not a pencil: a flat baladi loaf read as a cookie at 30 px.
6. Backdrops use pale colours and softer lines than the figures. Horizon at 56% of the height, middle ground at 63%, front ground at 78%. Nothing a child counts in the garden (birds, ducks, rabbits, apples) is in the garden scenes; there are only pale flowers, mostly at the edges and in the beds.
7. Pieces at the edge of a backdrop are cut by the page, so the view must clip (an outer `<svg>` and a canvas do). An unknown id gives the gate or Alexandria.
8. Asleep, `blink` changes nothing: the eyes are closed already.

What each place shows: Alexandria Qaitbay fort and corniche; Sidi Gaber tram and tall blocks; Kafr El Dawwar textile mill and cotton; Damanhour fields and waterwheel; Itay El Baroud pigeon towers; Kafr El Zayat iron bridge; Tanta mosque square; Birket El Sab village pond; Quesna orchards and factory halls; Banha Nile bridge and beehives; Qalyub the Delta barrage; Cairo tower and Citadel; Giza pyramids and Sphinx; El Ayat palms and the Lisht pyramid; El Wasta the Meidum pyramid; Beni Suef fields and chamomile; Maghagha village and school; Beni Mazar the domes of Bahnasa; Samalut the cliff with its monastery; Minya cliff tombs; Mallawi the stone baboons of Ashmunein; Dairut the regulators; Asyut the barrage and pomegranates; Tahta pigeon lofts; Sohag the Akhmim statue and weaving; Qena Dendera and its jars; Luxor temple, obelisk and balloons; Aswan boats, islands and a Nubian house.

## 5. Contract requests
None. If FILM wants poses to glide, `src/art/fennok/poses.ts` is plain numbers and a mix of two poses is short.

## 6. Weak or untested
- The facts about the places are general knowledge, not checked against a source. Least sure: Itay El Baroud, Birket El Sab, Quesna, Maghagha.
- No child has seen the drawings; "recognised at 30 px" is my own judgement. Least sure: date, stone.
- `cheer` and `wave` differ only by fist and open hand at 90 px.
- Looked at in Chromium and in the Node canvas only, not in Safari.
- The middle of each backdrop is calm, but a landmark can hide behind a tall card on a question screen.
