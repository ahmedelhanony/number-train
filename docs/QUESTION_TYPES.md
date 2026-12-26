# The 52 question types: one contract for the builder, the widgets, the worlds and the games

Every type is one `Question` (src/types.ts). `prompt` and `answer` are ASCII. Numbers in `show.tokens` are ASCII digits, operators `+ - * /`, `?` is the empty place, `,` separates a sequence.

`ask` is what Fennok says. It is one whole recorded sentence, or two clips one after another: the instruction, then a number or a sum on its own ("اسمع الرقم ودوس عليه." + "سبعة"). Never build a sentence out of words.

| type | widget | what is shown | prompt example | answer |
|---|---|---|---|---|
| count-touch | tap-all (`hits` "0".."n-1") then choices | `show.shape` scatter or bed with `touch` | `count:7` | `7` |
| hear-pick | choices (numbers) | nothing but the choices; the number is heard | `hear:7` | `7` |
| match-quantity | choices | a quantity with number choices, or a number with picture choices (`label.t='shape'`, `value` = the quantity) | `match:7` | `7` |
| complete-bed | place | bed with `ghost`; the child adds until full or until the number that was asked | `fill:7:10` | `3` (how many were added) |
| hidden-number | choices | path or hundred board with one hidden number | `hidden:6` | `6` |
| before-after | choices | the number alone on a path of three tiles | `after:6`, `before:9` | `7`, `8` |
| more-less | choices, values `left`, `right`, `same` | the two groups are the labels; `same` is a text button | `more:7:5`, `less:7:5` | `left` |
| order-three | order | number tiles | `order:7,3,5` | indexes smallest first `1,2,0` |
| put-in-basket | place | empty basket or bed; the target number is shown and heard | `put:14` | `14` |
| quick-look | choices | shape for `flashMs` 1500, then covered | `look:6` | `6` |
| story-picture | choices with picture labels | the story is heard | `story:5-2` | `value` of the right picture (`5-2`) |
| trace-digit | trace | dotted digit | `trace:7` | `7` |
| sort | sort | bins and items | `sort:colour` | bin of each item `0,1,1,0` |
| pattern | choices | beads with one `null` | `pattern:0,1,0,1` | the missing bead as `value` |
| hidden-part | choices | house with `cover`, or a group behind a hand | `part:7:4` | `3` |
| pick-sign | choices `+` `-` | tokens `5 ? 2 = 3` and the moving group | `sign:5?2=3` | `-` |
| choose-number | choices, 2 or 4 | tokens; picture up to level 3 | `8+5` | `13` |
| match-picture | choices with picture labels | tokens | `8+5` | the sum a picture shows, `8+5` |
| type-answer | type | tokens; level 5 also `next-step` tokens in the first line | `8+5` | `13` |
| missing-number | type, or choices up to level 4 | tokens with `?` inside | `8+?=13` | `5` |
| missing-sign | choices of signs | tokens `12 ? 4 = 8` | `12?4=8` | `-` |
| true-false | choices `true` `false` (text labels) | tokens with a result | `8+5=14` | `false` |
| match-pairs | pairs, 3 or 4 rows | sums left, results right | `pairs:8+5,7+2,9+4` | `0-2,1-0,2-1` |
| drag-number | choices, drawn as tiles to drag into the `?` (a touch also works) | tokens | `8+5` | `13` |
| order | order | 4 number or sum tiles | `order:…` | indexes smallest first |
| compare | choices `<` `>` `=` | tokens `7 * 6 ? 40` | `7*6?40` | `>` |
| number-line | line | line shape; the child puts the train on the number | `line:47` | `47` |
| flash | choices or type | wagon for `flashMs` 1500 | `look:8` | `8` |
| hear-and-type | type | nothing until the answer; the sum is only heard | `8+5` | `13` |
| fastest-way | choices, layout stack, sum labels; `value` is a way name such as `make-ten` | tokens | `9+6` | `make-ten` |
| fix-mistake | choices, layout stack, one line per step, or tap-part on a column or long division with `touch` | Fennok's wrong work | `8+5` | index of the wrong line `1`, or the cell id |
| next-step | type, or choices up to level 4 | tokens `8 + 5 = 10 + ?` | `8+5` | `3` |
| order-steps | order | step tiles in words or sums | `steps:8+5` | indexes in the right order |
| fact-family | sort, bins "from the family" and "not" | house with the three numbers | `family:13,8,5` | `0,0,1,0` |
| balance | type, or choices up to level 4 | scale, one side has `?`, tilt follows the numbers | `4+3=5+?` | `2` |
| color-array | cells | empty grid | `4*6` | `4x6` |
| estimate | choices, 3 | tokens | `4987+3012` | `8000` |
| number-pattern | type, or choices up to level 4 | tokens `4 , 8 , 12 , ?` | `4,8,12,?` | `16` |
| make-question | pick, count 2 | number tiles; exactly one pair is right | `make:15:+` | indexes `1,3` |
| word-problem | type, or choices up to level 4 | `show.text` is the story with its numbers; the recorded story says no numbers; picture or bar up to level 3 | `8+5` | `13` |
| written | grid | column or long division, empty cells in the order they are filled | `368+257` | the result `625`, `30r4` |
| build-number | bank | the number to build is shown or heard | `build:345` | `345` |
| hear-big | type | nothing; the number is heard, taken from `lesson.gen.args.heard` | `hear:2005000` | `2005000` |
| read-big | choices with sound labels, 3 | the number | `read:607` | `607` |
| round | choices or type | line with the two stations, the number between them | `round:46:10` | `50` |
| between | choices | tokens; labels are sums such as `40 < ? < 50` | `6*7` | `40-50` |
| missing-digit | type, 1 digit | column with one empty result or addend cell | `digit:368+2_7=625` | `5` |
| fill-box | fill, slots `r-c` and `total` | box | `14*6` | `60,24,84` |
| helper-table | fill, slots `1`,`2`,`5`,`10` | helper | `table:23` | `23,46,115,230` |
| build-bar | bar | story text; pieces are numbers and one `?` | `bar:9-4` | piece index for each slot |
| which-first | tap-part, hits `op-<token index>` | equation shape with `touch` | `3+4*2` | `op-3` |
| use-remainder | choices `add-one`, `drop`, `is-remainder` | story text and the division with its remainder | `50/6` | `add-one` |

Garden lessons use the first 16 types, and may also use `choose-number`, `missing-number`, `number-line`, `match-pairs` and `drag-number` with pictures and choices. A garden question never opens the number pad.

## Levels

Trains: 1 worked example without its last step (2 choices, picture), 2 two choices with the picture, 3 four choices with the picture, 4 four choices and no picture, 5 typing with the first step written, 6 typing alone, 7 typing in the race or from sound only.
Written sums (`written`): 1 the child moves the picture and the digits write themselves, 2 he moves the picture and writes, 3 no picture and the current step glows with its name, 4 only the name of the step, 5 empty grid with a "remind me" button, 6 empty grid, 7 empty grid and then the check with the opposite operation.
Garden: 1 with Fennok, 2 two choices, 3 three choices, 4 four choices, 5 alone (plant the number, or touch it on the path).

`choices` always has the right answer once, no repeats, no negative numbers, and every wrong one carries the name of a real mistake.
