# Fractals on Canvas

Two interactive studies of recursion in JavaScript. The Pythagoras tree shows how a square’s area splits between branches. The fern animates smaller copies of a leaflet as the stem uncoils.

Download either HTML file and open it in a browser. Each page includes its own JavaScript and CSS and runs offline.

## [Pythagoras tree](Pythagoras-tree.html)

Set **Depth** to 2, then vary **Angle**. The first pair of squares changes size while their combined area stays constant.

| Angle | Left child’s share of the parent area | Right child’s share |
| --- | ---: | ---: |
| 30° | 75% | 25% |
| 45° | 50% | 50% |
| 60° | 25% | 75% |

If the parent square has side length **s** and the branch angle is **θ**, the two children have side lengths **s cos θ** and **s sin θ**. Their areas add up to the parent’s area.

> **(s cos θ)² + (s sin θ)² = s²**

Every complete level therefore has the same total area when each square is counted separately.

At depth **d**, `makeTree` generates **2ᵈ − 1** squares. The renderer measures the canopy before applying **Scale** and skips squares with sides shorter than 0.7 pixels.

## [Unfurling fern](Fern-Development.html)

Drag **Growth** to 20% to pause. Change **Initial curl**, then select **Play** to watch the leaflets open from the base toward the tip. **Restart** keeps your settings. With reduced motion enabled, the fern opens at full growth and **Replay** starts the animation.

The stem gradually changes from a spiral to a gently curved line. Each leaflet follows the local tangent and branches into two smaller copies, up to three levels deep. **Leaflets** controls how many attach directly to the stem.

## Tests

Run with Node.js 20 or later from the repository root. No packages are required.

```sh
node --test fractals.test.mjs
```

[The tests](fractals.test.mjs) run both page scripts with a simulated canvas and clock. They check square counts, area and bounds across 25 depth and angle combinations, then exercise the fern’s pause, resume, restart and reduced-motion behavior.
