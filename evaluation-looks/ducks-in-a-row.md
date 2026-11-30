# Ducks in a Row — Looks 6/10

**Art direction:** a top-down, muted dusk-teal pond, with cattail reeds, lily pads with pink and white lotus, and a drifting dragonfly. A round mustard mother duck wears a pink flower and pulls a string of yellow ducklings linked by a pale wake ribbon.
**Generic test:** pass, narrowly. The flower-wearing mother, the wake-linked chain and the duckling badges at the screen edges are specific to this game. The flat vector "cosy pond" style is common, though, and most of each frame is plain teal.
**Caps hit:** none. The Score label is close to the low-contrast cap (about 2.9:1 over the lighter bank area), but it is a secondary, dimmed label. All primary information reads clearly.

## Screens seen (phone 393×852 at 3×, touch, two 90 s rounds plus short bursts)
- **Title (01):** live pond behind a big rounded cream title, a two-line tagline and one cream "Hold to play" pill. A demo mother and ducklings swim beneath it.
- **Play (burst frames, 0–4 ducklings):** a mostly empty teal field with small actors, and "Hold to steer" in a dark pill at the bottom. Off-screen ducklings show as round badges at the edges with pointer arrows, and free ducklings pulse a gold ring.
- **Busy (02, 10 ducklings):** the mother is shown front-on and winking, with a 10-duckling arch behind her. Time turns yellow in the last seconds.
- **Break (03):** the line looped over itself. A small "oh!" appears over the mother, and broken-off and still-joined ducklings look identical.
- **End (04):** dimmed live pond, a row of 10 duck icons, a big yellow "10", "New best line!", a minimap of the route, a legend (joined / across line / broke), a one-line tip, the score and "Hold to play".

## Problems
1. **The line and its breaks are hard to read in busy play (02, 03).** Joined, free and just-broken ducklings use the same sprite and the same yellow. The chain shows only as a faint translucent wake. At the break (03) you can't see where the line was cut or which ducklings left. The only signal is "oh!" (about 30 CSS px), partly drawn over the mother's body. In greyscale (05), ducklings, wake and water fall to close mid-greys, and the wake almost disappears.
2. **A large, single-hue field with small actors (burst frames, 02).** About 85–90% of every play frame is the same teal gradient with sparse decoration. Ducklings are about 22 CSS px and the mother about 30 CSS px on a 393 px screen. Early in a round (0–2 ducklings) the screen looks empty.
3. **The end-screen route map is a scribble (04).** After a normal round, a minimap of about 115×155 CSS px is a tangle of overlapping yellow and blue loops. The markers sit on top of each other, so the "joined / across line / broke" legend points at nothing a child can find.
4. **Small polish issues.** The Score label and number reach only about 2.9–3.2:1 when the camera nears the light-green bank (03 HUD crop), and world flowers drift under the HUD. On the title, a lily pad sits behind "in a" (01). The title uses the standard centred-title-plus-pill layout. Home and menu buttons are exactly 44 CSS px, the minimum.

## Strengths
1. **Identity and character (01, 02, 03 crop).** The mother duck has a flower, a highlighted eye and a wink, and turns front-on in turns. With the reeds, lotus pads and dragonfly, the palette and props are cohesive and drawn with care, not emoji or stock icons. Vector art stays crisp at 3×.
2. **Eye guidance for pickups (burst frames, 02).** Edge badges with arrows point to off-screen ducklings, and free ducklings pulse expanding gold rings. Yellow on teal makes the growing line the brightest thing on screen. Time turns yellow near the end.
3. **Life and motion (burst frames, 02, 03, end).** Ducklings change pose as they turn, wakes trail and ripples spread, and the dragonfly flits. Sparkles drift and the camera drifts toward the bank. The pond keeps animating under the title and the dimmed end screen. The end screen's row of 10 duck icons and big "10" read without any reading.

## Case for 2 lower (4), and the rebuttal
**Case:** it is a cosy flat-vector pond like many casual games, mostly empty teal with small sprites. The one thing that matters, the line crossing itself, is visually almost silent. HUD text falls below 3:1 near the bank, so the contrast cap could apply.
**Rebuttal:** the identity elements are specific and were seen on phone (01, 02), and objects clearly have life (burst frames). Eye guidance for finding ducklings works (badges, rings). The weak contrast affects only the deliberately dimmed Score; the duckling count, timer, title and buttons read at 4.5–7.4:1. That supports 6, not 4.

## Why not 7
The game's core danger, the line breaking, has no strong visual language, and the play field is mostly empty single-hue water. A second real strength that guides the eye *during busy play* is missing: the badges guide you to pickups, not to the line state.

## Fix first
Give the line a visual state: a bold, coloured ribbon that brightens as the line grows. When the line crosses itself, show a big splash or snap at the crossing point, and give ducklings that leave a different pose or desaturated colour as they scatter. A screenshot of the break moment would show where the line was cut and which ducklings left, even in greyscale.

## Uncertain points
Emulated phone in headless Chromium, not a real device. Audio not considered. Only 393×852 tested, no tablet or landscape. Reduced-motion mode not checked. The busy state is limited to 10 ducklings in a 90 s round. Screenshot bursts were about 1 s apart, so fine animation timing was judged loosely.

## Key screenshots
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\ducks-in-a-row\01_title.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\ducks-in-a-row\02_busy_10_ducklings.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\ducks-in-a-row\03_break_oh.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\ducks-in-a-row\04_end_screen.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\ducks-in-a-row\05_break_greyscale.png
