// Run: node --test lib/deadline-sim.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {
  initialSim,
  isRunning,
  sendAlert,
  step,
  toggle,
} from "./deadline-sim.ts";

const PARTS = ["sweeper", "dispatcher", "primary", "fallback"];

test("with everything up, the alert is delivered and nobody is paged", () => {
  let s = sendAlert(initialSim);
  while (isRunning(s)) s = step(s);
  assert.equal(s.status, "delivered");
  assert.deepEqual(s.pages, []);
});

test("whatever is killed, and whenever, a miss is never silent", () => {
  for (let mask = 0; mask < 16; mask++)
    for (let killAt = 0; killAt < 12; killAt++) {
      let s = sendAlert(initialSim);
      let steps = 0;
      for (; steps < 40 && (isRunning(s) || steps <= killAt); steps++) {
        if (steps === killAt)
          PARTS.forEach((p, i) => mask & (1 << i) && (s = toggle(s, p)));
        s = step(s);
      }
      const at = `mask ${mask}, killed at step ${killAt}`;
      assert.ok(steps < 40, `never settles: ${at}`);
      assert.ok(s.status === "delivered" || s.pages.length > 0, at);
    }
});

test("restarting a dead dispatcher delivers the waiting alert", () => {
  let s = toggle(sendAlert(initialSim), "dispatcher");
  while (isRunning(s)) s = step(s);
  assert.equal(s.status, "pending");
  assert.ok(s.pages.length > 0);
  s = toggle(s, "dispatcher");
  for (let i = 0; i < 20 && isRunning(s); i++) s = step(s);
  assert.equal(s.status, "delivered");
});
