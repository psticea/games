# Beacon Bridge — Looks 4/10

**Art direction:** A flat-vector storybook dusk scene. A reindeer stands on a mauve stone viaduct with arches. You drop warm honey-wood planks into gaps in the masonry. The sky goes from blue-and-coral sunset to starry night as the timer runs down, and two lanterns and some fireflies light up the dark.
**Generic test:** pass. Using nightfall as the timer, plus the reindeer and lanterns, would stand out among ten quick web games. **Caps hit:** max 4, for two reasons: the gaps are low contrast at night, and the canvas is soft at 3×.

## Screens seen (phone 393×852, 3×, touch)
- **Title:** a dark rounded card ("Beacon Bridge · Fill the gaps before dark · Tap to play") over the sunset bridge with the reindeer on the left pillar (`01_title`).
- **Play:** a wooden tromino with arrow hints and dashed drop guides, a "Next" panel, a star pill, three progress dots and a sun-to-dark timer bar. A permanent "Tap ↻ · Swipe ←→ · Swipe ↓" strip sits at the bottom (`02_play_dusk_hint`).
- **Busy:** at night the stars are out, the lanterns glow and fireflies drift. After a wrong drop, dashed gold outlines show the correct cells. When a span is complete, the reindeer walks across and the bridge scrolls to the next span (`03_busy_night_gaps`, burst 28_c00–05).
- **End:** a "Sunset · The reindeer will wait · Tap to try again" card on the night scene (`04_end_sunset`). I didn't reach the win screen in a short session, because the dusk timer runs out quickly.

## Problems
1. **The gaps you have to fill nearly vanish at night.** Empty cells are drawn as a slightly darker purple against a dark purple sky. On span 2 (`03_busy_night_gaps`, columns 3–5) you can only read the hole from the missing stones, not from a shape of its own. In greyscale (desaturated `03`) the hole and the sky merge. The play target has low contrast → cap 4.
2. **The whole canvas is soft at 3×.** Zoomed crops show fuzzy deer outlines, fuzzy HUD numerals and blurred dashed-hint edges (crops of `01_title` deer, `02` star pill, `02` hint cells). The likely cause: the canvas backing store is 786×1704, which gets upscaled to 1179×2556 device px. Blur at 3× → cap 4.
3. **Pieces cover the character.** When a piece hovers over or lands on the left end, it's drawn over the reindeer's antlers and face (screenshot 10_rot1: the piece sits over the antlers; 31_menu: a wooden L and an I-bar stack over the deer's head). The end card's bottom edge also touches the antler tips (`04_end_sunset`).
4. **The ☰ and ⌂ buttons are about 33 CSS px across**, below the 44 px minimum (measured from `01_title`).
5. **Little celebration.** Finishing a span gives no burst or sparkle. The deer walks off, one dot fills, and the star counter stayed at 0 (burst 28_c00–05).
6. **Wood and stone separate by hue only.** In greyscale the planks become mid-grey blocks about the same tone as the stones (desaturated `03`).
7. The title and end cards are plain dark rounded cards with centred text, which is the generic part of the look. There's also a dark strip down the left edge, where the bridge starts about 14 px in (`01_title`, bottom-left).

## Strengths
- **Identity:** the timer is the sky. The bar and the whole scene change together from sunset to starry night, lanterns switch on and fireflies come out (02 → 03 → 04; idle sequence 17_idle00–99 darkens steadily). That's a theme you can see, not a gradient behind cards.
- **Guiding the eye:** dashed drop-column guides under the piece, gold dashed outlines on the correct cells after a miss (`02_play_dusk_hint`), and warm wood against cool stone in colour.
- **Life:** a well-drawn flat reindeer that walks the bridge between spans (15_fill1, 28_c01), drifting fireflies, and lanterns blooming with light. The font is rounded and friendly, not the browser default.

## Case for 2 lower (2/10), and the rebuttal
The case: the core target (the hole) is unreadable at night, the whole image is soft, and pieces bury the mascot. That's a look that fights play. The rebuttal: it isn't broken. During the sunset half, holes, pieces and the HUD read fine. The art has a real identity, and the hint outlines fix readability whenever they show. So 2 ("broken") doesn't fit, and 3 would ignore two real strengths. The caps hold it at 4, not below.

## Why not one higher
Without the caps this would be a 6, with real identity and good guides. But at night the gaps are hard to see, and the softness shows on the main art at 3×. Either one keeps it at the cap of 4.

## Fix first
Give empty gap cells their own lit look: a pale dashed or glowing outline, or a lighter inset, that gets *stronger* as night falls. Also render the canvas at the full devicePixelRatio. If it worked, a night screenshot like `03` would show the hole as a clear outlined shape at a glance and in greyscale, and a 3× crop of the deer would have crisp edges.

## Uncertain points
Emulated phone (Chromium/Playwright), not a real device. Audio not considered. Only 393×852 portrait was tested. I didn't see the win/complete-bridge screen or the ☰ menu (my tap there didn't open it). Reduced-motion handling wasn't tested, since the emulator reported no reduced-motion preference. Command latency made the timer run out faster than it would for a child, so night scenes are over-represented.

## Key screenshots
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\beacon-bridge\01_title.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\beacon-bridge\02_play_dusk_hint.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\beacon-bridge\03_busy_night_gaps.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\beacon-bridge\04_end_sunset.png
