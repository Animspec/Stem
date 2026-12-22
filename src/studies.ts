import type { AnimSpec } from "animspec";
import ember from "./studies/ember.json" with { type: "json" };
import clover from "./studies/clover.json" with { type: "json" };
import lumi from "./studies/lumi.json" with { type: "json" };

export const studies = [
  {
    name: "Ember",
    id: "ember",
    image: "studies/ember.png",
    spec: ember as AnimSpec,
    subject: "Tail lag",
    watch: "Watch the tip of the tail. It follows the base 0.15 seconds later.",
  },
  {
    name: "Clover",
    id: "clover",
    image: "studies/clover.png",
    spec: clover as AnimSpec,
    subject: "Linked bones",
    watch:
      "Follow the stem as it leans. It carries the flower and leaf while the pot stays still.",
  },
  {
    name: "Lumi",
    id: "lumi",
    image: "studies/lumi.png",
    spec: lumi as AnimSpec,
    subject: "Stretch and sway",
    watch:
      "Count the pulses. The bell stretches twice while the ribbons float through one loop.",
  },
] satisfies {
  name: string;
  id: string;
  image: string;
  spec: AnimSpec;
  subject: string;
  watch: string;
}[];

// Reproduce the field guide's inputs, including Ember's 150 ms delay.
export function studyFrame(index: number) {
  const t = index / 30;
  const wave = (u: number) => 0.5 + 0.5 * Math.sin(Math.PI * u);
  const values = Float64Array.of(wave(t), wave(t - 0.15));
  return { index, t, values, spectrum: values, amplitude: 0.5, energy: 0.5 };
}
