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

import { createCanvas, loadImage } from "@napi-rs/canvas";
import { drawSpec } from "animspec";
import { studies, studyFrame } from "../src/studies.ts";
test("gallery assets match their instructions, move, and loop", async () => {
  for (const s of studies) {
    const bytes = readFileSync("public/" + s.image);
    const image = await loadImage(bytes);
    const asset = s.spec.assets![s.id];
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      asset.sha256,
    );
    const { spec, valid, dropped, errors } = validateAnimSpec(s.spec);
    assert.ok(valid && spec, s.name);
    assert.deepEqual(errors, []);
    assert.deepEqual(dropped, []);
    const canvas = createCanvas(288, 336);
    const render = (n: number) => {
      drawSpec(canvas.getContext("2d"), canvas, studyFrame(n), spec, {
        seed: 27,
        creative: true,
        reducedFlicker: true,
        assets: { [s.id]: image },
        onLayerError: (_, e) => {
          throw e;
        },
      });
      return canvas.toBuffer("image/png");
    };
    const start = render(0);
    assert.ok(!start.equals(render(15)), s.name + " should move");
    assert.ok(start.equals(render(120)), s.name + " should loop");
  }
});
test("Pip poster matches the exported first frame", async () => {
  const bytes = readFileSync("src/pip.png");
  const image = await loadImage(bytes);
  const { spec } = build({
    image,
    bytes,
    digest: initial.assets.pip.sha256,
    sample: true,
    active: 4,
    bones: parseBones(initial.layers[0].bones),
    angle: 14,
    period: 30,
    lag: 3,
  });
  const canvas = createCanvas(600, 700);
  const ctx = canvas.getContext("2d");
  drawSpec(ctx, canvas, frameAt(0, { period: 30, lag: 3 }), spec, {
    creative: true,
    seed: 27,
    reducedFlicker: true,
    assets: { art: image },
    onLayerError: (_, e) => {
      throw e;
    },
  });
  const poster = await loadImage(readFileSync("public/pip-first.png"));
  const expected = createCanvas(600, 700).getContext("2d");
  expected.drawImage(poster, 0, 0);
  assert.ok(
    Buffer.from(ctx.getImageData(0, 0, 600, 700).data).equals(
      Buffer.from(expected.getImageData(0, 0, 600, 700).data),
    ),
  );
});

import { contributionPrompt, handoff } from "../src/contribution.ts";
test("the reusable AI prompt starts blank and labels self-reported checks", () => {
  const blank = contributionPrompt();
  assert.equal(blank.match(/^- \[ \]/gm)?.length, handoff.length);
  const selected = contributionPrompt(new Set([1, 3]), "A lighthouse nods.");
  assert.ok(selected.includes("A lighthouse nods."));
  assert.ok(selected.includes("my own report"));
  assert.ok(!blank.includes("A lighthouse nods."));
  for (const [i, item] of handoff.entries())
    assert.ok(selected.includes("- [" + (i % 2 ? "x" : " ") + "] " + item));
  assert.equal(contributionPrompt(), blank);
});
