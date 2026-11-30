# games

Small browser games for kids. No build step, no server, no accounts, no API keys.

**▶ [Play them here](https://psticea.github.io/games/)**

| Game | Play | Ages | Round | Tech |
| --- | --- | --- | --- | --- |
| Ducks in a Row | [play](https://psticea.github.io/games/ducks-in-a-row/) · [`ducks-in-a-row/`](ducks-in-a-row/index.html) | ~5–10 | 90s | 2D canvas, no dependencies |
| Owlet Grove | [play](https://psticea.github.io/games/owlet-grove/) · [`owlet-grove/`](owlet-grove/index.html) | ~4–9 | 60s | 2D canvas, no dependencies |
| Beacon Bridge | [play](https://psticea.github.io/games/beacon-bridge/) · [`beacon-bridge/`](beacon-bridge/index.html) | ~7–10 | 90s a crossing | 2D canvas, no dependencies |
| Foxglove Trail | [play](https://psticea.github.io/games/foxglove-trail/) · [`foxglove-trail/`](foxglove-trail/index.html) | ~7–10 | 3 nights, <2 min | 2D canvas, no dependencies |
| Goose Down | [play](https://psticea.github.io/games/goose-down/) · [`goose-down/`](goose-down/index.html) | ~7–10 | 90s | 2D canvas, no dependencies |
| Bell Hop | [play](https://psticea.github.io/games/bell-hop/) · [`bell-hop/`](bell-hop/index.html) | ~7–10 | 3 untimed floors, 2–3 min | 2D canvas, a few classic scripts, no dependencies |

None of them has a "Game Over". Beacon Bridge and Foxglove Trail use **arrow keys, Space, `Q` and `H` only** — no
mouse — and `H` closes the game and comes straight back to the picker.
Owlet Grove uses **Space** to fly and **`Q`** for the grown-ups menu on a keyboard, and a tap anywhere to fly on a touch screen.
Ducks in a Row is steered by **holding anywhere** on a touch screen, or by holding `←` `→` on a keyboard.
Goose Down is played by **tapping a pillow** to pile it on and **tapping the goose** to tuck the pile in, or with `←` `→` and `↓`.
Bell Hop is played by **dragging back anywhere and letting go**, or by aiming with the arrow keys and leaping with `Space`.
Beacon Bridge zooms out on a narrow screen just far enough to hold the reindeer and the span being mended in the same shot, and the
sky and the gorge run past the top and bottom of the frame so the picture still fills the screen.
The picker fits all six games on one screen: three pairs on a portrait phone, two rows of three on tablets, and one row on wide desktops and landscape phones.

## Bell Hop

A trajectory game for roughly ages 7–10. Open `bell-hop/index.html` — no build step, no runtime dependencies, works offline
(and from `file://`).

**Play:** drag back anywhere and let go — Wick leaps the opposite way, harder the further you pull · `←` `→` aim, `↑` `↓`
stronger or softer, `Space` leap · `Q` grown-ups menu · `H` back to all games.

Wick the paper-cut dormouse climbs a clock tower to ring the morning bell. Each floor is one screen of backlit paper with ink
ledges cut like lace, and the brass bell glowing at the top: touch it and the floor is done. A dotted line shows how a leap
**begins**; the faint line of the last leap stays drawn, so a miss shows how far off it was. A leap that lands nowhere opens
Wick's vermilion scarf like a parachute and floats her back to where she jumped from. Three floors make a climb (two or three
minutes), ending at dawn with the town's morning bell.

### The decision the whole game rests on

**Which ledge, and can I make it?** Every leap counts, landed or missed. Three stars for ringing a floor's bell in the fewest
leaps it can be done in (par), two for par + 2, one for any finish. The header shows the stars still possible, fills a pip per
leap, and wobbles the star the next leap could cost. A high ledge skips a hop but is harder to land; a near one is sure but
slow; and a ledge is worth what it leads to (one tucked under another blocks the next leap). The tower walls are springy and
ledge undersides bonk, so bank shots exist. Each climb brings new pieces: climb 1 is still ledges → swinging lanterns → bouncy
striped awnings; climb 2 adds a windy floor (a pennant and drifting leaves show the wind); climb 3 mixes wind with lanterns;
later climbs shuffle. Layouts are seeded (`?seed=N` replays a climb).

### Every floor is solved before you see it

`sim.js` lays out each floor, then fires a grid of leaps (angle × strength, × the lanterns' swing) from every ledge a child
can reach. A leap is **sure** when its neighbours in the grid land in the same place too; par uses sure leaps only. A layout is
kept only if every reachable ledge has a sure way on to the bell (no soft locks), the bell is never one leap from the start,
there is a slow, safe route, and par is 3 or 4. The next floor is built a few milliseconds per frame while you play.

Open `bell-hop/index.html?test=1` (about 20 seconds) for the self-tests. Bots aim with a child-sized wobble (±3.5° and ±5%
strength). Over 72 floors a careful bot (fewest expected leaps, counting misses) averages **2.1★ and 4.9 leaps a floor**,
against **1.2★ and 7.6** for always taking the nearest ledge above, 2.0★ and 5.3 for always going for the highest ledge, and
1.7★ and 6.6 for the highest thing any leap touches; one repeated pull never finishes, and random flinging averages about 29
leaps. A perfect aim always makes par. The rules are pure, so the same tests run under node:

```
node -e "const r=require('./bell-hop/sim.js').runTests({seeds:6});r.out.forEach(t=>console.log(t.ok?'PASS':'FAIL',t.name,t.detail));console.log(r.pass+' passed, '+r.fail+' failed')"
```

### No failure state

No timer, no lives, no Game Over. A miss costs a leap and nothing else; every floor can always be finished. After three misses
in a row the dotted line grows longer. The end card shows each floor's stars and leaps against the fewest, and one honest line
picked from what happened (misses, leaps that got Wick no closer, or "try skipping a ledge: floor 2 can be done in 3").

### Built with

Unlike the other games, Bell Hop is split into a few files, loaded as plain classic scripts (not modules, so `file://` works)
that share one global, `window.BellHop`: `sim.js` (rules, physics, generator, solver, bots and tests; no DOM), `art.js` (all
the Scherenschnitt drawing), `game.js` (input, loop, sound, screens), plus `index.html`, `style.css` and `wick.svg`, which
the picker uses too. Canvas 2D at the device's full pixel ratio (up to 3×); each floor's still paper is baked once, and Wick is
drawn from the same paths as `wick.svg`. Audio is Web Audio: plucks that climb with height, a brass bell, a parachute
whistle, a quiet music-box bed. `prefers-reduced-motion` shortens the floor change and drops the drifting leaves.
`window.__BH` exposes the state for debugging.

Three older games are still here and still playable, just no longer listed on the picker, to keep the front page short:
Comet Catch — [play](https://psticea.github.io/games/comet-catch/) · [`comet-catch/`](comet-catch/index.html) — and
Starfall Meadow — [play](https://psticea.github.io/games/starfall-meadow/) ·
[`starfall-meadow/`](starfall-meadow/index.html), which Ducks in a Row replaced in the first slot — and Shadowstep Tower —
[play](https://psticea.github.io/games/shadowstep-tower/) · [`shadowstep-tower/`](shadowstep-tower/index.html), whose slot Bell Hop took.

## On a phone

Every game is driven by touch, every game has an always-visible **home button** that returns to the picker, and the picker and
all six games try to run without browser chrome.
Full screen on the mobile web is more awkward than it looks, so it is worth being plain about what actually happens:

- The Fullscreen API is **per document**. The spec fully exits fullscreen when a document unloads, so it can never survive the
  tap that opens a game — every page has to ask for itself, on its own user gesture. Each page therefore requests full screen on
  its first touch.
- **Chrome counts only a finished tap** as that gesture, so asking on `pointerdown` or `touchstart` alone is quietly ignored.
  Every game backs the request up on `touchend`, anywhere on the page. Miss that and the game simply runs with the browser's
  toolbars over it, on the most common Android setup, with nothing in the console to say why.
- **Safari on iPhone does not implement element fullscreen at all**, so on the most common kids' device that request does
  nothing.

So the site also ships a [web app manifest](site.webmanifest) (`display: fullscreen`, `scope: "./"`). Added to the home screen,
the whole site runs chrome-free *and stays that way across every page*, on iPhone as well as Android — this is the only approach
that survives navigating from the picker into a game. The picker shows a small, dismissible note on iOS explaining the
Add to Home Screen step, since that is the only route to full screen there.

Starfall Meadow needs the long edge of the screen and asks you to turn the phone sideways; that screen carries its own
"All games" link so a child can never get stuck on it. Ducks in a Row works in either orientation and reshapes its pond to fit —
portrait gets a pond that is taller than it is wide.

---

## Comet Catch — Bloop's Sky Carnival

> Not on the picker any more — reachable by link only: `comet-catch/index.html`.

A single-file 3D browser game for roughly ages 6–10. Open `comet-catch/index.html` — no build step, no server, no keys.

**Play:** `←` `→` move · `Space` jump (and start/restart) · `↓` skid to a stop · `Q` grown-ups menu · `H` back to all games.

Bloop carries a basket. Three flower cannons fire comets in long, readable arcs; run to where each one will land and let it drop in. Rounds are 75 seconds by default.

### The skill it builds

The core mechanic *is* the exercise: **trajectory prediction and interception** — read a curved flight path early, decide where it will land, and get there first. That is coincidence–anticipation timing, the same skill used to catch a ball.

The game adapts. It tracks the last 12 comets as a rolling skill estimate that drives speed, spawn rate, travel distance and — most importantly — the **helper landing ring**. Beginners get a bright ring on the ground showing the landing spot; as the catch rate climbs the ring shrinks and fades to nothing, so the scaffolding is removed exactly as fast as the child stops needing it. In a bot playtest the estimate moved 0.36 → 0.93 while helper assist went 0.96 → 0.

Secondary skills: response inhibition (sneezy clouds must be *dodged*), second-order prediction (bouncy berries change path mid-flight), visual pattern recognition (each cannon glows in the colour of the comet it is about to fire), reaction time and spatial awareness.

No "Game Over", no lives, no red X. A miss is a puff of sparkles, and the next catch pays a Bounce Back bonus.

### Built with

three.js via CDN (WebGL, PCF soft shadows, ACES tonemapping, selective HDR bloom). Every texture, mesh, animation and sound is generated in-page — canvas-2D textures, procedural geometry, and a Web Audio synth for the marimba tones, whooshes and the adaptive pentatonic music loop. No sprite or audio files.

The renderer degrades in small ordered steps if a frame genuinely costs too much, measured as *our own work per frame* rather than wall-clock frame rate — so a 30 Hz display or a throttled tab never downgrades the art.

---

## Ducks in a Row

A 90-second pond for roughly ages 5–10. Open `ducks-in-a-row/index.html` — no build step, no server, no keys, no dependencies.

**Play:** hold **anywhere** and she turns towards your finger · `←` `→` (or `A` `D`) held down turn her on a keyboard ·
`Space` start and play again · `Q` grown-ups menu · `H` back to all games. The grown-ups menu also has a **Full screen**
button.

A mother duck paddles across a pond at golden hour, gathering her ducklings into a line behind her. She never stops swimming;
the only thing a child chooses is where she points.

### The decision the whole game rests on

**Take the near duckling now, or keep open water ahead for the line you are already towing.** Her own line is the one thing on
the pond she cannot swim through — brush it and a few ducklings pop out, and they paddle off to the reeds unless she gathers
them again quickly. A long line makes her slower while her turning circle stays tight, so from about **seven ducklings** a hard
turn loops her straight into her own tail, and the same turn that was safe at four is a scatter at ten. Once the line is five
long, some new ducklings turn up **just across it, behind her**: the quick way there cuts through the line, the good way keeps
going until the tail has swum past or swings round the end of it. A child who chases whatever is closest spends the run
repairing a scattered line; a child who plans the swim ends up with a line worth bragging about.

When her course (if the child keeps steering the same way) would touch the line in the next two-thirds of a second, the
ducklings there look up with a "!" and peep, and a dotted coral path shows where she is heading — the danger is always visible
a beat before it matters. Coming that close and then pulling clear with the line still whole earns a little "phew!" — counted
on the way *out*, so it can never announce an escape a moment before the line scatters.

Two or three times a round, at times that differ every run, a **row of three** turns up together, joined by a faint ribbon.
Sweep it end-on and all three join in one pass ("all three!"); arrive side-on and she has to turn back for the rest — which
end to come in from is one more route to plan.

Nothing in the game says any of this. The first fifteen seconds are the tutorial.

### The skill it builds

- **Route planning** — the best duckling is usually not the nearest one, it is the one that leaves her pointing at open water.
- **Delayed gratification** — grabbing the closest thing works early and stops working, and a child discovers that by doing it.
- **Spatial judgement** — reading a turning circle that changes as the line grows.

### How the difficulty works — no adaptation, on purpose

Unlike Comet Catch and Foxglove Trail, this game keeps **no skill estimate and adapts to nobody**. It does not need to: the
line *is* the difficulty curve. Each duckling costs her 3% of her speed to a floor of 62%, and her turn rate eases from 270°/s
down to 205°/s, so a long line steers like a barge and the pond fills with an obstacle the child built themselves. The only
scripted curve is the spawn pacing, which follows the shape of the round:

| Time | What the pond does |
| --- | --- |
| 0–20s | A little flock of four is waiting, and they keep coming. The line passes seven — long enough to loop into — within about ten seconds. |
| 20–55s | Escalation. More ducklings, a drifting current, lines long enough to be awkward. |
| 55–65s | **The lily-pad lull.** Spawns thin out and the water quietens. This is deliberate: a run that only escalates flattens into noise, and a child needs a few seconds to consolidate a long line and feel proud of it. |
| 65–90s | The sunset gathering. Double spawns, the light going amber, a visible crescendo. |

### No failure state

No "Game Over", no lives, no buzzer, no death. Brushing her own line **scatters a few ducklings** — three, plus one for every
five in the line, never more than seven — and the rest of the line closes ranks. The scattered ones tumble about a hundred units
and wait 3.5 seconds before paddling off, so a scatter really costs the line rather than a moment's tidying up. The score
already earned is never taken away, and there is a 1.4-second grace afterwards so one mistake cannot chain into three. The reeds at the pond edge turn her gently back inward rather than stopping her. A scatter gets one
worried quack and a ring of ripple; it never gets a screen shake, because shaking the screen at a child who has just lost their
ducklings is punishment, which this game does not do. The screen only shakes — by at most two pixels — when they reach a new
longest line.

### The numbers, so the feel can be re-tuned

Every constant lives in one `K` object at the top of the file.

| Constant | Value | What it does |
| --- | --- | --- |
| `ROUND` | 90 s | Length of a round |
| `SPEED` | 196 u/s | Her speed with nobody following |
| `SPEED_FALL` / `SPEED_FLOOR` | 3% per duckling, floor 62% | How much a long line slows her |
| `TURN_MAX` / `TURN_MIN` | 270°/s → 205°/s at ten ducklings | How much a long line costs her agility |
| `SPACING` / `SPACING_MIN` | 42 units, bunching to 78% | Gap along the line; they bunch when she slows. With the turn rates above, a full circle reaches her own tail from 7 ducklings |
| `LAG` | 5 units | The last one trails, then hurries to catch up |
| `GATHER_R` | 36 units | **Forgiveness:** bigger than the duckling, so a near-enough sweep always collects |
| `SELF_R` | 17 units | **Forgiveness:** smaller than the line, so a visible near-miss never scatters |
| `SELF_SKIP` | 3 | The three ducklings closest to her never startle — that is where accidental brushes happen |
| `SCATTER_MIN` / `SCATTER_PER` / `SCATTER_MAX` | 3 / 5 / 7 | A brush knocks loose 3, plus 1 per 5 in the line, never more than 7 |
| `SCATTER_PUSH` / `SCATTER_LIFE` | 300 u/s / 3.5 s | They tumble about 100 units, then paddle off if not gathered again |
| `ACROSS` / `ACROSS_FROM` | 70% / 5 | Chance a new duckling lands just across her line, behind her, once the line is this long |
| `CLOSE` | 2.6 × `SELF_R` | A pass this close to the line counts as a close shave once she pulls back out past 1.8× that distance unbroken |
| `TRIO_GAP` | 50 units | Spacing within a row of three |
| `GRACE` | 1.4 s | No second scatter for this long |
| `MAX_FREE` | 5 | Free-swimming ducklings on the pond at once |
| `LIFE` / `WARN` | 7 s / 2.4 s | How long a duckling waits, and how long it peeps and bobs before paddling off |
| `SPAWN_APART` / `SPAWN_FLOOR` | 168 / 100 units | Blue-noise spacing target, and its hard floor |
| `LINE_CLEAR` / `DUCK_CLEAR` | 40 / 150 units | Never spawn inside the line or on top of her |
| `POND_AREA` | 820² units | Pond area, reshaped to the viewport |

Scoring is `10 × (place in the line)`, so the first duckling is worth 10 and the twelfth is worth 120 — but each duckling only
ever pays for the **best place it has reached this round**, and ten for anything less. That one rule is what stops a child being
paid for wrecking their own line and collecting the same ducklings twice. A bot that farms scatters deliberately scores about
1,200 against roughly 6,100 for grab-the-nearest play.

### Reading the pond on a phone

The pond is larger than a phone screen, so free ducklings are often off it. **Every** off-screen duckling gets an arrow on the
edge of the screen — and so does one hiding under the score or the buttons, but not one that is more than half in view —
nearest first, with markers that would overlap (a row of three) merged into the nearest one's — a ring with the duckling drawn upright inside it and a point on the
outside saying which way to go. The nearer the duckling, the bigger and brighter its arrow, so the arrows rank the choice
rather than just listing it. They slide clear of the HUD, the two chrome buttons and the hint line, and one about to paddle off breathes. The score sits on a
soft pool of shade so it reads over bright water.

The canvas renders at the device's full pixel ratio, up to **3×**, and the duck sprites are baked at that resolution, so a
high-density phone is as crisp as the art allows. The game measures its own work per frame and steps down to 2× only if that
stays heavy; measured in headless Chromium at 393×852 @3×, it was about 1–3 ms a frame. From 1200×760 up (Full HD desktop) the
HUD, buttons and end card scale up with the pond.

### The end card

The big number is the longest line. Under it, the whole round is drawn back as a **little map**: her route from pale (early) to
gold (sunset), a dot where each duckling joined, a pale diamond for each one that was waiting across her line, and a coral ring
wherever the line broke. The sentence under that is written from the run's own data and never praises what the run did not
earn — "not one scatter" is only said of a line long enough to cross itself (a random-steering bot is never told it planned), and
"you planned every turn" only of a long one: a run that stays safe by looping round the reeds is told "Safe all round — now
try the ducklings inside your loop" instead.
When the line broke, every break is classified as it happens — at the **edge** (the reeds were turning her), **turning right
round** (more than 120° in the last second), **cutting across** (swimming straight for the duckling she was being steered
at — the one nearest the finger or mouse, or dead ahead on keys — on the far side of the line), or crossing an older part of
the **tail** — and the sentence names the commonest with this run's numbers ("3 of your 5
breaks came turning right round on yourself. Swing out wide before you turn back."). The tally under it shows last round's
break count beside this one's, and how many rows of three were taken whole. "Play again" appears after 1.4 seconds, so a tap that was
already on its way at sunset cannot skip the results. The same press that starts a round also steers it, from the title and
from the end card, by touch, mouse or arrow keys.

Full screen is asked for on the first touch and again on the first `touchend`, since Chrome ignores the earlier request; it
keeps retrying until it is granted, then stops. The canvas is sized from `visualViewport` rather than `window.innerHeight`, so
it stays correct while a mobile toolbar is sliding away, and the grown-ups menu carries a **Full screen** button for the
manual route. On an iPhone, where there is no element fullscreen at all, that button says so and points at Add to Home Screen
instead of sitting there dead.

### Why the ducks never rotate

The art is drawn in profile, which a top-down world cannot simply rotate: pointing her south would stand her on her nose and
pointing her west would stand her on her head. So there are **three poses per bird** and no continuous squashing — a duck
stretched to some in-between width just looks compressed, which is worse than either honest pose.

| Heading | What you see |
| --- | --- |
| Left, right, or anywhere diagonal | The full profile at its true width, mirrored to whichever way she is going |
| Within ~13° of straight **down** the screen | Her front: both eyes, both wings, beak foreshortened towards you |
| Within ~13° of straight **up** the screen | Her back: tail cocked up, both wings, no face — she is swimming away |

There is **no blend** between them: at a phone's full 3× resolution any cross-fade shows as a double exposure, a ghost head
over a ghost body. Each bird latches its pose with hysteresis — the narrow view below about 13° off vertical, the profile again
past about 17° — so it cannot flicker, and the newly chosen view opens out from 70% width over a tenth of a second, like a bird
turning its body. Only one sprite is ever drawn, always opaque. The left/right mirror is latched too, so it can only flip while
the narrow view is showing and the swap cannot be seen.

The line itself is a **path buffer**: each duckling rides a fixed arc-length behind her, so it follows exactly where she went.
An earlier build added a per-index "stretch" scaled by how hard she was turning, which slid every duckling backwards along
the path — cumulatively, about three whole spacings by the tenth — and the line looked shoved rather than followed. Two of
the self-tests now assert the gaps hold whether she is straight or hauling the line round as hard as she goes.

### Built with

Plain Canvas 2D and the Web Audio API, and nothing else — no images, no audio files, no libraries. The palette is a single
OKLCH ramp from deep water to low sun, evaluated in the page. The duck, ducklings, reeds and lily pads are drawn once into
offscreen canvases at startup and on resize, then moved — six duck sprites in all, a profile, a front and a back for each of
the mother and a duckling. Ripples, foam and pollen come from one pooled array so the hot loop allocates nothing. The wake is
read straight off the path buffer rather than built out of particles.

Sound is all in **D major pentatonic**: each duckling peeps the next note up the scale as a chain builds, so a fast gather is
consonant by construction. Her quack sits an octave below, and the bed is a slow warm pad with filtered-noise water lapping and
occasional birdsong in the same key, ducking under every effect. The audio graph is built inside the first touch, so the *first*
run has sound rather than the second.

The simulation is a **pure layer** — fixed 1/120s timestep, seeded `mulberry32` throughout, no DOM, no canvas, no audio, no
clock reads and no bare randomness — and the line is a ring-buffer path rather than a physics chain, which is what makes it
deterministic and testable.

### Testing it

There is no test runner in this repo and no build step to hang one on, so the game ships its own:

**[`ducks-in-a-row/index.html?test=1`](ducks-in-a-row/index.html?test=1)** boots a self-test harness instead of the game, drives
the pure layer headlessly and prints a PASS/FAIL list, with the verdict in `document.title`. Fifty-seven checks, no dependencies,
works offline and from `file://`. Among them: a fixed-seed run scores an exact expected total; scatter detaches exactly the right
ducklings and never more than four; banked score survives; the round ends exactly on time and a simulated 30-second tab-out cannot
fast-forward it; 30, 60 and 144 Hz swim the same path; the line holds its spacing straight and through a hard turn; spawns never
land inside the line; a greedy pursuit bot can always reach something before it drifts off; collisions are honest in both
directions; farming scatters loses; a hard circle at seven ducklings scatters; grab-the-nearest meets its own line in the first
half; random steering is never praised for planning; "phew!" never comes in the 0.8 s before a scatter; a hard circle on the spot is
read back as turning right round and a straight swim through the line as cutting across; the end sentence quotes each run's
real break counts; and **planning a route clearly beats grabbing the nearest duckling** — by at
least a quarter, in score and in longest line — which is the check that says the loop holds a real decision rather than being a
toy. The planner bot imagines each swim at her real speed and turning circle and refuses any that would cross its own line;
over thirty seeds it scores about 8,000 to grab-the-nearest's 6,100 (+31%) with a longest line of 38 to 25, while random
steering manages about 300. An earlier build had the two within a few percent.

`index.html?round=20` shortens a round to twenty seconds (5–90), for checking the end card.

### Known deviations from the brief

Expected to be non-empty, and it is.

1. **Turn rate and speed curves are not the ones specified.** The brief asked for 200°/s → 120°/s and a 1.5% speed loss per
   duckling. Both were measured and both were wrong, in the same way: her turning circle is speed ÷ turn rate, so dropping the
   turn rate steeply makes the circle *wider* as the line grows, and a line can only reach its own head once `n × SPACING`
   passes `2πr`. At the brief's numbers that needed about eighteen ducklings — a greedy bot took 27 in a row across ten seeds
   and **never scattered once**, so the rule the entire game rests on was inert. Taking her speed rather than her agility
   tightens the circle as the line grows, which is what "a long line is dangerous" actually requires. Crossing is now possible
   from seven ducklings.
2. **Scattering is capped at seven ducklings** (three, plus one per five in the line) rather than everything behind the crossing
   point. Losing a line of twenty in one brush ends the session for a six-year-old; losing a handful teaches the same lesson and
   she keeps her line.
3. **Scoring is not `10 × the number already following`.** As written that pays nothing at all for the first duckling of every
   line. It is `10 × place`, with the personal-best rule above bolted on to kill the scatter-farming exploit, which measurably
   paid before it was added.
4. **The pond is small — about 820 units square, reshaped to the viewport.** Measured across three sizes, the route-planning bot
   beat the grab-the-nearest bot by 2% on a 1260-unit pond and by 12–36% on an 820-unit one. On a big pond her own line is never
   in the way, so there is no decision to get right.
5. **Two axes of control, not one key.** Route planning genuinely needs a direction. A virtual stick is useless to a five-year-old
   holding a phone one-handed, so it is steer-towards-your-finger, which needs no learning at all.
6. **The mother duck is yellow**, not the mallard brown a real one would be. She is told apart from her ducklings by size, by the
   wing and cheek that give her internal contrast in greyscale, and by the lily behind her ear — never by hue alone.
7. **Google Fonts is still loaded**, against the brief's no-third-party-requests rule, because Baloo 2 and Nunito are a
   site-wide brand commitment and the picker has already loaded them before any game opens. A lone exception buys no privacy and
   costs the site its single voice. If that request should go, it goes site-wide.

### What has not been verified

Honestly: **no child has played this yet.** Everything above about pacing and difficulty comes from bots and from measurement,
not from watching a six-year-old, and bots are a poor model of a child still learning to steer. The playtest items in the brief —
hand it to someone cold, watch a face at the moment a nine-duckling line comes round a wide turn, and put this and Starfall
Meadow in front of the same child to see which they pick for a third round — are the ones that matter most and none of them has
been done. Lighthouse has not been run against a deployed URL either.

---

## Starfall Meadow

> Not on the picker any more — reachable by link only: `starfall-meadow/index.html`. Ducks in a Row took its slot.

A 60-second 2D catching game for roughly ages 7–10. Open `starfall-meadow/index.html` — it has no runtime dependencies and works offline.

**Play:** `←` `→` run · `Space` hop (twice for a flutter-jump) · `↑` hop · `↓` dive · `Q` grown-ups menu · `H` back to all games.

Star-sprites are flung in big looping arcs across the sky. You are Pip, and you run and hop underneath them to catch them before they land.

### The skill it builds

The whole design rests on one idea: **you cannot catch a star by chasing where it is.** You have to read its arc and run to where it is *going to be*. A breeze bends the arcs, so there is a second variable to read as well.

- **Trajectory prediction** — reading a curved path and extrapolating its end point.
- **Anticipatory timing** — committing to a movement *before* the target arrives, which is a different skill from raw reaction speed.
- **Visual-spatial reasoning** — holding two or three moving arcs in mind and planning a route that intercepts them in order.
- **Motor planning** — chaining run → hop → dive into one smooth intercept.
- **Sustained selective attention** — tracking the star that matters against a busy sky.

### How the difficulty adapts

The game keeps a rolling measure of catch accuracy. Doing well → arcs fly faster, the breeze picks up, and the **dotted flight-path guide fades away**. Struggling → the guide fades back in, arcs slow down, and gentle floaty bubble-stars appear. A warm-up ceiling keeps the first ~14 seconds gentle regardless of a lucky opening streak.

Every star is placed by a solver that bisects on the *same integrator the game runs*, so each one lands at an exact time and position that is provably reachable from where the previous star landed at Pip's top speed. A miss is always a readable mistake, never bad luck.

### No failure state

Missed stars sink into the meadow and **bloom into flowers**. They are counted as a reward on the results screen ("Flowers grown"). There is no "Game Over" anywhere in this game.

Eight sky levels, earned by catching stars, shift the whole world through the day: `Sunny Meadow → Breezy Hills → Golden Fields → Sunset Ridge → Rosy Dusk → Twilight Vale → Starry Night → Aurora Sky`. Sky level rewards *playing*; difficulty responds to *skill*. A struggling child still gets to see the aurora.

### Built with

Plain canvas 2D and the Web Audio API — nothing else. Value-noise mountain ridges, baked cloud and flower sprites, a cached static backdrop, layered parallax, swaying grass, fireflies, aurora ribbons and an additive bloom pass. Audio is FM-synthesised bells whose pitch climbs with your streak, an algorithmic reverb built from a generated impulse response, and a pentatonic music bed whose density tracks the difficulty.

Gradients are baked into sprite caches and particles render in two batched passes, so the busiest moments stay cheap; an adaptive quality controller sheds bloom then particle count if frame time slips. The render loop is wrapped so a draw exception unwinds the canvas state and keeps running — a child should never be able to reach a frozen screen.

`window.__SFM` exposes the game objects for debugging.

---

## Owlet Grove

A 60-second flight for roughly ages 5–10. Open `owlet-grove/index.html` — no runtime dependencies, works offline, and it is the
one game here built for a phone first.

**Play:** `Space`, `Enter`, `↑` or a **mouse click** flap (and start / play again) · `Q` or `Esc` grown-ups menu · `H` all games.
On a touch screen, **tap anywhere** to flap. A **home** button and a **Menu** button sit in the top-right corner on every device;
on a narrow phone they collapse to two 44px round icons.

Pip the owl drifts right through a forest. Gravity pulls down, a flap lifts, and the forest is a line of **glowing hoops** — the
gap between a hanging bough and a mossy stump. Clearing a hoop fills the chain dots; three dots raise the **multiplier** (×1 to
×4), and everything caught is multiplied. Through the middle of the hoop is a **Perfect**: 3 points × multiplier instead of 1,
and two dots instead of one. Leaves are 1, berries 2, fireflies 5. One round is exactly 60 seconds.

### No failure state, by construction

Nothing ends the round and nothing scored is ever taken away. Touching a bough or stump is a soft knock: Pip gets a little dizzy,
the branch sways, a "Too high" or "Too low" label says which way the timing was off, the multiplier drops back to ×1 — and Pip
carries straight on through. The ceiling and the grass are soft bounces. Leaving the tab or opening the menu pauses the clock.

### The skill it practises

**Timing a flap against a constant fall.** Pip is always falling, so a flap has to land at the right moment, judged against
where Pip *will be*: too soon bumps the branch above, too late the stump below. The best players learn to flap so the top of
the hop sits in the middle of the hoop, which is what a Perfect rewards. The end card reports hoops cleared, Perfects, the
longest run and the top multiplier, plus one honest line of coaching ("Most bumps were low: flap a moment sooner"). On top sits
a **risk/reward choice**: fireflies sit far off the line or hugging the edge of a hoop, so a grab risks the chain.

### Difficulty generates itself

Every clean hoop raises a skill value and every bump lowers it more; a small push from the clock is added on top. That one number
sets the hoop's clearance (36% → 14% of the playfield height), the spacing (2.6 s → 1.65 s), how far the next hoop may sit from the
last, and the forest's speed (4.6 s → 3.5 s per screen). A child who bumps a lot stays in wide, slow hoops. One who keeps clearing
them is pushed until they bump. A hoop's top lip never sits under the HUD or the Home / Menu chips.

**New hoops unlock with skill.** As the skill value passes 0.35, 0.48 and 0.60, three new kinds of hoop join the round, each named
once on screen the first time it appears: an **updraft** (a soft shaft of warm light with dandelion seeds and chevrons drifting up, where gravity eases, so each flap
carries higher), a **bobbing hoop** (it drifts up and down; arrows show its travel), and a **double hoop** (two hoops 0.6 s apart, so one
flap has to set up both). After that, about one hoop in three is a special one, never the same kind twice running.

**×4 is a state.** At the top multiplier the badge turns gold and breathes, Pip glows and leaves a golden trail, and a soft
pentatonic line joins the music until the next bump.

**Every round looks and ends differently.** Each round picks one of three skies (morning, golden hour, spring pink). The last 12
seconds are **firefly dusk**: the sky deepens toward violet, the music quickens, and the finale is one of three, named in a banner:
fireflies scattered off the path, a firefly **swarm** along the easy line from hoop to hoop, or a firefly **lantern** in the middle
of every hoop.

Between hoops a shuffled bag picks the pattern: leaves along the easy line, a berry off it, a firefly far off it, or a firefly at
a hoop's lip. Collection is honest, with no magnet: the reach is no bigger than what visibly touches. Score labels pop up just ahead
of Pip, never on its face, and never on top of each other: a new label takes the nearest free row. Vertical motion is measured against a "physics height" of `min(height, width × 1.3)`, so a tall phone
asks for the same timing as landscape. The end card ignores presses for its first 1.6 s, until its "fly again" line has faded
in, so a child tapping through the whistle still sees the score.

### Tested by bots (`?test=1`)

All play randomness is seeded (`?seed=N` replays a round exactly). Open `owlet-grove/index.html?test=1` (add `&n=40` for more
rounds per bot) and bots fly real rounds through the game's own `update()`. Twenty-four checks cover determinism, the 60-second clock,
points never dropping, every hoop being reachable (a perfect-timing bot clears ≥ 95%), the balance claims, and the variety: new
hoops are met, all three dusk finales occur, ×4 is reachable, and the end-card tip names the right kind of hoop. Besides the
aiming bots there are *reactive* bots that misjudge Pip's fall by 15% or 25% on every flap and plan later, which match real
thumbs on a phone better. Typical numbers (40 rounds each, landscape):

| Bot | Mean score | Best round | Hoops cleared |
|---|---|---|---|
| aims, 30 ms timing error | ~550 | ~840 | 87% |
| aims, 70 ms timing error | ~385 | ~540 | 80% |
| aims, 120 ms timing error | ~300 | ~430 | 75% |
| holds the middle, ignores hoops | ~115 | ~220 | 63% |
| random mashing | ~55 | ~80 | 28% |
| best steady beat (tried 0.3–1.0 s; 0.8 s is best) | ~90 | ~150 | 52% |
| reactive, misjudges the fall by 15% | ~325 | ~485 | 77% |
| reactive, misjudges the fall by 25% | ~265 | ~400 | 76% |

Aiming beats any steady beat or hold-the-middle by well over 2×, sharper timing earns more Perfects, and the difficulty follows
skill. Always-chase and never-chase fireflies stay within 20% of each other at every skill.

**Stars** have two paths each. **2★** is 250 points, or 200 with 11 Perfects. **3★** is 350 points, or 200 in a round of at least
12 hoops with no bumps. The end card says what the next star needs. In the tests, no lazy round (holding the middle, mashing, or any
steady beat) earns 2★: the best scores 221 and earns at most 10 Perfects. 2★ comes in nearly every child-level aiming round, and in
about two-thirds of loose reactive rounds. 3★ comes in about three-quarters of child-level aiming rounds and about 40% of the
15%-reactive rounds.

**The tip** on the end card names the kind of hoop that went worst when one clearly did: at least two bumps, and a bump rate 15
points above plain hoops. For example: "In updrafts, wait a moment longer" or "On double hoops, flap early for the second". Otherwise it says whether the
bumps were mostly high or low.

### Built with

Plain canvas 2D and the Web Audio API — nothing else, no CDN, no build step. Every pixel is generated at load: broadleaf and
conifer canopies from gradient blob clusters, shrubs, a grass strip with blades and flowers, a hanging top canopy, foreground
fern fronds, and the hoops' boughs and stumps, all baked into offscreen canvases. Pip is drawn live each frame — each wing is a
long crescent with four feather scallops, keyframed through a raise / snap-down / settle stroke with the far wing a phase behind,
plus velocity-driven tilt, squash-and-stretch, blinking, and pupils that track the next hoop or pickup.

Art is baked at the real device-pixels-per-unit (a 3× phone gets a 3× backing store; a 1920-wide desktop gets ~1.7×), and every
static layer is blitted unscaled at whole-pixel positions: the sky, sun, rays, haze and vignette are one image, and each parallax
band is copied tile by tile. That holds a 16.7 ms frame at 3× in headless Chrome phone emulation. If a device still cannot keep
up, a watchdog steps the resolution down (3× → 2× → 1.5× → 1×) after a sustained slump during play, ignoring
the first two seconds of a round, and steps back up when frames recover; the end card is always drawn at full resolution.

Audio is a major-pentatonic scale whose pitch climbs with the run of clean hoops, a ×4 melody layer, an FM bell for the firefly, a soft wooden knock
for a bump, filtered-noise wingbeats, a convolution reverb built from generated noise and a very quiet pad-and-pluck bed. Nothing
is sharp or loud, and the grown-ups menu has a sound toggle. `prefers-reduced-motion` calms the sway, pulses and particles.

The round clock runs on real elapsed time, so "60 seconds" means 60 seconds on any machine, while physics runs on a clamped
timestep. The frame is wrapped so a draw exception unwinds the canvas state and keeps running — a child should never reach a
frozen screen.

`window.__OWL` exposes the game state and `window.__OWL_SIM` the bots, for debugging.

---

## Beacon Bridge

A mental-rotation puzzle for roughly ages 7–10. Open `beacon-bridge/index.html` — no runtime dependencies, works offline.

**Play:** `←` `→` slide the block · `↑` `↓` turn it a quarter turn · `Space` drop it into the gap · `Q` grown-ups menu · `H` back to all games.

A reindeer has to cross a canyon before the light goes. Each of the three stone spans has a bite taken out of its deck, and **two** wooden blocks are needed to make it whole again — a lower one that slots into the notch, then an upper one that caps it off flush with the road. Three spans, six blocks, ninety seconds. Fill all three and the beacon on the far cliff lights up.

The next block is always shown in the corner, so the first drop has to be chosen with the second one already in mind. If the finished span is wrong, **both** blocks float back up and the span is offered again — the section restarts, nothing else is lost.

### The skill it builds

**Mental rotation** — picturing what a shape will look like once it is turned, *before* committing to it. It is one of the most-studied spatial abilities and the one that later carries geometry, map reading, packing, engineering and design. The mechanic *is* the exercise: nothing else stands between the child and the gap.

- **Mental rotation** — matching a rotated silhouette to a target outline.
- **Two-step spatial planning** — holding both blocks and the notch in mind at once, and working out which has to go in first. That is working memory and forward planning rather than trial and error.
- **Spatial visualisation** — comparing shape to hole without moving anything.

Neither block ever starts in its solved orientation, and the check is by cell-set identity rather than rotation index, so a symmetric shape can't hand out a free "already solved" start.

### How the difficulty adapts

There are six steps, and the level is remembered in `localStorage` between sittings. It never changes mid-crossing — only when the next bridge is started.

| Step | Deck width | Lower block | Upper block |
| --- | --- | --- | --- |
| 1 | 5 cells | trominoes | trominoes |
| 2 | 5 | + tetrominoes | trominoes |
| 3 | 6 | + tetrominoes | + tetrominoes |
| 4 | 6 | tetrominoes | tetrominoes |
| 5 | 7 | tetrominoes | tetrominoes |
| 6 | 7 | tetrominoes, `S` `Z` `T` weighted double | tetrominoes |

A wider deck means more columns to line a block up in; bigger blocks mean an eight-cell notch instead of six. The ladder is monotonic on every axis it moves — measured over 600 generated spans per step, average notch size goes 6.0 → 6.7 → 7.5 → 8.0 → 8.0 → 8.0, the share of four-cell blocks goes 0% → 34% → 74% → 100% → 100% → 100%, and the share of the awkward `S`/`Z` blocks climbs 0% → 16% → 20% → 26% → 28% → 32%. No two steps are the same and none of them goes backwards.

At the end of a crossing the game averages the attempts across the three spans (one attempt = built first go). An average of 1.34 or better moves up a step — so a single retry anywhere still earns a promotion — and 2.0 or worse moves down, as does running out of daylight. One step per crossing, never more. The **last span of every crossing is drawn one step harder** than the other two, so each crossing ramps on its own.

The grown-ups menu shows the current step and what it means, so none of this is hidden.

After two goes at the same span, a soft glowing outline shows exactly where the current block belongs. There is no "Game Over": running out of light ends the walk gently at dusk and offers another go.

### The eight blocks, and why a solution always exists

Two trominoes and six tetrominoes — `I3 L3 I4 L4 J4 T4 S4 Z4`. Every one has at least two genuinely different silhouettes, so turning always matters; the square is left out precisely because it doesn't.

Each notch is **built rather than guessed**. The upper block is laid flush with the deck surface, and the lower block is then slotted directly beneath it at one consistent vertical offset across every column it uses. That construction guarantees three things at once: every gap column runs unbroken from the deck surface downwards, so a block can always fall into it; the lower block, dropped first, comes to rest exactly where it was laid, because the stone beneath stops it; and the upper block, dropped second, comes to rest exactly on top of the lower one. A solution always exists and gravity can always reach it.

The upper block additionally has to be flat-topped in its chosen orientation — every column running from its own top row down — or stone would sit above it and it could never be dropped in. That is why `S4` and `Z4` only ever appear as the lower block. Generation is then verified against the game's own physics before a span is handed over. Across 2,400 generated spans (400 at each of the six levels) every one was solvable, every one had both blocks starting in the wrong orientation, and none took more than a fraction of a millisecond to build.

Because two blocks always have the same total cell count as the notch, "every placed cell landed inside the notch" is equivalent to an exact fill, which makes the completion test both cheap and exact.

### Built with

Plain canvas 2D and the Web Audio API. The dusk canyon — sky gradient, sinking sun, star field, three layers of ridge, strata, river, mist, drifting fireflies — is drawn from gradients and value noise, and the fox is authored from curves with two-bone IK legs so he has real knees, a brush tail that lags behind the body, ears that flick and a head that counter-bobs against his gait. The floating block is always drawn as its rotation-0 cell set spun about its own bounding-box centre, so the silhouette stays exact through every intermediate angle of the turn.

**The 90-second clock is the sky.** Daylight drains from a warm late afternoon to full night over the round: the sun sinks behind the far ridge, stars come out, the lanterns along the parapet light themselves and fireflies rise out of the gorge. Two whole palettes are interpolated per frame, so the clock is something a child can feel rather than read.

Every stone and wood face is baked into an offscreen tile and blitted, and the ridges and strata are built once as `Path2D` and drawn under a translate, which took the frame from ~30 ms to ~20 ms in software-rendered headless Chromium. Audio is a small synth — soft filtered tones for turns and slides, a woody knock on landing, a warm chord when a span closes and a C-major arpeggio when the beacon lights — over a bed of low-passed brown noise standing in for canyon wind.

The render loop wraps update and draw so a stray exception unwinds the canvas state and keeps running — a child should never be able to reach a frozen screen.

`window.__BB` exposes the game state for debugging.

---

## Foxglove Trail

A map-reading game for roughly ages 7–10. Open `foxglove-trail/index.html` — no runtime dependencies, works offline.

**Play:** `←` `↑` `↓` `→` run · `Space` sniff (and start/continue; `Enter` also continues) · `Q` grown-ups menu (`Esc` closes it) · `H` back to all games (twice during a night) · `M` sound on/off. **Mouse:** hold the button and the fox runs towards the pointer, click the fox to sniff, click to carry on; the *Grown-ups* and *All games* buttons are shown on every device (*All games* asks for a second tap during a night, so a stray thumb never ends one). The grown-ups menu has a sound switch, remembered in this browser. **Touch:** hold anywhere to run, tap the fox to sniff.

A fox has to get home to the den before the evening fog closes in. You can only see a few paces of wood — but a paper map shows the **whole** forest, with the den marked by a dotted ring and a gold star. **The map never rotates** — up on the paper is up the screen — so the work is reading the trail system, not un-turning the page. A round is three short nights and takes about two minutes.

### Trails, brambles and fallen trees

The trails are the quick way home: between them the fox wades through brambles at **22%** of her trail speed (slower still in the tangle round a fallen tree), with a rustle, thorns round her legs and a one-time note — *Brambles slow you down*. So cutting straight through the wood does not pay; reading the map does. A fox wedged between trees is steered sideways, then switches side, next squeezes between the trees (never over a fallen tree), and if eight seconds of pushing still gets her nowhere she scrambles over whatever is in the way, so she can never get stuck. Pushing into a fallen tree leads her round its nearer end.

Each night adds one thing to read, and the run builds to a peak. Night one is just the trails. On **night two** a storm has felled a tree across the best way home, inked on the map as a log with a red ✕. **Night three** is the biggest wood, with two fallen trees and thick fog (below). A good route takes about 16 / 20 / 22 s, and 22 / 34 / 45 s with every foxglove the fog allows.

**Woods are chosen to make the map matter.** For every pairing of a den on the rim with a start the right distance away, fallen trees are laid across the best way home (each the one that hurts most), and a player who never looks at the map — at every junction take the trail that points most nearly at home, learn of a fallen tree only by walking up to it — is walked through it. The wood kept is the one where that costs most (a dead end that points at the den, a fallen tree on the obvious line), within limits: the trail route stays no more than ~1.65× the straight-line distance, and the trap is never so cruel that following it is hopeless. As the skill estimate rises the traps get sharper, never kinder: that player's efficiency on the map falls from about 65% at skill 0.15 to 48% at 0.9.

### Foxgloves: a choice, not a penalty

A night's stars measure how quick the route was against **the best way home through the foxgloves actually picked** (every visiting order is tried), with bramble paces weighted by how slow they are and standing still costing nothing — the fog clock also holds while the fox stands still (nothing pressed, and she has stopped), so stopping to read the map is free. So a well-routed detour for a foxglove costs no stars. **3★ ≥ 88 %, 2★ ≥ 68 %**, and ≥ 95 % is called *the best way home*. A *perfect night* is the best way and every foxglove.

The fog is the trade-off. On nights one and two it allows every foxglove only along a well-read route (`allPar / (0.86 × speed) + 3 s`); on **night three** it allows **all but one** (`best route through all-but-one / (0.85 × speed)`), and a wood is grown again (up to ten tries) unless a perfect route through every foxglove misses it by at least 4.5 s — so on the last night, choosing which foxglove to leave is part of the plan. At 30 % left a toast warns *The fog is closing in!*, and on night three the circle of sight closes in further. If the fog closes in, the owl leads the fox home and that night tops out at two stars. The card then blames what cost the time: a wrong turn first (by junction name), then brambles, and the foxgloves only when every one was taken on the last night.

### After each night

The card shows the map again with the fox's own trail (orange) and the best way (green dots). The clearings the fox passed through are recorded during the night and laid against the best way: the junction where they first parted is ringed in red, a green arrow points down the trail the best way took, and the sentence names it — *"At the Berry Bush, the best way went up. See the green arrow."* Otherwise the sentence says what happened (the best way, the brambles, the fog). The end card has a column per night and remembers the best round in this browser.

### Checked by bots (`?test=1`)

Open `foxglove-trail/index.html?test=1` to run the self-tests: bots drive the real `update()` (collisions, brambles, fog) through generated woods without drawing, and 30 assertions print as PASS/FAIL (the page title carries the verdict). At skill 0.5 over 30 nights: the **best way** scores 90/90 stars; **heading for home at every junction** about 56/90 (efficiency ~76%); **straight at the den** about 33/90 (~52%), and the fog catches it ~18 times. A route through **every foxglove** keeps 3★ on nights one and two, but on night three the fog catches it in 9 of 10 woods, while **leaving the right one** gets home every time with 3★ — even for a sloppy bot that stops 1.6 s at every junction and steers with a wobble (0 of 12 caught at skill 0.2 and at 0.85). A wandering bot and the straight-line bot always get home. The tests also check grading (83% is 2★, not "the best way"), that the junction finder is exact, that the night-2 brief only promises a fallen tree when there is one, that map symbols sit clear of every trail at phone size, and that a higher skill estimate never makes the wood kinder to map-ignoring play.

### The map

The map is a sheet of paper cut to the shape of the wood, so the trails fill it edge to edge. On an upright phone it spans the top of the screen (about 367 px wide on a 393 px phone), with the HUD row just under it and the fox centred in the rest; held sideways it runs down the right; on a desktop it sits top right. Landmark and foxglove symbols are placed **beside** their clearing — around each one, the spot with most room from every inked trail and every other symbol wins, leaning to the side the landmark is really on — so nothing sits on a trail line. The den is a burrow in a dotted ring with a **gold star**; a fallen tree is a log with a **red ✕**. The compass rose takes the emptiest corner. The paper is baked at the exact size and density it is shown at.

Reaching a landmark raises a message — "Standing Stone", *find it on your map*. It reads the same `mapPlacement()` and is never drawn over the paper: centred near the top, else under the paper, else beside it.

### The skill it builds

The mechanic *is* the exercise: **allocentric → egocentric translation**, the real skill behind map reading and orienteering. You hold a bird's-eye model of the wood in mind while moving through it at ground level, and turn "the den is up-left on the paper" into "so I run up-left from here".

- **Route choice under branching** — difficulty is carried entirely by the trail system: a wider wood, more loop edges, more real junctions and a longer target path. Getting better makes the forest more tangled, never harder to orient.
- **Landmark-based wayfinding** — a mossy log, standing stone, berry bush, mushroom ring and pond are drawn *both* in the wood and on the map, each with a distinct silhouette. Every junction carries one, and walking near a landmark rings it on the paper so the two pictures link up.
- **Route planning and self-location** — sniffing pulses your position onto the map but recharges slowly, so a child learns to keep a running sense of where they are instead of checking constantly.
- **Spatial working memory** — the map is studied on the briefing screen and stays small during play.

### How it adapts

The game scores how *quickly* each night was routed (best route through the picked foxgloves ÷ the effort actually walked, brambles weighted) and keeps a rolling skill estimate in `localStorage`. Every scaffold is tied to it and is removed one at a time:

| Scaffold | Beginner | Confident |
| --- | --- | --- |
| Circle of sight | 330 px | 232 px |
| Sniff recharge | 3.8 s | 7.2 s |
| Breadcrumb trail on the paper | on | off |
| "Screen-up" marker on the map rim | on | faded out |
| Wood size | 5×4 → 6×4 → 7×5 by night | one column wider |
| Loop edges (extra junctions) | ×0.77 | ×1.96 |
| How hard the chosen woods trap map-ignoring play | gentler | sharper |
| Foxgloves to collect | 2–3 | 3–4 |

The grown-ups menu shows the live readout of all of it.

### No failure state

If the fog closes in completely, an owl starts calling from the den — **stereo-panned, so you can hear which side it is on** — a warm glow appears at the screen edge pointing home, and the moon slowly comes out so the circle of sight *widens* the longer a child takes. The night always finishes, with at most two stars. The results card says how quick the route was and shows the better way on the map, never how badly.

### Built with

Plain canvas 2D and the Web Audio API. Every tree, fern, landmark, foxglove and the den are procedurally drawn once into offscreen canvases at load, then trimmed to their alpha bounds and blitted. Woods are generated with a jittered grid, a Kruskal minimum spanning tree plus extra loop edges, and Dijkstra to choose a start node at the target path length — so the wood is always connected and the den is always reachable. The map is a separate ink-on-aged-paper rendering cut to the trail's bounding box.

Audio is a brown-noise wind bed, FM-free sine voices through a generated-impulse convolution reverb, a pentatonic pad whose density tracks the fog, and a vibrato owl hoot panned toward the den.

The renderer only draws what the circle of sight can reach: the ground blit, sprite culling and the fog itself are all clipped to a quantised box around the fox, and the fog disc is cached until its radius changes. That took the frame from 216 ms to 27 ms in software-rendered headless Chromium.

Sharpness and speed on high-density phones use four stacked canvases. The wood, fog and glows are capped at 2× (a soft painted texture and a gradient) and redrawn each frame of play. The fox has her own small canvas at full density (up to 3×), held at her spot on the glass. The map has its own full-density canvas, repainted about ten times a second, or every frame while a sniff or landmark ring is animating. The top canvas (titles, cards, toasts) is full density and during play is only touched while a toast is up. Sprites are baked at the density they are shown at. Behind titles and cards the wood is painted once and left. Measured in headless Chromium (render + flush, median / p90): 393×852 @3× ≈ 15 / 18 ms, 430×932 @3× ≈ 10 / 15 ms, 852×393 @3× ≈ 9 / 11 ms, 1920×1080 ≈ 13 / 15 ms, 1280×800 ≈ 6 / 7 ms; requestAnimationFrame median 16.7 ms on all of them. On a big screen the canvas chrome and the HTML HUD scale up together (×1.35 at 1920×1080). The fox is always drawn last and anything that would cover her fades out, so she can never be lost behind a canopy.

`window.__FG` exposes the game state for debugging.

---

## Goose Down

A push-your-luck game for roughly ages 7–10. Open `goose-down/index.html` — no runtime dependencies, works offline.

**Play:** tap a pillow on the washing line to drop it on the pile · tap the goose (or anywhere low on the screen) to tuck the
pile into bed · `←` `→` take the left or right pillow · `↓` tuck in · `Space` start and play again · `Q` grown-ups menu ·
`H` back to all games.

A sleepy plush goose sits in an attic at night under a washing line of pillows. Every pillow piled on her back makes the pile
worth more and wobblier; every few seconds she yawns, and a big yawn can topple it. Tucking the pile into the basket bed banks
its points for good. One round is 90 seconds, and **the moon crossing the round window is the clock**.

### The decision the whole game rests on

**One more pillow, or tuck in now?** A pile of *n* pillows is worth `n(n+1)/2`, multiplied by one extra for every star cushion
and two for every moon cushion, so tall piles are worth far more than short ones — and tall piles are exactly the ones that fall.
Three things make it a real decision rather than a reflex:

- **The rings.** Above the pile a badge shows its pot and up to three rings: how big a yawn it can take. When she yawns, a row
  of puffs appears under the rings straight away — one per breath — so the yawn's size is never a surprise. Each breath uses up the
  ring above its puff. A puff with no ring above it is red, the pile trembles and coral ripples circle the goose: tuck in before
  that breath. Breaths come 0.85 s apart, and while she yawns the line waits (taps on a pillow just make it wiggle), so the only
  choices are tuck in or ride it out. A pillow that would leave no rings at all topples the pile as it lands — "I got greedy",
  never "that was unfair".
- **The pillows differ in kind.** A cushion is ordinary. A bolster is wide and low: a steady base, worth nothing extra. Star and
  moon cushions multiply the score but are narrow, so they are a weak point anywhere except the top. Only two pillows are in
  reach and the next one waits off-screen, so nothing on the line is half-shown and out of reach; a tap takes a pillow only if it
  lands on it. The line moves on by itself, so waiting costs a pillow.
- **The yawns change through the round.** The odds of a big yawn are fixed per phase and the same every round, so a child who
  plays a few rounds learns that early yawns are small and bedtime yawns are big.

Stability is plain arithmetic, so it can be explained to a grown-up: each layer's stress is the height of everything above it
divided by its own width; the pile's worst layer decides its rings (3 at stress ≤ 1.30, 2 at ≤ 2.05, 1 at ≤ 2.90). A topple
breaks the pile at that weakest layer: what is above it falls, the weak pillow and everything under it stay.

### The shape of a round

| Time | What happens |
| --- | --- |
| 0–14 s | Cushions and bolsters only, no yawns. The first yawn, at 14 s, is always a single ring. |
| 14–30 s | Star cushions appear (never two before 20 s). Yawns about every 8 s, one or two rings. |
| 30–55 s | Yawns about every 6 s, up to three rings. The line speeds up. |
| 55–65 s | **The lull.** No yawns and more bolsters: a safe window to build something big. |
| 65–80 s | Yawns about every 5 s, mostly two or three rings. |
| 80–90 s | Bedtime: moon cushions (×3) arrive and the yawns come every 3.5 s. At 90 s whatever is still standing is tucked in for free. |

Offers come from a seeded, shuffled bag per phase, with two fairness rules: never two stars in the first 20 seconds, and never
six pillows in a row without a bolster.

### The decision is checked, not hoped for

The simulation is pure and seeded, and `?test=1` plays a few thousand rounds with bots before printing PASS/FAIL. The bots
include every fixed rule a child might settle into — tuck at 3, 4, 5, 6, 7 or 9 pillows, tuck at every yawn, never tuck — and
a careful player who reads the rings. Over 240 seeds the careful player banks about **677** a round against **409** for the best
fixed rule (tuck at five), **331** for tucking at every yawn, **164** for mashing and **53** for never tucking. A player who only
reads the badge (tuck at one ring, tuck 0.8 s after a red puff) banks about **596** and never loses a pile to a yawn; one who
takes 1.6 s to react still does. The same tests
check that banked points never go down, that a topple keeps the weak layer and everything under it, that tucking in before the
fatal ring is always safe, and the fairness and timing rules above.

The first script in the page is pure, so the tests also run under node:

```
node -e "const h=require('fs').readFileSync('goose-down/index.html','utf8');const s=h.split('<script id=\"sim\">')[1].split('</script>')[0];const m={exports:{}};new Function('module','location','document',s)(m,{search:''});const r=m.exports.runTests();r.out.forEach(t=>console.log(t.ok?'PASS':'FAIL',t.name,t.detail));console.log(r.pass+' passed, '+r.fail+' failed')"
```

### No failure state

No "Game Over", no lives, no failure sound. A topple costs the pillows that fell, nothing else — the score in bed is never
touched. Her eyes pop open for a moment (the only time they ever do), she gives one small honk, a few feathers drift down, and
she goes back to dozing. The end card leads with a drawing of the round's best pile, then one honest line picked from what
actually happened ("A star low in the pile is a weak spot. Stars are safest on top.").

### Built with

**Art direction: a hand-stitched felt nursery at bedtime.** Everything soft is wool felt — a fibre texture baked once and laid
over the walls, pillows, goose and badge — and seams are cream running stitches (wall panels, the window ring, her sewn-on wing
and belly seam, the badge, the buttons). An embroidery hoop with a cross-stitched moon hangs on the wall. Coral thread marks the
one thing to tap when it matters: the red puff, and the ripples around the goose.

Plain canvas 2D and the Web Audio API. The attic — sloped beams, the round window with its night wood, floorboards, braided rug,
shelf and lamplight — is baked once per resize. Each pillow kind and pattern is drawn once into a sprite (patterned fabric,
light from the top left, a warm rim from the lantern, a stitched seam, tassels on the star and moon cushions) and blitted. The
goose is drawn live into her own small canvas every frame — body, neck and head filled as one silhouette, then shaded with
`source-atop` so she reads as a single soft plush — with a beak that opens on a hinge for the yawn, the plush's embroidered
closed eyes, and breathing that scales her about the floor line. The pile sways on a damped spring kicked by landings and yawn
rings, more as it nears its limit, and the weakest pillow jiggles and is outlined while a yawn could break it. The end card
restarts only from its **Play again** button (or `Space`), so a stray tap after the bell can't start a new round.

Audio is a slow music box in C major pentatonic, a soft "pff" for every landing that climbs a step per layer, breathy filtered
noise for each yawn ring, a warm chord when the pile is tucked in, and a bell at the end. `prefers-reduced-motion` keeps the
sway small and drops the feathers and motes.

`window.__GD` exposes the game state for debugging.

## Shadowstep Tower

> Not on the picker any more — reachable by link only: `shadowstep-tower/index.html`. Bell Hop took its slot.


Wick the dormouse rides the shadows of a key, spoon, spool, comb, scissors and teacup to ring the morning bell.
A brass lantern slides along a visible rail below the footlight deck, projecting **true straight-line beams** through large front, medium middle, and small back brass props onto the backlit paper sky.
Each of the four floors escalates the physical theatre stage: Floor 1 introduces the **Brass Cradle** rail (2 props), Floor 2 tilts the rail into a **Curved Ramp** (3 props), Floor 3 clamps a **Cut-Paper Shutter** over one wing of a **Hill or Cradle** rail, and Floor 4 hangs **Twin Chimes** in the Grand Belfry where only one prop's sweep connects both notes.
At each crossing, **tap a brass prop** (the props breathe until one is picked; or **Arrow keys + Space/Enter**, or **1–3**) and Wick hops onto its shadow. A dotted trail then shows everywhere that shadow can carry her; if it misses the chime the game says so at once and the other props glow. **Slide the lantern** (drag the lantern or rail, or hold **Left/Right**) to ring the golden chime(s); the perch and a glowing dot on the rail then light up, and letting go there steps Wick across (**Space/Enter**, the perch, or **Step across** also work).
Crossing always needs the chime, so a wrong guess is fixed by **trying another prop** (tap it, **↩ Try another prop**, or **Esc / 1–3**) and never skips the puzzle or strands Wick; first-try reads earn a ringed gold pip. Every climb composes its own morning-bell melody from the chimes' heights and tower key, playable on the animated Dawn Belfry bell at the end.
**Q** opens the grown-ups menu (including sound, restart floor, and new tower); **H** returns to the picker.

The art takes its cues from *Scherenschnitt* (scissor-cut paper): pierced ink silhouettes, joint pins, layers of translucent paper and one vermilion scarf. It draws Wick from its own local `wick.svg` (Bell Hop keeps a copy, which the picker now uses); there are no generated paintings or remote art assets.
Open `shadowstep-tower/index.html?test=1` to exercise the straight-line optical projection, non-softlock crossings, that a wrong prop can never cross, kind recovery, replay variety, and classifier resistance across 256 seeded towers (or pass `?seed=N` to replay a specific tower).
