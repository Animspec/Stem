import {
  createElement,
  BookOpen,
  PencilRuler,
  Clapperboard,
  Users,
  GraduationCap,
  Flag,
  Download,
  Bone,
  RotateCcw,
  ArrowUpRight,
  X,
  Play,
  Pause,
  ArrowRight,
  ArrowLeft,
  Lightbulb,
  FileCode2,
  ChevronDown,
  ImagePlus,
  Undo2,
  Copy,
  Check,
  FolderDown,
  Terminal,
  Film,
  Sparkles,
  Timer,
  TriangleRight,
  NotebookPen,
  ExternalLink,
  ScanLine,
  DraftingCompass,
  MoveDiagonal,
  TimerReset,
  Activity,
} from "lucide";
const icons = {
  learn: BookOpen,
  make: PencilRuler,
  render: Clapperboard,
  contribute: Users,
  teacher: GraduationCap,
  flag: Flag,
  download: Download,
  bone: Bone,
  reset: RotateCcw,
  link: ArrowUpRight,
  close: X,
  play: Play,
  pause: Pause,
  next: ArrowRight,
  back: ArrowLeft,
  tip: Lightbulb,
  code: FileCode2,
  down: ChevronDown,
  upload: ImagePlus,
  undo: Undo2,
  copy: Copy,
  check: Check,
  zip: FolderDown,
  terminal: Terminal,
  film: Film,
  stars: Sparkles,
  time: Timer,
  angle: TriangleRight,
  notes: NotebookPen,
  external: ExternalLink,
  scan: ScanLine,
  hinge: DraftingCompass,
  radius: MoveDiagonal,
  period: TimerReset,
  lag: Activity,
};
export type Icon = keyof typeof icons;
export function icon(key: Icon) {
  const el = createElement(icons[key]);
  el.setAttribute("aria-hidden", "true");
  return el.outerHTML;
}
export const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
export const all = (s: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(s));
export const steps = ["learn", "make", "render", "contribute"] as const;
export type Page = (typeof steps)[number];
export const titles = [
  "Make Pip wave",
  "Build your rig",
  "Render your video",
  "Share a character",
];
export const labels = ["Learn", "Make", "Render", "Contribute"];
export const topics = [
  "Motion basics",
  "Bone sketchbook",
  "Frames to film",
  "Character gallery",
];
export const lessons = [
  {
    name: "Hinges",
    title: "Start with a hinge",
    body: "I’m Pip, a robot courier. See the dot on my wrist? My hand turns around that point like a door on a hinge. A bigger angle makes a wider wave.",
    task: "Move the slider from 5° to 20°. Which part travels farther, the wrist or the fingertips?",
    answer:
      "The fingertips travel farther. They’re farther from the hinge, so they sweep a longer arc.",
    hint: "Wrist",
    field: "angle",
    next: "Explore radius",
  },
  {
    name: "Radius",
    title: "How far does a bone pull?",
    body: "The bone in my glove pulls the drawing around it. Radius controls how far its pull reaches. We measure it as a fraction of the picture’s height.",
    task: "Try 3%, then 12%. Watch the glove and sleeve. Can you move the whole glove without tugging the sleeve?",
    answer:
      "A small radius can leave the fingertips behind. A very large one can pull the sleeve too. The shaded band marks one radius. The pull fades gradually beyond it.",
    hint: "Radius",
    field: "radius",
    next: "Try timing",
  },
  {
    name: "Timing",
    title: "Set the pace",
    body: "One wave is a full trip back and forth. The time for that trip is its period. The project you’ll render plays 120 pictures at 30 frames per second (fps), so it lasts 4 seconds. At 24 fps those same pictures would last 5 seconds.",
    task: "Switch from 30 to 60 frames per wave. Predict how many waves fit in four seconds, then count them.",
    answer:
      "120 ÷ 60 = 2 waves. A longer period means a slower wave. The movie still lasts four seconds.",
    hint: "Wave",
    field: "period",
    next: "Add wrist lag",
  },
  {
    name: "Wrist lag",
    title: "Let the hand follow",
    body: "My forearm leads. The hand can turn a few frames later. That tiny delay is called lag. Watch the two curves below as you change it.",
    task: "Try zero lag, then six frames. Which wave looks more relaxed? Which looks mechanical?",
    answer:
      "At 30 frames per second, 6 frames is 0.2 seconds. The orange hand curve shifts right. You decide which timing fits Pip’s mood.",
    hint: "Hand",
    field: "lag",
    next: "Open sketchbook",
  },
] as const;
