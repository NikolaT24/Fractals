# Fractals on Canvas

Download the HTML files and open them in a browser. Each page contains its own CSS and JavaScript and runs offline.

## [Pythagoras tree](Pythagoras-tree.html)

Set **Depth** to 2 and **Angle** to 45°. Each child square covers half the area of its parent. At a different angle θ, their side lengths are s cos θ and s sin θ, so their areas still sum to s².

At depth d the tree contains 2ᵈ − 1 squares. The drawing fits the full canopy to the canvas before applying the **Scale** percentage. It skips squares smaller than 0.7 pixels.

## [Unfurling fern](Fern-Development.html)

Drag **Growth** to pause at a particular stage. At 20%, adjust **Initial curl** to see how the stem coils. Press **Play** to watch the leaflets open or **Restart** to start over with the same settings.

The stem blends a spiral into a curved line. Each leaflet sprouts two smaller copies of itself. Browsers set to reduce motion start with the fully open fern.

## Tests

Run `node --test fractals.test.mjs` from the repository root with Node.js 20 or later. The tests execute both pages’ scripts with a simulated canvas and clock. They check the tree’s area and bounds across 25 depth and angle combinations, then exercise fern playback and reduced motion.
