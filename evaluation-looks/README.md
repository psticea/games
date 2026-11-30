# Looks evaluation — all games

Looks only (1–10), per the evaluate-kids-game rubric. One blind subagent per game, phone view (393×852 at 3×), judged from screenshots and short live sessions, not code. Evaluated 2026-11-30. Details and evidence in each game's file.

| Rank | Game | Looks | Caps hit | Top problem | Fix first |
|---|---|---|---|---|---|
| 1 | [Goose Down](goose-down.md) | **7** | none | The busiest moment crowds: tap-ripples overlap the bottom pillow, rings sit over the badge, falling pillows cross the hint | Keep the busy-yawn moment clean: move ripples off the pile, hide the hint while pillows fall |
| 2 | [Ducks in a Row](ducks-in-a-row.md) | **6** | none | Ducklings in the line, loose ones and just-broken ones look the same; the line is a faint wake (vanishes in greyscale) | Give linked ducklings a visible tether or tint, and make a break a clear event |
| 2 | [Bell Hop](bell-hop.md) | **6** | none | The world is stamped and still: identical ledges, nothing moves but Wick; the top bar's tiny symbols don't read | Vary the ledges and add idle motion; simplify the top bar |
| 2 | [Foxglove Trail](foxglove-trail.md) | **6** | none | Little life: the fox runs in one pose, the forest is still, fog is only a bar | Animate the fox's run and tail, show fog as real mist |
| 5 | [Owlet Grove](owlet-grove.md) | **4** | UI covering play | Flying high hides the owl under the score pills; "Too high" is clipped to "Too nigh" | Keep the HUD clear of the flight zone (or fade it when the owl is near) |
| 5 | [Beacon Bridge](beacon-bridge.md) | **4** | low contrast; blur at 3× | At night the gaps are dark purple on dark purple; the canvas is soft (drawn at 2×, stretched) | Light the gaps at night; render the canvas at full device pixel ratio |

Ties broken by the weakest finding: among the 6s, Ducks in a Row has the strongest identity, then Bell Hop, then Foxglove Trail. Owlet Grove and Beacon Bridge would both be about 6 without their caps; fixing the capped defect is the quickest gain in the whole set.

**Uncertain points:** emulated phone only (no desktop or other viewports); no real child looked at them; audio not considered; some end screens not reached (Beacon Bridge win, Bell Hop final climb, Foxglove Trail after three nights).

Key screenshots for each game are listed at the end of its file (session folder `files\evaluation-looks\<game>\`).
