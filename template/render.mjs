// Run inside your extracted project folder with npm start.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { drawSpec, registerPlugin, validateAnimSpec } from "animspec";
import puppet from "@animspec/puppet";
import { frameAt } from "./motion.mjs";

registerPlugin(puppet);
const settings = JSON.parse(readFileSync("timing.json", "utf8"));
if (
  ![15, 30, 60, 120].includes(settings.period) ||
  !Number.isInteger(settings.lag) ||
  settings.lag < 0 ||
  settings.lag > 12
)
  throw Error(
    "Use a period of 15, 30, 60 or 120 frames and a lag of 0–12 frames.",
  );
const art = readFileSync("art.png");
const image = await loadImage(art);
const input = JSON.parse(readFileSync("wave.json", "utf8"));
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const asset = input.assets.art;
if (
  hash(art) !== asset.sha256 ||
  image.width !== asset.width ||
  image.height !== asset.height
)
  throw Error(
    "The artwork does not match wave.json. Extract the matching files from your ZIP.",
  );
const { valid, spec, errors, dropped } = validateAnimSpec(input);
if (!valid || errors.length || dropped.length)
  throw Error(JSON.stringify({ errors, dropped }));
const dims = {
  width: 2 * Math.round((350 * image.width) / image.height),
  height: 700,
};
if (dims.width < 2 || dims.width > 4096)
  throw Error("Choose a less extreme image shape.");
const ctx = createCanvas(dims.width, dims.height).getContext("2d");
function render(index) {
  drawSpec(ctx, dims, frameAt(index, settings), spec, {
    creative: true,
    seed: 27,
    reducedFlicker: true,
    assets: { art: image },
    onLayerError: (_, err) => {
      throw err;
    },
  });
  return ctx.canvas.toBuffer("image/png");
}
mkdirSync("frames", { recursive: true });
const first = render(0);
if (!first.equals(render(0))) throw Error("Frame 0 changed when repeated.");
if (!first.equals(render(120))) throw Error("Loop failed. Check the period.");
console.log("PASS: frame 0 matches a repeat and frame 120.");
let moved = false;
const checksums = [];
for (let i = 0; i < 120; i++) {
  const bytes = render(i);
  const file = "frames/" + String(i).padStart(3, "0") + ".png";
  writeFileSync(file, bytes);
  checksums.push(hash(bytes) + "  " + file);
  if (!first.equals(bytes)) moved = true;
}
writeFileSync("checksums.txt", checksums.join("\n") + "\n");
console.log("120 frames ready. At 30 fps that makes 4 seconds.");
if (!moved)
  console.warn("All frames look the same. Check the hinge, angle and radius.");
