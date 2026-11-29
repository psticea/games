# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Children of roughly 5–10, playing on a grown-up's phone in a browser or from a home-screen icon, usually handed the phone for a few minutes (waiting rooms, car journeys, the end of a day). A grown-up is nearby: they open the site, hand it over, and sometimes step into a per-game "grown-ups menu" to change sound or round length. Some play on a desktop with arrow keys.

*(Audience age and usage scene inferred from the games' copy, reading level, and controls; confirmed by the user's brief that the home page must appeal to "kids and adults".)*

## Product Purpose

Six small, complete browser games, each practising one thinking skill in a short round or an untimed climb. Success is a child choosing a game unaided and playing it straight away; and a grown-up feeling the whole thing is safe and unhurried.

## Positioning

Each game offers practice with **no way to lose**: Ducks in a Row — route planning; Owlet Grove — timing; Beacon Bridge — mental rotation; Foxglove Trail — map reading; Goose Down — judging risk (push your luck); Bell Hop — judging a leap (how angle and strength shape a jump's arc). No accounts, no ads, no purchases, no streaks, no score-chasing loops.

## Operating Context

Opened from a phone browser or added to the home screen, then played full screen in one hand. The whole site is: pick a game → play a round → go home or open the grown-ups menu. Each game asks for full screen on the first tap. Phones are the primary device; a desktop keyboard path exists and must keep working.

## Capabilities and Constraints

- Static site on GitHub Pages. No build step, no framework, no bundler, no dependencies.
- Each game renders to `<canvas>` from an HTML entry point with inline CSS and JS, except Bell Hop, which splits into `index.html`, `style.css` and three classic scripts (`sim.js`, `art.js`, `game.js`, not modules, so it still opens from `file://`) sharing one global. Bell Hop's local SVG dormouse is also used by the picker.
- The home page is a plain `index.html` with inline SVG art for each game.
- Fonts come from Google Fonts (Baloo 2, Nunito); network is otherwise unused.
- Persistence is `localStorage` only (best score, sound, settings).
- **The home page must fit one screen with no scrolling, with one card per game.**
- Tap targets are finger-sized; a home button and a grown-ups button are visible in every game.

## Brand Commitments

The six games have their own illustrated cast: the mother duck and her ducklings, the owlet, the reindeer and the beacon, the trail fox, the sleepy plush goose, and Wick the paper-cut dormouse (now in Bell Hop). The voice is warm, plain and unhurried, and speaks to a child without baby-talk. Starfall Meadow (and its fox cub Pip) and Shadowstep Tower are no longer on the picker but remain playable by link, so their art is preserved rather than retired.

## Evidence on Hand

All six picker games exist and are playable in this repository, alongside three delisted ones (Comet Catch, Starfall Meadow, Shadowstep Tower) that remain reachable by link. Each has bespoke SVG key art on the home page and a canvas-drawn world inside. There are no testimonials, download counts, reviews, or usage numbers, and none may be invented.

## Product Principles

1. **A child must be able to start without reading.** Pictures and characters carry the choice; words confirm it.
2. **No losing, no punishment, no pressure.** Rounds end kindly.
3. **A grown-up stays in control.** Settings and the way out are always one tap away.
4. **Nothing extractive.** No accounts, no ads, no purchases, no streak mechanics.
5. **One screen, one hand, one tap to play.**

## Accessibility & Inclusion

Pre- and early-readers must be able to navigate by picture alone. Tap targets are at least 44px. Motion respects `prefers-reduced-motion`. The desktop keyboard path (arrow keys, Enter, Q, H) must keep working.
