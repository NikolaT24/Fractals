import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

function load(page, reducedMotion = false) {
  const html = readFileSync(new URL(page, import.meta.url), "utf8");
  const controls = {};
  for (const [, id, attrs] of html.matchAll(/id="([^"]+)"([^>]*)>/g)) {
    controls[id] = {
      value: attrs.match(/value="([^"]+)"/)?.[1],
      addEventListener(type, handler) { this[type] = handler; },
    };
  }
  const gradient = () => ({ addColorStop() {} });
  const ctx = { createLinearGradient: gradient, createRadialGradient: gradient };
  for (const name of ["setTransform", "clearRect", "fillRect", "beginPath", "arc", "fill",
    "save", "translate", "rotate", "scale", "moveTo", "lineTo", "stroke", "restore",
    "quadraticCurveTo", "ellipse"]) {
    ctx[name] = (...args) => assert.ok(args.every(Number.isFinite), name);
  }
  controls.fractalCanvas.getContext = () => ctx;
  controls.fractalCanvas.getBoundingClientRect = () => ({ width: 280, height: 540 });
  const motion = {
    matches: reducedMotion,
    addEventListener(type, handler) { this[type] = handler; },
    set(matches) {
      this.matches = matches;
      this.change?.({ matches });
    },
  };
  const frames = [];
  let now = 0;
  const env = {
    document: { getElementById: id => controls[id] },
    window: { addEventListener() {}, matchMedia: () => motion },
    performance: { now: () => now },
    requestAnimationFrame: callback => frames.push(callback),
  };
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], env);
  function tick() {
    assert.equal(frames.length, 1, "expected exactly one scheduled frame");
    now += 50;
    frames.shift()(now);
  }
  tick();
  return { controls, frames, tick, motion, makeTree: env.makeTree };
}

test("each level preserves the trunk area and the canopy fits its bounds", () => {
  const { makeTree } = load("Pythagoras-tree.html");
  for (const angle of [15, 30, 45, 60, 75]) {
    for (const depth of [1, 2, 6, 9, 11]) {
      const { bounds, squares } = makeTree(depth, angle * Math.PI / 180);
      assert.equal(squares.length, 2 ** depth - 1);
      const areas = Array(depth).fill(0);
      for (const { x, y, size, rotation, level } of squares) {
        areas[level] += size ** 2;
        const dx = size * Math.cos(rotation), dy = size * Math.sin(rotation);
        for (const [px, py] of [[x, y], [x + dx, y + dy], [x + dy, y - dx], [x + dx + dy, y + dy - dx]]) {
          assert.ok(px >= bounds.left - 1e-10 && px <= bounds.right + 1e-10);
          assert.ok(py >= bounds.top - 1e-10 && py <= bounds.bottom + 1e-10);
        }
      }
      areas.forEach(area => assert.ok(Math.abs(area - 1) < 1e-10));
    }
  }
});

test("scrubbing backward pauses the fern and Play resumes at the selected stage", () => {
  const { controls, frames, tick } = load("Fern-Development.html");
  for (let i = 0; i < 80; i++) tick();
  assert.equal(controls.growthVal.textContent, "28%");
  controls.growth.value = 10;
  controls.growth.input();
  tick();
  assert.equal(controls.growthVal.textContent, "10%");
  assert.equal(frames.length, 0);
  controls.playBtn.click();
  for (let i = 0; i < 21; i++) tick();
  assert.equal(controls.growthVal.textContent, "17%");
  controls.resetBtn.click();
  tick();
  assert.equal(controls.growthVal.textContent, "0%");
});

test("reduced motion starts at full growth and replay is opt-in", () => {
  const { controls, frames, tick } = load("Fern-Development.html", true);
  assert.equal(controls.growthVal.textContent, "100%");
  assert.equal(frames.length, 0);
  controls.playBtn.click();
  tick();
  assert.equal(controls.growthVal.textContent, "0%");
  assert.equal(frames.length, 1);
});

test("enabling reduced motion pauses a running fern until the viewer resumes", () => {
  const { controls, frames, tick, motion } = load("Fern-Development.html");
  for (let i = 0; i < 20; i++) tick();
  const stage = controls.growthVal.textContent;
  motion.set(true);
  tick();
  assert.equal(controls.growthVal.textContent, stage);
  assert.equal(controls.stateVal.textContent, "Paused");
  assert.equal(controls.playBtn.textContent, "Play");
  assert.equal(frames.length, 0);

  motion.set(false);
  assert.equal(frames.length, 0);
  controls.playBtn.click();
  tick();
  assert.equal(controls.growthVal.textContent, stage);
  assert.equal(controls.stateVal.textContent, "Playing");
  assert.equal(frames.length, 1);
});
