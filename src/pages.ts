import { icon, lessons } from "./ui";
import { command } from "./kit";
import { handoff } from "./contribution";
import type { Work } from "./rig";
const action = (id: string, title: string) =>
  '<button class="button primary" id="' +
  id +
  '">' +
  title +
  icon("next") +
  "</button>";
const nav = (title: string) =>
  '<div class="navigation"><button id="back" class="button" aria-label="Previous step">' +
  icon("back") +
  "</button>" +
  action("next", title) +
  "</div>";
export function slider(w: Work, key: string) {
  const radius = w.bones[w.active]?.radius ?? 0.074;
  const [label, value, min, max, unit] =
    key === "angle"
      ? (["Swing angle", w.angle, 1, 25, "°"] as const)
      : key === "radius"
        ? (["Pull radius", Math.round(radius * 1000), 20, 150, "%"] as const)
        : (["Wrist lag", w.lag, 0, 12, " frames"] as const);
  const show = (v: number) => (key === "radius" ? v / 10 : v) + unit;
  if (key === "period")
    return (
      '<div class="control"><div class="row"><b>Frames per wave</b><output>' +
      120 / w.period +
      (w.period === 120 ? " wave" : " waves") +
      '</output></div><div class="choices">' +
      [15, 30, 60, 120]
        .map(
          (v) =>
            '<button data-period="' +
            v +
            '" aria-pressed="' +
            (v === w.period) +
            '">' +
            v +
            "</button>",
        )
        .join("") +
      "</div></div>"
    );
  return (
    '<div class="control"><div class="row"><label for="' +
    key +
    '">' +
    label +
    '</label><output id="' +
    key +
    'Out">' +
    show(value) +
    '</output></div><input type="range" id="' +
    key +
    '" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    value +
    '"><div class="row ends"><span>' +
    show(min) +
    "</span><span>" +
    show(max) +
    "</span></div></div>"
  );
}
export function lesson(w: Work, n: number) {
  const s = lessons[n];
  return (
    '<div class="row lessonhead"><span class="kicker">Lesson ' +
    (n + 1) +
    ' of 4</span><div class="ticks">' +
    lessons
      .map(
        (item, i) =>
          '<button data-lesson="' +
          i +
          '" title="' +
          item.name +
          '" aria-label="Lesson ' +
          (i + 1) +
          " · " +
          item.name +
          '" aria-current="' +
          (n === i ? "step" : "false") +
          '"></button>',
      )
      .join("") +
    "</div></div><h2>" +
    s.title +
    "</h2><p>" +
    s.body +
    "</p>" +
    slider(w, s.field) +
    (n === 3
      ? '<canvas id="graph" width="700" height="108" aria-label="Forearm and hand rotation curves"></canvas><div class="key"><span>Forearm</span><span>Hand</span></div>'
      : "") +
    '<div class="try"><b>' +
    icon("tip") +
    "Try this</b><p>" +
    s.task +
    "</p><details><summary>Check your thinking</summary><p>" +
    s.answer +
    '</p></details></div><div class="navigation">' +
    (n
      ? '<button id="back" class="button" aria-label="Previous lesson">' +
        icon("back") +
        "</button>"
      : '<button class="reset" id="restore">' +
        icon("reset") +
        "Reset</button>") +
    action("next", s.next) +
    "</div>"
  );
}
export function sketch(w: Work, placing: boolean) {
  const picker =
    '<div class="choice"><button id="pip" aria-pressed="' +
    w.sample +
    '">Pip</button><button id="open">' +
    icon("upload") +
    'Open PNG</button><input id="file" type="file" accept="image/png" hidden></div>';
  const list = w.bones
    .map(
      (b, i) =>
        '<option value="' + i + '">' + (i + 1) + ". " + b.name + "</option>",
    )
    .join("");
  return (
    '<div class="row"><span class="kicker">Sketchbook</span><b>' +
    w.bones.length +
    " / 8 bones</b></div><h2>" +
    (w.sample ? "Direct Pip’s wave" : "Animate your drawing") +
    "</h2>" +
    picker +
    (w.sample
      ? "<p>Try a slow, shy wave or a fast hello. Toggle the bones to see how the arm carries the hand.</p>"
      : "<p>Choose one part to move. Keep the rest still. Your PNG stays on this device.</p>") +
    (placing
      ? '<div class="field"><label for="parent">Follow this bone</label><select id="parent"><option value="-1">None · independent</option>' +
        list +
        '</select></div><p>Tap the hinge on the drawing, then tap the tip. Choose a parent first if the new bone should follow another.</p><button class="button" id="cancel">Cancel placement</button>'
      : (!w.sample
          ? '<div class="row tools"><button id="add" class="button" ' +
            (w.bones.length >= 8 ? "disabled" : "") +
            '>+ Add bone</button><button id="undo" ' +
            (!w.bones.length ? "disabled" : "") +
            ">" +
            icon("undo") +
            "Undo last</button></div>" +
            (list
              ? '<div class="field"><label for="active">Moving bone</label><select id="active">' +
                list +
                "</select></div>"
              : "")
          : "") +
        (w.bones.length
          ? slider(w, "angle") +
            slider(w, "radius") +
            slider(w, "period") +
            (w.bones[w.active].parent >= 0 ? slider(w, "lag") : "")
          : "<p>Add at least one bone before exporting.</p>")) +
    (w.sample
      ? '<p class="small">Have your own character? Open a transparent PNG with room around the moving part.</p>'
      : "") +
    nav("Render a video")
  );
}
export function renderPage() {
  return (
    '<div class="kicker">' +
    icon("film") +
    'The frame lab</div><h2>120 pictures, 4 seconds</h2><p>A frame is one still picture. Tap a picture to pause there. At 30 frames per second (fps), you see 30 of them every second.</p><div id="frames" aria-label="Sample frames"></div><div class="math"><div id="equation">120 ÷ 30 = 4 seconds</div><label for="fps">Playback rate</label><select id="fps"><option>15</option><option>24</option><option selected>30</option><option>60</option></select> fps</div><p id="prediction">Try 15 fps. Will the same 120 pictures take more or less time?</p><p class="small">This experiment changes preview speed. Your project renders at 30 fps.</p>' +
    action("commands", "Show me the commands")
  );
}
export function commands() {
  const step = (n: string, title: string, desc: string, code: string) =>
    '<section class="cmd"><h3>' +
    n +
    " · " +
    title +
    "</h3><p>" +
    desc +
    '</p><div class="terminal"><code>' +
    code +
    '</code><button class="copy" aria-label="Copy ' +
    title +
    '">' +
    icon("copy") +
    "</button></div></section>";
  return (
    '<div class="sheet"><div class="kicker">' +
    icon("terminal") +
    'Command line</div><h2>Make your own MP4</h2><p>I’m Pip. Give another animator my drawing, the same instructions and the same setup, and they can rebuild my wave one picture at a time.</p><p>Download your project ZIP and extract it. Use a computer with <a href="https://nodejs.org/" target="_blank" rel="noopener">Node.js 22 or newer</a> and <a href="https://ffmpeg.org/download.html" target="_blank" rel="noopener">FFmpeg</a> with libx264. Ask your teacher before installing software on a school computer.</p><ol class="pipeline" aria-label="Rendering steps"><li>wave.json + art.png</li><li>120 PNGs</li><li>FFmpeg</li><li>wave.mp4</li></ol><p>Open the folder that contains <code>package.json</code>. On Windows, right-click an empty space and choose Open in Terminal. On Mac, type <code>cd</code> followed by a space, drag the folder into Terminal, then press Return. Run each line in order.</p>' +
    step(
      "1",
      "Install the tools",
      "Check the versions. The last command downloads the exact project packages. You need internet for this part.",
      "node --version\nffmpeg -version\nnpm ci",
    ) +
    step(
      "2",
      "Draw each frame",
      "AnimSpec reads the bones and angles in wave.json. The timing file tells the script when each part turns. The puppet plugin bends your picture. Files start counting at zero. Frame 1 on screen is 000.png, and frame 120 is 119.png.",
      "npm start",
    ) +
    step(
      "3",
      "Encode the movie",
      "FFmpeg reads the pictures in number order. %03d stands for a three-digit number. Open wave.mp4 when it finishes. Use a new movie name for your next experiment.",
      command,
    ) +
    '<div class="example"><div class="movie"><video id="movie" controls loop muted playsinline preload="metadata" poster="pip-first.png" src="pip-wave.mp4" aria-label="Four-second loop of Pip tilting their head and waving a yellow glove"></video><canvas hidden id="replay" width="360" height="420" aria-label="Pip waving, drawn by AnimSpec"></canvas></div><div><div class="kicker">Finished example</div><h3>Pip’s first wave</h3><p>This is the starter movie. Watch the glove and count four waves. Your own settings change the movie you make on your computer.</p><p id="movieStatus" role="status"></p><div class="movieLinks"><button class="button" id="alternate">' +
    icon("play") +
    'Play without video</button><a href="pip-wave.mp4" download="starter.mp4">Download sample MP4 ' +
    icon("download") +
    "</a></div></div></div>" +
    '<div class="try"><b>' +
    icon("scan") +
    'Prove you can repeat it</b><p>Keep a copy of checksums.txt, run <code>npm start</code> again and compare the files. Each line is a fingerprint of one picture. Matching lines mean matching PNG bytes. The script draws the first picture twice and compares it with the start of the next loop. That extra test picture stays out of the movie so the wave never pauses.</p><p>Same art, instructions, seed and software setup give the same frames. Different encoders or versions can change the MP4 bytes.</p></div><details><summary>Something went wrong?</summary><p>Command missing? Check the install and reopen your terminal. Missing package.json? Open the extracted folder, not the ZIP. Artwork mismatch? Use the PNG that came with this spec. On a locked device, give your teacher the ZIP.</p></details><div class="navigation"><button class="button" id="download2">' +
    icon("zip") +
    "Get project ZIP</button>" +
    action("next", "Contribute") +
    "</div></div>"
  );
}
export function contribute() {
  return (
    '<div class="kicker">' +
    icon("stars") +
    'One character · one move</div><h2>Pitch a gesture</h2><p>What happened? What moves first? What stays still? Invent your own character or practice with Pip.</p><label for="pitch">Your idea</label><textarea maxlength="500" rows="3" id="pitch" placeholder="A tiny lighthouse spots a boat. Its lamp dips twice while its base stays planted."></textarea><p class="small">Use a made-up character name. Keep your real name, school and contact details private.</p><button class="button primary" id="pitchFile">' +
    icon("notes") +
    'Save proposal</button><p>Your idea also goes in CHARACTER.md when you download the project.</p><button id="seeGallery">See the character gallery ↓</button>'
  );
}
export function checklist() {
  return (
    '<div class="sheet"><div class="kicker">Handoff <span id="total">0 / 4</span></div><h2>Ready to share?</h2><p>Start with a sentence and a gesture. A full project can come later. For a working study, put these four pieces in one folder.</p>' +
    handoff
      .map(
        (t, i) =>
          '<label class="check"><input type="checkbox" data-check="' +
          i +
          '">' +
          t +
          "</label>",
      )
      .join("") +
    `<section class="coach" id="ai-prompt" aria-labelledby="coach-title">
      <div class="kicker">${icon("stars")} Optional AI help</div>
      <h3 id="coach-title">Turn your idea into a proposal</h3>
      <p>Copy this prompt into an AI tool your school allows. It uses your checklist to help you describe one gesture and spot missing pieces. An idea is enough to start.</p>
      <label id="include-label" hidden><input type="checkbox" id="include-pitch"> Include my pitch in the prompt</label>
      <div class="coach-actions">
        <button type="button" class="button" id="copy-prompt">${icon("copy")}Copy AI prompt</button>
        <button type="button" id="save-prompt">${icon("download")}Save as text</button>
      </div>
      <p class="coach-message" role="status" id="prompt-status"></p>
      <details id="review-prompt"><summary>Preview prompt</summary>
        <textarea readonly rows="10" id="prompt-text" aria-label="Contribution prompt"></textarea>
      </details>
      <p class="privacy">Nothing is sent automatically. Remove personal details before pasting. Only share files you have permission to use.</p>
    </section>` +
    '<h3>Choose your audience</h3><p>Classroom sharing is enough. Give the files privately to your teacher. If you’re under 13, use this route. Your teacher can help with any public sharing.</p><p>If you’re 13 or older, meet your local age rules and have permission, you can propose an original character on GitHub. Issues are public. Only share what you own or have permission to share. Say “preview only” if the source must stay private. Never include personal details.</p><p>For a full study, link a pull request to your proposal. Include a folder such as <code>characters/sprout/</code>. Leave out node_modules and loose frames. Maintainers review contributions before adding them to the gallery.</p><div class="links"><a target="_blank" rel="noopener" href="https://github.com/Animspec/character-guide/blob/main/CONTRIBUTING.md">Read the checklist ' +
    icon("link") +
    '</a><a target="_blank" rel="noopener" href="https://github.com/Animspec/character-guide/issues/new?template=character.md">Open proposal template ' +
    icon("link") +
    '</a><a target="_blank" rel="noopener" href="https://animspec.github.io/character-guide/#gallery">Explore the gallery ' +
    icon("link") +
    "</a></div></div>"
  );
}
