import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { validateAnimSpec } from "animspec";
import { parseBones } from "../node_modules/@animspec/puppet/dist/bones.js";
import { build, pose } from "../src/rig.ts";
import { frameAt } from "../template/motion.mjs";
import initial from "../src/initial.json" with { type: "json" };
test("Pip asset and exported rig", () => {
  const bytes = readFileSync("src/pip.png");
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    initial.assets.pip.sha256,
  );
  const w = {
    sample: true,
    image: initial.assets.pip,
    bytes,
    digest: initial.assets.pip.sha256,
    bones: parseBones(initial.layers[0].bones),
    angle: 14,
    period: 30,
    lag: 3,
    active: 4,
  };
  assert.equal(w.bones.length, 6);
  const { spec } = build(w);
  const result = validateAnimSpec(spec);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.dropped, []);
  assert.deepEqual(pose(w, 0).joints, pose(w, 120).joints);
  assert.notDeepEqual(pose(w, 0).joints[4], pose(w, 8).joints[4]);
  assert.deepEqual(pose(w, 0).joints[5], pose(w, 8).joints[5]);
});
test("every available period and lag closes on frame 120", () => {
  for (const period of [15, 30, 60, 120])
    for (let lag = 0; lag <= 12; lag++) {
      const cfg = { period, lag };
      assert.deepEqual(frameAt(0, cfg).values, frameAt(120, cfg).values);
      assert.equal(
        frameAt(15, cfg).values[0],
        frameAt(15 + lag, cfg).values[1],
      );
    }
});
