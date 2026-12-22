import { drawSpec, registerPlugin, type AnimSpec } from "animspec";
import puppet from "@animspec/puppet";
import {
  parseBones,
  type Bone,
} from "../node_modules/@animspec/puppet/dist/bones.js";
import {
  buildRig,
  boneTransforms,
} from "../node_modules/@animspec/puppet/dist/skin.js";
import initial from "./initial.json" with { type: "json" };
import { frameAt } from "../template/motion.mjs";
registerPlugin(puppet);
export type { Bone };
export type Work = {
  sample: boolean;
  image: HTMLImageElement;
  bytes: Uint8Array;
  digest: string;
  bones: Bone[];
  active: number;
  angle: number;
  period: number;
  lag: number;
};
export async function load(
  bytes: Uint8Array<ArrayBuffer>,
  sample = false,
): Promise<Work> {
  const url = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  if (sample && digest !== initial.assets.pip.sha256)
    throw Error("Pip’s drawing has changed.");
  return {
    image,
    bytes,
    digest,
    sample,
    bones: sample ? parseBones(initial.layers[0].bones) : [],
    active: sample ? 4 : -1,
    angle: sample ? 14 : 12,
    period: 30,
    lag: sample ? 3 : 0,
  };
}
export function build(w: Work) {
  const bones = w.bones
    .map((b) =>
      [
        b.name,
        b.x0,
        b.y0,
        b.x1,
        b.y1,
        b.radius,
        w.bones[b.parent]?.name ?? "-",
      ].join(" "),
    )
    .join(";");
  const bind: Record<string, { from: string; out: number[] }> = {};
  const add = (index: number, band: number, degrees: number) =>
    (bind["r" + index] = { from: "band:" + band, out: [-degrees, degrees] });
  if (w.sample) {
    add(1, 2, 3);
    add(3, 0, 6);
    add(4, 1, w.angle);
  } else if (w.active >= 0) {
    const parent = w.bones[w.active].parent;
    if (parent >= 0) add(parent, 0, Math.round(w.angle / 2));
    add(w.active, parent >= 0 ? 1 : 0, w.angle);
  }
  const spec: AnimSpec = {
    background: "white",
    plugins: initial.plugins,
    assets: {
      art: { width: w.image.width, height: w.image.height, sha256: w.digest },
    },
    layers: [
      {
        type: "ext:puppet/mesh",
        asset: "art",
        size: 1,
        x: 0.5,
        y: 0.5,
        cols: 24,
        rows: 33,
        colour: "asset",
        drive: "none",
        bones,
        bind,
      },
    ],
  };
  return { spec, bind, bones };
}
export function pose(w: Work, frame: number) {
  const f = frameAt(frame, w),
    { spec, bind, bones } = build(w);
  const aspect = w.image.width / w.image.height;
  const transforms = boneTransforms(
    buildRig(bones, w.bones, 24, 33, aspect),
    (i) => {
      const setting = bind["r" + i];
      if (!setting) return 0;
      const [lo, hi] = setting.out;
      return lo + (hi - lo) * f.values[Number(setting.from.slice(5))];
    },
    () => 0,
  );
  const joints = w.bones.map((b, i) => {
    const [a, s, c, d, x, y] = transforms[i];
    const pt = (u: number, v: number) => [
      (a * u * aspect + c * v + x) / aspect,
      s * u * aspect + d * v + y,
    ];
    return [pt(b.x0, b.y0), pt(b.x1, b.y1)];
  });
  return {
    joints,
    draw(canvas: HTMLCanvasElement) {
      drawSpec(
        canvas.getContext("2d") as unknown as Parameters<typeof drawSpec>[0],
        canvas,
        f,
        spec,
        {
          creative: true,
          seed: 27,
          reducedFlicker: true,
          assets: { art: w.image },
          onLayerError(_, e) {
            throw e;
          },
        },
      );
    },
  };
}
