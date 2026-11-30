# Bell Hop — Looks 6/10

**Art direction:** A paper-cut "shadow theatre" clock tower. Navy silhouettes (Wick, a red-scarfed paper dormouse; lace-scalloped floating ledges with gold rivets; glowing hanging lanterns; a cut-out town skyline with a lit arched door) sit against a cream-to-peach dawn sky. A navy proscenium frame with gold stars borders the scene, and a single gold bell hangs at the top.
**Generic test:** pass. The framed silhouette-theatre look would stand out in a line-up of ten, and the main art is not emoji, cards or primitives with eyes.
**Caps hit:** none. No blur at 3×, text isn't clipped, and play isn't covered (the toast sits over the footer only). The banner overlapping the door art is a layering blemish over decoration, not over text, so I scored it as a problem, not the ≤4 cap. HUD buttons are 46×46 CSS px.

## Screens seen (phone 393×852 @3×, touch)
- **Title:** none. The game opens straight into Floor 1 with a tutorial hand demo and the toast "Pull back, let go — ring the bell!" "Bell Hop" appears only as a HUD heading.
- **Play (Floor 1):** cream gradient sky, nine identical navy lace ledges, a beige skyline band, and Wick on the door ledge. Aiming shows hollow grey dots, while a faint dashed line and an × keep the previous leap.
- **Busy (Floor 2, aiming while two lanterns swing):** the sky turns peach, two glowing lanterns swing on ropes, and a large faint clock-face disc sits behind the ledges. The aim dots, the last-leap dash and the swinging ropes are all on screen at once.
- **End (floor result):** the bell tilts, ring waves expand, and gold stars burst while Wick flashes cream. A pinned paper card reads "Floor 1 rung!" with one gold star, two dashed stars and "14 leaps · fewest 4". I didn't reach the climb's final end screen in this short session.

## Problems
1. **The HUD is a strip of abstract symbols.** It shows three diamonds, three stars, then 4–7 small dots in gold and dusty pink with a "+7". Each mark is about 10–12 CSS px, and gold vs pink is a weak difference that greyscale removes. It doesn't read at a glance (02, 03, 04).
2. **The world is stamped and still at rest.** Every ledge is the same lace-and-spike shape, only wider or narrower, repeated 8–10 times per floor. With no input, only Wick and the tutorial hand change between frames 1 s apart (pixel diff confined to the lower-left). Clouds, ledges, skyline and sparkles don't move (01).
3. **Layering seams in the footer.** The toast panel slices across the lit door, whose lower third shows as a grey ghost band above the text (05). The start ledge also sits half-sunk into the navy footer (01).
4. **Aiming gets cluttered.** The leftover dashed arc and × from the last leap, the new grey dot preview and the pull-string ring overlap right on top of Wick when you aim back the way you came. On Floor 2 the lantern ropes add more thin lines. The grey dots are only moderately strong against cream and peach (03).
5. **Floor 2's clock-face disc reads as a muddy stain.** It's a flat, low-contrast pink circle behind the ledges, and the ledges lose some separation over it (03).
6. **No title or arrival moment.** The first screen is a level, so there's no screen that shows off the character or the world.

## Strengths
1. **A coherent identity.** The navy, gold and cream palette, the scalloped valance, the star-studded frame, the lace ledges with gold rivets, the skyline with lit windows and the scarfed dormouse silhouette all belong to one world (01). It stays crisp at 3× when zoomed.
2. **The eye is drawn up to the goal.** The bell is the only gold object, with a soft radial glow behind it, at the top of an otherwise navy-on-cream scene. Hollow dots with dark outlines show where Wick will go, even on the busy Floor 2 (03).
3. **Motion where it counts.** The bell ring has a tilt, expanding rings, a star burst and a cream flash on Wick (02). The lanterns swing visibly between frames 0.4 s apart, with a warm glow. Wick faces the direction he travels, and the sky shifts from cream to peach between floors for a sense of progress (03).
4. **Holds up in greyscale.** Silhouette art keeps every ledge, lantern, bell and Wick readable when desaturated, and the stars stay filled vs outlined. The weak spot is the gold/pink dot meter in the HUD.

## Case for 2 lower (4), and rebuttal
*Case:* it's dark shapes on a gradient. One ledge sprite is stamped everywhere, nothing moves unless you touch it, the HUD is symbol soup, there's no title screen, and aiming stacks grey lines on grey lines. That's "works but generic and a bit confusing".
*Rebuttal:* the generic test clearly passes. The silhouette-theatre frame, lace ledges, skyline and scarfed dormouse are specific and consistent, and wouldn't be mistaken for a stock web game (01). On phone, the bell guides the eye and the aim dots stay readable in the busiest moment I reached (03). The bell ring and lanterns showed real, readable motion (02, 03). The problems cost points but don't make it generic or unreadable. The case for 5 is weaker still because of the identity strength, so 6 stands.

## Why not one higher (7)
The HUD can't be read at a glance and the world is stamped and still at rest. These are two clear gaps against "objects have life", and they're visible on every screen. The footer seams and aim clutter are polish faults a 7 shouldn't have. It isn't at the level I'd rank alongside Alto's Adventure or Monument Valley-style silhouette games.

## Fix first
Give the world life at rest and vary the ledges. Ledges could bob a few px out of phase, clouds and sparkles could drift or twinkle, and Wick's tail could sway and ears twitch while idle. Ledges could get 3–4 silhouette variants (gear, beam, clock-hand, awning). **Success would look like:** two idle frames 1 s apart differ across the whole sky, not just around Wick, and a Floor 1 screenshot shows at least three ledge shapes.
(Next: replace the dot meter with fewer, larger leap tokens in one colour, and move the toast clear of the door.)

## Uncertain points
- Emulated phone (Playwright Chromium, 393×852 @3×), not a real device. Other viewports weren't tested.
- Audio not considered.
- Only Floors 1–2 seen. Later floors, the climb's final end screen and the failure screen weren't reached.
- `prefers-reduced-motion` wasn't checked. Greyscale was checked on one frame only.
- No real child looked at it.

## Key screenshots
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\bell-hop\01_first_screen_floor1.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\bell-hop\02_bell_ring_burst.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\bell-hop\03_busy_floor2_lanterns_aiming.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\bell-hop\04_floor_result_card.png
- C:\Users\rebeca\.copilot\session-state\eef00b70-28b8-40b1-b221-b33e0b8a21ad\files\evaluation-looks\bell-hop\05_crop_banner_door_overlap.png
