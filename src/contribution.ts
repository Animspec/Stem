export const handoff = [
  "Original transparent PNG with room to move",
  "AnimSpec JSON, timing, generator and setup instructions",
  "A tested MP4 preview with a clean loop",
  "Credits, tools, permissions and limits in CHARACTER.md",
];

export function contributionPrompt(
  checked: ReadonlySet<number> = new Set(),
  idea = "",
) {
  const list = handoff
    .map((item, i) => `- [${checked.has(i) ? "x" : " "}] ${item}`)
    .join("\n");
  return `Help me prepare an original character and one gesture for the AnimSpec STEM Lab. Coach me in plain language and keep my creative choices.

My idea
${idea.trim() || "[Ask me what my character does and why.]"}

My checklist
${list}

An [x] is my own report. A blank means unknown. Only claim you verified something if you actually checked it. Never invent tests, authors, permissions or licenses.

1. If my idea is missing, ask one short question and wait. If I only have an idea, help me pitch it without requiring finished files.
2. Draft a short proposal in my voice. Give it a title. Explain who the character is, what just happened, what moves first, what stays still or follows later, and one thing another animator could try. Leave placeholders for a preview, credits and permissions when unknown.
3. If I have a project, review it against the checklist. Give one next step for each gap. My starter uses art.png, wave.json, timing.json, motion.mjs and render.mjs. The target is 120 pictures at 30 fps, or 4 seconds. Explain how to check a repeat and the loop if needed.
4. Keep personal details and private files out. Ask what I have permission to share. Respect preview-only work. I can hand this to my teacher privately. Do not post or upload anything.

Guide: https://github.com/Animspec/character-guide/blob/main/CONTRIBUTING.md`;
}
