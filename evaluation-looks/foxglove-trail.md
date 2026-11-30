# Foxglove Trail — Looks 6/10

**Art direction:** a cream parchment map with brown ink trails and tiny line-drawn landmarks fills the top of the screen above a top-down, nearly black night forest of teal birches and pines, where a flat-vector orange fox carries a warm pool of light down dirt paths. · **Generic test:** pass (the map-above-dark-forest split and lantern-lit fox would stand out in a line-up of ten) · **Caps hit:** none applied. A toast covering the path ahead was judged borderline; see the case for 2 lower.

## Screens seen (phone 393×852, 3×, touch)
- **Title:** the fox in a soft glow on a dark teal ground, with the cream rounded title "Foxglove Trail", a gold "Tap to start" and hint lines over a dimmed forest.
- **Night card:** "Night 1 of 3 / Run to the den" above a parchment map with the den ringed in red and an orange "you" dot.
- **Play:** the map takes the top ~45%, with NIGHT / FOG / foxglove pills under it. Below them is the forest window with the fox in its light circle. Landmark toasts ("Mossy Log — Find it on your map") show the log or pond in the world, and the map rings the same landmark.
- **Busy:** fog bar empty, then "An owl is calling — Follow the glow": a glowing chevron on the trail leads to a grassy den mound with a warm glowing doorway; brambles drawn as red and teal swirls.
- **End (night result):** a cream card reading "The owl helped!" with 1 of 3 stars, "0 of 2 foxgloves" and the map replayed with an orange "your trail" line and a green dotted "best way" line. A tip ("At the Berry Bush, go left") and "Tap for night 2" sit underneath. Night 2 started on a new map. The full 3-night ending was not reached.

## Problems
1. **The fox has little life.** In a 6-frame burst while running, the fox keeps the same pose: no leg cycle, bob, or tail swing. It glides while the world scrolls. The idle burst is completely still: no swaying grass, fireflies, or blinking. Tapping the fox to sniff gave no visible effect I could catch. (`strip_mot`/`strip_idle` bursts, 53–58 sniff bursts)
2. **A toast covers the path ahead.** Each landmark puts a dark opaque card across the upper third of the forest window, just where the fox is heading ("Mossy Log", "Standing Stone", "Berry Bush", "Brambles are slow"). It stays up for about 2 s. (`02_play_pond_toast.png`, 22_up_1, 28_n_0)
3. **The play window is small and often empty.** With the map at about 45% and the corner buttons at the bottom, only ~400 px of forest remain. The fog-dark vignette often leaves a 100–150 px black band at the top of that window, and Grown-ups/All games sit over trees and trail. (40_owl_2, 39_after_1)
4. **Brambles and off-path ground are hard to read.** Brambles are thin dark-red and teal swirls on near-black and look like background texture, not a hazard. The fox tangled in green vine is the only clear sign. (`05_crop_brambles_vines.png`)
5. **Fog is not shown as fog.** The FOG bar drained to empty and the light circle dimmed, but no mist rolled in. The game's threat is shown by a bar, not in the scene. (36_fog_*, 38_fogrun_*)
6. **Small, low-contrast map and HUD details.** Landmark icons are about 12–16 CSS px brown line drawings, so the mushroom, log and stone are hard to tell apart at a glance. The foxglove counter is dim mauve on dark navy. (`c_map`, `c_seam` crops)
7. **The UI chrome is stock.** Rounded pill HUD, rounded cream cards, a rounded sans font and two pill corner buttons. The art carries the identity; the UI doesn't. (title, result)
8. **Greyscale:** in the forest the orange fox becomes a mid-grey close to the teal trees and is hard to pick out. The map and result card stay readable, because the trail is a solid line and the best way is dotted. (`g_owl`, `g_result`)

## Strengths
1. **A real identity.** The warm parchment map over a cold dark forest gives every play screenshot a recognisable split. The flat-vector birches with white trunks, layered pines, ferns and red berry bush, plus the little fox, form one coherent illustrated set. (`03_busy_owl_chevron_den.png`, title)
2. **The light guides the eye during busy play.** The fox's warm light pool, the lit dirt trails, the glowing owl chevron and the glowing den doorway are the brightest things in the scene, so the eye goes to the fox and then where to go. On the map, the red-ringed den, the orange dashed trail-so-far and the pulsing ring on the current landmark match the world. (`03_busy_owl_chevron_den.png`, `c_map`)
3. **The result screen shows how the night went.** The "your trail" vs "best way" overlay on the same map is clear at a glance and reads in greyscale too. (`04_result_map.png`, `g_result`)
4. **Sharp and clean at 3×.** Vector art and text are crisp in zoomed crops, nothing clips, and the corner buttons are 123×44 and 117×44 CSS px.

## Case for 2 lower (4), and the rebuttal
*Case:* the toasts land on the path ahead (the "UI covering play" cap). The fox is a static sprite with eyes on a body shape. Most of the forest is murky near-black with unreadable bramble swirls. The UI is stock rounded pills and cards.
*Rebuttal:* the toasts are brief and never cover the fox or the map, which is the main thing being read. The fox, trails, landmarks, den and chevron are all clearly readable in every play screenshot, so the "low contrast" cap doesn't fit the elements that matter. The darkness is the point of the theme, and the light pool works against it on purpose. The illustrated forest and parchment map are well above "primitives with eyes stuck on", and the generic test passes. The issues hold it at 6, not 4.

## Why not 7
The world doesn't move unless the fox does, and the fox doesn't animate. Fog, the main threat, isn't shown in the scene. Toasts and a shrunken, often half-black play window take away from the forest. Seven would need a living fox (run cycle, sniff puff) and visible fog closing in.

## Fix first
Give the fox and the fog life: add a 3–4-frame trot and tail swing plus a visible sniff puff, and draw the fog as pale mist rolling in from the edges as the FOG bar drains. Move landmark toasts to the strip just under the map. **Success screenshot:** a running burst shows the fox's legs and tail changing between frames, a late-night frame shows mist eating the forest edges around the light pool, and no card sits over the trail ahead.

## Uncertain points
- Emulated Chromium phone, not a real device. Only 393×852 tested.
- Audio not considered.
- The sniff effect may exist but was missed by my taps or burst timing.
- Only night 1 and the start of night 2 were seen. The final 3-night ending screen wasn't reached.
- Reduced-motion handling not checked.

## Key screenshots
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\foxglove-trail\01_title.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\foxglove-trail\02_play_pond_toast.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\foxglove-trail\03_busy_owl_chevron_den.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\foxglove-trail\04_result_map.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\foxglove-trail\05_crop_brambles_vines.png
