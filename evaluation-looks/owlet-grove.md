# Owlet Grove — Looks 4/10

**Art direction:** a Flappy-style corridor of vine-wrapped hanging trunks and mossy stumps set in a soft, layered vector forest. The sky drifts from blue day with sun rays to a pink-lavender "firefly dusk". A blushing brown owlet (Pip) follows arcs of floating leaves through thin gold hoops.
**Generic test:** pass, narrowly. The obstacle layout is a familiar Flappy Bird corridor. The character, the illustrated forest and the dusk shift in the middle of a round would still stand out in a line-up of ten quick web games.
**Caps hit:** UI covering play → max 4. The owl flies under the HUD pills, and the "Too high" label collides with the timer pill.

## Screens seen (phone 393×852, touch, DPR 3, reached by tapping only)
- **Title:** "Owlet Grove" in a cream rounded wordmark over a day sky. It shows the owlet, a hoop between a hanging trunk and a stump, and a legend of what each pickup is worth (leaf 1, berries 2, firefly 5). Below it are "Tap to fly", layered trees, grass with flowers, ferns, and 44×44 home and menu buttons.
- **Play:** a 60-second timer ring, a leaf score pill and a ×combo pill. Leaf trails curve into each hoop. Trunks and stumps scroll past, and floating labels ("+5", "Too low") appear beside the owl.
- **Busy:** "Firefly dusk!" turns the palette to lavender and peach. An "Updraft!" column of dandelion seeds with chevrons rises among glowing fireflies, berries, leaves and two hoops, with a ×3 combo showing.
- **End:** "Time's up!" on a cream card over the dimmed scene. It shows the score in orange, 1 of 3 stars and "Next star: 250 or 11 Perfects", then pickup counts, "Hoops 4 of 23 · Perfect 2", a green tip box ("Too low / Flap sooner.") and "New best!". Below the card, plain white "Tap to fly" text acts as the replay prompt. The owl sits on the grass.

## Problems
1. **UI covers play, which triggers the cap.** When Pip goes too high, it flies up under the semi-opaque ×1 combo pill and leaf counter, so half the character is hidden (`03_owl_under_hud_too_high.png`, `03_run_025`). The "Too high" label then sits under the timer pill, and its top is clipped so it reads "Too nigh". This happened repeatedly in play, in at least five frames. It hides the character at the moment the game explains a mistake.
2. **A bump barely shows.** When Pip hits a branch or stump, it overlaps the trunk with a few tiny stars. The owl seems to pass through the obstacle rather than hit it (`02_play_09`: Pip sitting inside a stump top; crop of `03_run_020`).
3. **Hoops are the weakest-reading objects.** They are thin gold ovals with a pale translucent fill. At dusk the fill turns grey. In greyscale they become faint grey outlines on a grey sky, less visible than the leaves around them (`05_busy_greyscale.png`). The owl also loses contrast against the clouds in greyscale.
4. **Floating feedback text can drown.** "Too low" fades out over the dense green trees with low contrast (play burst, frame 11), and "Firefly dusk!" ghosts over a trunk (`03_run_015`).
5. **The title screen overlaps itself.** A foreground stump runs through "Tap to fly" and the firefly legend icon, and the wordmark crosses a hanging trunk (`01_title.png`).
6. **The end screen is generic.** It is a cream rounded card with a centred stack of text and a plain text prompt with no button shape. It has none of the forest's personality (`04_end_card.png`).

## Strengths
1. **A real character with life.** Pip has wing-flap poses, blushing cheeks and big eyes. It is crisp at 3× with no blur (zoomed crop of `03_run_020`), and it is the clear focal point in normal play.
2. **A coherent, crafted world.** It has parallax layers of rounded trees and pines, vine-wrapped trunks capped with leafy bushes, mossy stump rings, scattered flowers, foreground ferns and sun rays. All of it stays sharp at 3× (`01_title.png`, `02_busy_updraft_dusk.png`).
3. **An identity choice seen on the phone.** The palette moves from day to dusk partway through the round, with the "Firefly dusk!" banner, pink clouds and lavender sky. The look changes within one round (`02_busy_updraft_dusk.png`).
4. **Eye guidance in busy play.** The arcs of leaves curve into each hoop, so the path reads at a glance. Glowing fireflies and the bright updraft column with chevrons draw the eye to the opportunities. The busiest frame stays readable apart from the hoops (`02_busy_updraft_dusk.png`).

## Case for 2 lower (2/10), and the rebuttal
**Case:** the HUD hides the hero and clips feedback text, a bump is barely visible, the hoops wash out, and the core layout is a Flappy Bird clone, so it is broken presentation on a derivative template.
**Rebuttal:** 2 means broken. Every screen rendered sharply, play stayed readable in ordinary and busy frames, and the occlusion appears only in the top band during "too high" moments. The world and character are clearly above generic web-game art. The cap holds it at 4, not lower.

## Why not one higher (5)
The cap applies. During its most common mistake, the owl disappears under the HUD and the label explaining the mistake is clipped. Without that defect, the strengths above would support 6–7, held back by the weak hoops, the faint bump feedback and the plain end card.

## Fix first
Reserve the HUD band. Put the pills on an opaque canopy strip that acts as the flight ceiling, or lower the ceiling below the pills. Spawn feedback labels below the HUD. If the fix works, a "Too high" screenshot shows the whole owl bumping a leafy canopy below the pills, with the label fully legible and nothing overlapping it. A good second fix: give hoops an opaque, thicker rim with a glow so they still stand out at dusk and in greyscale.

## Uncertain points
- Emulated phone in headless Chromium, not a real device. Only 393×852 was tested; other viewports and orientations are untested.
- Audio was not considered.
- Reduced-motion behaviour was not tested. Greyscale was checked on one busy frame only.
- Motion was judged from screenshot bursts about 300 ms apart, not continuous video. Bump animation and pickup bursts may hold more frames than I captured.
- My tapping was rhythmic rather than skilled, so later or higher-combo states (for example ×5 or more) were not seen.

## Key screenshots
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\owlet-grove\01_title.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\owlet-grove\02_busy_updraft_dusk.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\owlet-grove\03_owl_under_hud_too_high.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\owlet-grove\04_end_card.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\owlet-grove\05_busy_greyscale.png
