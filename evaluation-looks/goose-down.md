# Goose Down — Looks 7/10

**Art direction:** a hand-stitched felt attic bedroom at night: deep indigo quilted wallpaper with dashed seams, a round porthole window with a crescent moon, a cross-stitch moon hoop, a glowing lantern, and a plush cream goose with a sewn-on wing, all in soft pastel patterned pillows (stripes, gingham, florals) hung on a clothesline.
**Generic test:** pass. The stitched-textile look is applied to everything (window frame, buttons, counter badge, the goose's wing, pillow edges), and a screenshot would stand out in a line-up of ten.
**Caps hit:** none. Overlap was seen but stays legible and lasts under a second (see Problems). Sharp at 3× in zoomed crops. The HUD home and menu buttons measure about 44 CSS px, which is borderline but passes. Pillows and Play buttons are well above 44.

## Screens seen (phone 393×852, touch, DPR 3)
- **Title:** "Goose Down" in a rounded display font over the attic scene, a stitched cream "Play" pill, and the sleeping goose already holding a striped pillow and a badge showing "1 ○○○".
- **Play:** score and "Tucked in" at top left, a moon timer at top centre, two pillows sliding along the clothesline, the goose at the bottom, and the persistent hint "Tap a pillow, then the goose" on the rug.
- **Busy (≈28-pillow pile during a yawn, about 39 s in):** a tower of patterned pillows reaching mid-screen, the counter badge turning crimson with cloud glyphs, a pink target ellipse pulsing on the goose's back, yawn arcs at the beak, ghost ripple rings over the badge, and the clothesline pillows dimmed. Next comes the topple: pillows tumble in rotation across the goose and the floor with a puff of feathers.
- **End:** big yellow "104", "New best!", "No falls! Try one more pillow.", "Best tuck: 28", a stitched "Play again" pill, a mini pastel pillow-stack icon above, and a dimmed scene behind with the goose asleep (zZ) and the basket full of pillows.

## Problems
1. **Effects and text pile up at the busiest moment.** In `02_busy_tall_pile_red_badge.jpg`, two faint ripple rings sit over the badge's ○○○ dots and a pink target ellipse overlaps the bottom pillow and the goose's wing seam. In `03_topple_over_hint_text.jpg`, falling pillows cross the hint "Tap a pillow, then the goose" (also in a t≈14 s topple frame). The text stays readable and the moment is brief, but this layering is what keeps the climax from looking clean.
2. **Ordinary play leaves the middle and top of the screen empty.** In the play screens (e.g. at t≈2 s and t≈43 s), everything you tap is either the clothesline at about y=95 or the goose at about y=620+. The roughly 300 px between them is static wallpaper until the pile grows. Early on, the action is small and squeezed into the bottom quarter.
3. **The badge glyphs are abstract.** The three hollow rings and the cloud or bird icons on the badge (`02_busy…`) are crisp, but they don't read as "breaths left" or "yawn coming" the way the crimson colour does. Their visual meaning relies on colour alone.
4. **Minor:** on the end screen (`04_end_screen.png`), the mini pillow-stack icon sits right on top of the dimmed clothesline pillows, so the two blur together. The dimmed clothesline pillows during a yawn read as "greyed out" without saying why.

## Strengths
1. **Identity.** The stitched-felt textile world is consistent on every screen. The window, hoop, buttons, badge and goose all share dashed seams and paper-grain texture, and the pillows have distinct fabrics (`01_title.png`, `04_end_screen.png`). Edges are crisp at 3× (zoomed crop of the goose and pillows).
2. **It guides the eye when busy.** Against the dark indigo, the saturated pastel pile is the brightest thing on screen. During the yawn, the badge flips to crimson and a pink target appears on the goose, so the eye jumps straight to the danger (`02_busy…`). In greyscale, the pile, badge numbers and goose still separate clearly from the dark background, though the red→danger change becomes only a slight tone shift.
3. **Life and motion (from screenshot bursts).** Pillows slide along the line and swing in. Placed pillows land squarely on the stack. The goose's beak opens with "(" yawn arcs, and the pile topples with rotating pillows and a feather burst (`03_topple…`). Small zZ marks and a warm lantern glow keep the scene alive even when idle.
4. **The end screen has a clear hierarchy.** The number, then "New best!", then a short encouraging line, then the button, all large and in high contrast (`04_end_screen.png`).

## Case for 2 lower (5), and the rebuttal
*Case:* overlapping elements are a hard cap. Pillows cross the hint text, and rings sit over the badge, so the cap should hold Looks at 4–5. A "cosy night bedroom" is also a common theme.
*Rebuttal:* in every frame I checked, the hint text stays legible and the badge number "28" is never covered. The overlap comes from game objects in motion for under one second, not from UI permanently covering play. The theme may be common, but this execution is not: stitched seams, a cross-stitch moon and a quilted goose are specific choices most quick web games don't make. The rebuttal holds for 7, but problems 1–2 stop it going higher.

## Why not 8
An 8 needs the busiest moment to look clean as well as be eye-catching. Here the climax stacks ghost rings, a target ellipse, yawn arcs and the hint label on top of each other. Ordinary play also wastes the middle of the screen. I can't yet say a child would pick this look again over a Sago Mini scene.

## Fix first
Clean up the yawn moment. Remove the ghost ripple rings over the badge, and fade out the "Tap a pillow, then the goose" hint after the first successful tuck. Let the crimson badge and goose target carry the warning alone, and make the badge glyphs change shape as well as colour (e.g. closed eye → open beak). **Proof it worked:** in a screenshot of a 25+ pillow pile mid-yawn, nothing overlaps the badge or the stack, there's no text on the rug, and the warning still reads in a greyscale copy.

## Uncertain points
- Emulated phone (Playwright Chromium, 393×852, DPR 3), not a real device. Motion was judged from 150–250 ms screenshot bursts, not live video.
- Audio was not considered. Reduced-motion behaviour, landscape, tablets and desktop were not tested.
- Greyscale was checked on one busy frame only.

## Key screenshots
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\goose-down\01_title.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\goose-down\02_busy_tall_pile_red_badge.jpg
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\goose-down\03_topple_over_hint_text.jpg
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\goose-down\04_end_screen.png
