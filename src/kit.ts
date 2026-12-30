import { zipSync, strToU8 } from "fflate";
import { build, type Work } from "./rig";
import { contributionPrompt } from "./contribution";
import pkg from "../template/package.json?raw";
import lock from "../template/package-lock.json?raw";
import render from "../template/render.mjs?raw";
import generator from "../template/motion.mjs?raw";
import license from "../LICENSE?raw";
import notice from "../NOTICE?raw";
import readme from "../template/README.md?raw";
export const command =
  "ffmpeg -framerate 30 -i frames/%03d.png -frames:v 120 -c:v libx264 -pix_fmt yuv420p -movflags +faststart wave.mp4";
export function save(file: string, bytes: Uint8Array | string) {
  const url = URL.createObjectURL(
    new Blob([typeof bytes === "string" ? bytes : new Uint8Array(bytes)]),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function notes(w: Work) {
  return [
    "My motion lab",
    "Drawing — " + (w.sample ? "Pip" : "My PNG"),
    "Moving bone — " + (w.bones[w.active]?.name ?? "None yet"),
    "Swing — ±" + w.angle + "°",
    "Radius — " +
      Math.round((w.bones[w.active]?.radius || 0) * 1000) / 10 +
      "% of picture height",
    "Period — " + w.period + " frames (" + 120 / w.period + " cycles per loop)",
    "Lag — " + w.lag + " frames",
    "",
    "I changed ...",
    "I predicted ...",
    "I noticed ...",
    "My next experiment ...",
  ].join("\n");
}
export function bundle(w: Work, description: string) {
  const { spec, bones } = build(w);
  const text = (data: unknown) => strToU8(JSON.stringify(data, null, 2) + "\n");
  const credit = w.sample
    ? "Pip by AnimSpec, from the [Character Field Guide](https://animspec.github.io/character-guide/licensing.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted for the STEM wave exercise. Keep this credit and describe your changes. Use your own artwork for a new gallery proposal."
    : "Creator or team alias — ...\nSources, tools and collaborators — ...\nPermissions for display, changes and redistribution — ...\nLicense for artwork and code — ...";
  const md =
    "# " +
    (w.sample ? "Pip" : "My character") +
    "\n\n" +
    (description || "What happened? What moves and what stays still? ...") +
    "\n\n" +
    credit +
    "\n\n## Rig\n\n" +
    w.image.width +
    " × " +
    w.image.height +
    " px. Art digest and angle ranges are in wave.json.\n\n```\n" +
    bones.split(";").join("\n") +
    "\n```\n\n" +
    notes(w) +
    "\n\nKnown limits or distortions — ...\nSee README.md for the render settings and commands. Add wave.mp4 after rendering.\n";
  return zipSync(
    {
      "art.png": w.bytes,
      "wave.json": text(spec),
      "timing.json": text({ period: w.period, lag: w.lag }),
      "motion.mjs": strToU8(generator),
      "render.mjs": strToU8(render),
      "package.json": strToU8(pkg),
      "package-lock.json": strToU8(lock),
      "LICENSE": strToU8(license),
      "NOTICE": strToU8(notice),
      "README.md": strToU8(readme),
      "CHARACTER.md": strToU8(md),
      "AI-PROMPT.txt": strToU8(contributionPrompt()),
    },
    { level: 5 },
  );
}
