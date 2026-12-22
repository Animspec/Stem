import "./style.css";
import { gallery, setupGallery, samplePlayer } from "./examples";
let cleanupExamples: (() => void) | undefined;
let starter: Work;
import pipFile from "./pip.png";
import { pose, load, build, type Work } from "./rig";
import { bundle, notes, save } from "./kit";
import { contributionPrompt, handoff } from "./contribution";
import {
  $,
  all,
  icon,
  steps,
  titles,
  topics,
  labels,
  lessons,
  type Icon,
  type Page,
} from "./ui";
import {
  lesson,
  sketch,
  renderPage,
  commands,
  contribute,
  checklist,
} from "./pages";

for (const el of all("[data-i]")) el.outerHTML = icon(el.dataset.i as Icon);
const art = $<HTMLCanvasElement>("#art"),
  ink = $<HTMLCanvasElement>("#ink"),
  pen = ink.getContext("2d")!,
  time = $<HTMLInputElement>("#time");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let pip: Work,
  w: Work,
  page: Page = "learn",
  chapter = 0,
  index = 0,
  playing = !reduce.matches,
  skeleton = false,
  placing = false,
  first: number[] | null = null,
  rate = 30,
  dirty = true,
  stamp = performance.now(),
  pitch = "",
  timer = 0,
  showCode = false;
let custom: Work | undefined;
const checked = new Set<number>();
function msg(s: string) {
  const el = $("#status");
  el.textContent = s;
  el.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el.hidden = true), 4800);
}
function press(s: string, fn: () => void) {
  const b = $(s);
  if (b) b.onclick = fn;
}
function fill(el: HTMLInputElement) {
  el.style.setProperty(
    "--fill",
    (100 * (+el.value - Number(el.min))) / (+el.max - Number(el.min)) + "%",
  );
}
function playback() {
  $("#play").innerHTML = icon(playing ? "pause" : "play");
  $("#play").setAttribute(
    "aria-label",
    playing ? "Pause animation" : "Play animation",
  );
  $("#indicator").textContent = placing
    ? "Place bone"
    : playing
      ? "Live preview"
      : "Paused";
  $("#indicator").classList.toggle("live", playing);
  $("#bones span").textContent = skeleton ? "Hide bones" : "Show bones";
  $("#bones").setAttribute("aria-pressed", String(skeleton));
  for (const name of ["bones", "play", "restart", "time"])
    ($("#" + name) as HTMLButtonElement).disabled = placing || !w.bones.length;
  stamp = performance.now();
  dirty = true;
}
function point(c: number[], r: number, fill: string, line = 3) {
  pen.beginPath();
  pen.arc(c[0], c[1], r, 0, Math.PI * 2);
  pen.fillStyle = fill;
  pen.fill();
  pen.lineWidth = line;
  pen.strokeStyle = "#14313e";
  pen.stroke();
}
function bone(a: number[], b: number[], active: boolean) {
  pen.beginPath();
  pen.moveTo(a[0], a[1]);
  pen.lineTo(b[0], b[1]);
  pen.lineCap = "round";
  pen.lineWidth = 19;
  pen.strokeStyle = "#14313e";
  pen.stroke();
  pen.lineWidth = 9;
  pen.strokeStyle = active ? "#ff7947" : "#c7ff82";
  pen.stroke();
  point(b, 10, "#fff");
  point(a, 14, active ? "#ff7947" : "#ffd55c", 5);
}
function graph() {
  const el = $<HTMLCanvasElement>("#graph");
  if (!el) return;
  const c = el.getContext("2d")!;
  c.clearRect(0, 0, 700, 108);
  c.lineWidth = 4;
  for (const [i, lag] of [0, w.lag].entries()) {
    c.beginPath();
    c.strokeStyle = i ? "#e55724" : "#187b76";
    c.setLineDash(i ? [12, 6] : []);
    for (let x = 0; x <= 700; x++)
      c.lineTo(
        x,
        54 - 42 * Math.sin(2 * Math.PI * ((x / 700) * 2 - lag / w.period)),
      );
    c.stroke();
  }
  c.fillStyle = "#16313d";
  c.fillRect(((index % (w.period * 2)) / (w.period * 2)) * 700, 0, 3, 108);
}
function draw() {
  const { width: W, height: H } = ink;
  const xy = ([x, y]: number[]) => [x * W, y * H];
  pen.clearRect(0, 0, W, H);
  const still = placing || !w.bones.length;
  const anim = pose(w, index);
  if (still) {
    const c = art.getContext("2d")!;
    c.clearRect(0, 0, art.width, art.height);
    c.drawImage(w.image, 0, 0, art.width, art.height);
  } else anim.draw(art);
  const pairs = still
    ? w.bones.map((b) => [
        [b.x0, b.y0],
        [b.x1, b.y1],
      ])
    : anim.joints;
  if (skeleton || placing)
    pairs.forEach(([a, b], i) => bone(xy(a), xy(b), i === w.active));
  if (first) point(xy(first), 15, "#ff7249");
  if (page === "learn") {
    const [a, b] = pairs[4].map(xy);
    if (chapter === 1) {
      pen.lineCap = "round";
      pen.lineWidth = w.bones[4].radius * 2 * H;
      pen.strokeStyle = "rgba(255,119,30,.31)";
      pen.beginPath();
      pen.moveTo(a[0], a[1]);
      pen.lineTo(b[0], b[1]);
      pen.stroke();
    }
    if (!skeleton) {
      pen.setLineDash([10, 9]);
      pen.strokeStyle = "#173645";
      pen.lineWidth = 4;
      pen.beginPath();
      pen.arc(a[0], a[1], H * 0.17, -Math.PI / 2 - 0.49, -Math.PI / 2 + 0.68);
      pen.stroke();
      pen.setLineDash([]);
      point(a, 17, "#ffe18a", 5);
      point(a, 6, "#142e38", 0.1);
    }
    const label = $("#handLabel");
    label.style.left = (a[0] / W) * 100 + "%";
    label.style.top = (a[1] / H) * 100 + "%";
  }
  graph();
  time.value = String(index + 1);
  time.setAttribute("aria-valuetext", index + 1 + " of 120");
  fill(time);
  if (page === "render")
    for (const b of all("#frames button"))
      b.classList.toggle(
        "selected",
        !playing && Number(b.dataset.index) === index,
      );
  $("#clock").textContent = "Frame " + (index + 1) + " of 120";
  dirty = false;
}
function tick(now: number) {
  if (playing && !document.hidden) {
    const count = Math.floor(((now - stamp) * rate) / 1000);
    if (count > 0) {
      index = (index + count) % 120;
      stamp += (count * 1000) / rate;
      dirty = true;
    }
  }
  if (dirty) draw();
  requestAnimationFrame(tick);
}
function changeWork() {
  const aspect = w.image.width / w.image.height;
  art.width = 2 * Math.round(Math.min(260, 245 * aspect));
  art.height = 2 * Math.round(art.width / aspect / 2);
  ink.width = 2 * art.width;
  ink.height = 2 * art.height;
  $("#drawing").style.setProperty("--ratio", String(art.width / art.height));
  $("#scene").classList.toggle("custom", !w.sample);
  art.setAttribute(
    "aria-label",
    w.sample
      ? "Pip the courier robot waves a yellow glove"
      : "Your animated drawing",
  );
}
function recheck() {
  const disabled = placing || w.active < 0;
  for (const id of ["#save", "#next", "#download2"])
    if ($(id)) $(id).toggleAttribute("disabled", disabled);
  $("#instruction").hidden = !placing;
  $("#instruction").textContent = first ? "2. Tap the tip" : "1. Tap the hinge";
  $("#drawing").classList.toggle("placing", placing);
  $("#handLabel").hidden = page !== "learn";
  $("#stars").hidden = !w.sample;
  $("#handLabel span").textContent = lessons[chapter].hint;
  $("#shadow").hidden = !w.sample;
  playback();
}
function extra() {
  if (page === "render") return commands();
  if (page === "contribute") return gallery() + checklist();
  return (
    '<div class="under"><details id="inside" ' +
    (showCode ? "open" : "") +
    "><summary>" +
    icon("code") +
    "See the instructions " +
    icon("down") +
    '</summary><p>AnimSpec follows instructions saved in files. Each rotation uses a numbered slot. The angle limits live in wave.json, and timing.json sets the pace.</p><pre id="spec"></pre></details><button id="labnotes">' +
    icon("notes") +
    "Save lab notes</button></div>" +
    (page === "make"
      ? '<details class="help"><summary>How to prepare a drawing</summary><p>Draw on a transparent background in a drawing app. Leave a gap between the moving part and the body. Save as PNG with a little space around the edges. The first tap puts down a hinge. The second points to the tip. A child bone follows its parent.</p><p>Try a leaf bending above its stem. Add the stem first. Add the leaf second and choose the stem as its parent. One image can bend, but you’ll need another drawing to reveal the hidden side of a leaf.</p></details>'
      : "")
  );
}
function updateSpec() {
  if ($("#spec"))
    $("#spec").textContent =
      w.active < 0
        ? "Place a bone to generate instructions."
        : "wave.json · layers[0].bind\n" +
          JSON.stringify(build(w).bind, null, 2) +
          "\n\ntiming.json\n" +
          JSON.stringify({ period: w.period, lag: w.lag }, null, 2);
}
function pick(n: number) {
  chapter = n;
  pageView();
}
function go(next: Page) {
  if (next !== "learn" && (placing || !w.bones.length) && next !== "make") {
    msg("Finish placing your bone or choose Pip first.");
    history.replaceState(null, "", "#" + page);
    return;
  }
  if (placing) {
    placing = false;
    first = null;
  }
  if (next === "learn") {
    rate = 30;
    w = pip;
  } else if (next !== page) {
    index = 0;
    playing = !reduce.matches && !placing && w.bones.length > 0;
    rate = 30;
  }
  page = next;
  pageView();
  window.scrollTo(0, 0);
}
function pageView() {
  cleanupExamples?.();
  cleanupExamples = undefined;
  $("#promise").hidden = page !== "learn";
  $("#status").hidden = true;
  const p = steps.indexOf(page);
  $("#topic").textContent = topics[p];
  $("h1").textContent = titles[p];
  document.title = titles[p] + " · AnimSpec STEM Lab";
  for (const a of all("nav a")) {
    if (a.getAttribute("href") === "#" + page)
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  $("#panel").innerHTML =
    page === "learn"
      ? lesson(w, chapter)
      : page === "make"
        ? sketch(w, placing)
        : page === "render"
          ? renderPage()
          : contribute();
  $("#panel").className = "panel " + page;
  $("#extra").innerHTML = extra();
  if (page === "render") cleanupExamples = samplePlayer(starter);
  if (page === "contribute") cleanupExamples = setupGallery();
  if ($("#inside"))
    $("#inside").ontoggle = () =>
      (showCode = $<HTMLDetailsElement>("#inside").open);
  changeWork();
  recheck();
  updateSpec();
  for (const el of all("[data-lesson]"))
    el.onclick = () => pick(Number(el.dataset.lesson));
  press("#next", () => {
    if (page === "learn" && chapter < 3) {
      pick(chapter + 1);
      if (matchMedia("(max-width:865px)").matches)
        $(".workspace").scrollIntoView();
    } else location.hash = steps[p + 1];
  });
  press("#back", () => {
    if (page === "learn") pick(chapter - 1);
    else location.hash = steps[p - 1];
  });
  press("#restore", () => {
    w.angle = 14;
    w.period = 30;
    w.lag = 3;
    w.bones[4].radius = 0.074;
    index = 0;
    pageView();
  });
  press("#commands", () =>
    $("#extra").scrollIntoView({
      behavior: reduce.matches ? "instant" : "smooth",
    }),
  );
  press("#labnotes", () => save("lab-notes.txt", notes(w)));
  press("#download2", download);
  for (const key of ["angle", "lag", "radius"] as const) {
    const slider = $<HTMLInputElement>("#" + key);
    if (!slider) continue;
    fill(slider);
    slider.oninput = () => {
      const n = Number(slider.value);
      if (key === "radius") w.bones[w.active].radius = n / 1000;
      else w[key] = n;
      $("#" + key + "Out").textContent =
        key === "radius"
          ? n / 10 + "%"
          : key === "lag"
            ? n + " frames"
            : n + "°";
      fill(slider);
      dirty = true;
      updateSpec();
      if (!playing && index === 0 && key !== "lag")
        index = Math.round(w.period / 4);
    };
  }
  for (const btn of all("[data-period]"))
    btn.onclick = () => {
      w.period = Number(btn.dataset.period);
      for (const b of all("[data-period]"))
        b.setAttribute("aria-pressed", String(b === btn));
      $(".choices").previousElementSibling!.querySelector(
        "output",
      )!.textContent = 120 / w.period + (w.period === 120 ? " wave" : " waves");
      dirty = true;
      updateSpec();
    };
  if (page === "make") setupSketch();
  if (page === "render") {
    const strip = $("#frames");
    for (const frame of [
      0,
      Math.round(w.period * 0.25),
      Math.round(w.period * 0.5),
      Math.round(w.period * 0.75),
    ]) {
      const btn = document.createElement("button"),
        thumb = document.createElement("canvas");
      thumb.height = 175;
      thumb.width = Math.round((175 * w.image.width) / w.image.height);
      pose(w, frame).draw(thumb);
      btn.dataset.index = String(frame);
      btn.append(thumb, document.createTextNode("Frame " + (frame + 1)));
      btn.onclick = () => {
        index = frame;
        playing = false;
        playback();
        if (matchMedia("(max-width:865px)").matches)
          $(".workspace").scrollIntoView();
      };
      strip.append(btn);
    }
    const select = $<HTMLSelectElement>("#fps");
    select.value = String(rate);
    select.onchange = () => {
      rate = +select.value;
      if (!reduce.matches) playing = true;
      playback();
      $("#equation").textContent =
        "120 ÷ " + rate + " = " + 120 / rate + " seconds";
      $("#prediction").textContent =
        rate === 30
          ? "The original wave lasts four seconds."
          : rate === 24
            ? "At 24 fps the loop lasts five seconds. Your exported movie still uses 30 fps."
            : rate === 15
              ? "Half the playback rate doubles the time."
              : "Twice the playback rate halves the time.";
    };
    for (const btn of all(".copy"))
      btn.onclick = async () => {
        const code = btn.previousElementSibling!;
        try {
          await navigator.clipboard.writeText(code.textContent!);
          btn.innerHTML = icon("check");
          setTimeout(() => (btn.innerHTML = icon("copy")), 1500);
        } catch {
          const range = document.createRange();
          range.selectNodeContents(code);
          getSelection()?.removeAllRanges();
          getSelection()?.addRange(range);
          msg("Text selected. Use your device’s Copy command.");
        }
      };
  }
  if (page === "contribute") {
    press("#seeGallery", () =>
      $("#gallery").scrollIntoView({
        behavior: reduce.matches ? "instant" : "smooth",
      }),
    );
    const field = $<HTMLTextAreaElement>("#pitch");
    field.value = pitch;
    const include = $<HTMLInputElement>("#include-pitch");
    const preview = $<HTMLTextAreaElement>("#prompt-text");
    const status = $("#prompt-status");
    function updatePrompt() {
      $("#include-label").hidden = !pitch.trim();
      if (!pitch.trim()) include.checked = false;
      preview.value = contributionPrompt(checked, include.checked ? pitch : "");
      status.textContent = "";
    }
    field.oninput = () => {
      pitch = field.value;
      updatePrompt();
    };
    include.onchange = updatePrompt;
    press("#copy-prompt", async () => {
      try {
        await navigator.clipboard.writeText(preview.value);
        status.textContent = "Prompt copied. Paste it into your AI chat.";
      } catch {
        $<HTMLDetailsElement>("#review-prompt").open = true;
        preview.focus();
        preview.select();
        status.textContent =
          "Prompt selected. Use Copy on your device or save it as text.";
      }
    });
    press("#save-prompt", () =>
      save("animspec-contribution.txt", preview.value),
    );
    press("#pitchFile", () =>
      save(
        "proposal.txt",
        (pitch || "My character and gesture ...") +
          "\nWhat leads? ...\nWhat stays still? ...\nCredits and sharing permissions ...",
      ),
    );
    const count = () => {
      $("#total").textContent = checked.size + " / " + handoff.length;
      updatePrompt();
    };
    for (const item of all("[data-check]") as HTMLInputElement[]) {
      const i = Number(item.dataset.check);
      item.checked = checked.has(i);
      item.onchange = () => {
        if (item.checked) checked.add(i);
        else checked.delete(i);
        count();
      };
    }
    count();
  }
}
function setupSketch() {
  const file = $<HTMLInputElement>("#file");
  press("#open", () => file.click());
  press("#pip", () => {
    placing = false;
    first = null;
    w = pip;
    playing = !reduce.matches;
    index = 0;
    pageView();
  });
  if (custom && w.sample) {
    const resume = document.createElement("button");
    resume.textContent = "Resume my drawing";
    resume.onclick = () => {
      w = custom!;
      placing = !w.bones.length;
      playing = !placing && !reduce.matches;
      pageView();
    };
    $(".choice").after(resume);
  }
  file.onchange = async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    if (
      custom &&
      !confirm(
        "Replace your drawing and bones? Download the current project first if you want to keep it.",
      )
    ) {
      file.value = "";
      return;
    }
    try {
      if (selected.size > 8 * 1024 * 1024)
        throw Error("Choose a PNG under 8 MB.");
      const bytes = new Uint8Array(await selected.arrayBuffer());
      if (
        [137, 80, 78, 71, 13, 10, 26, 10].some((v, i) => bytes[i] !== v) ||
        bytes.length < 33
      )
        throw Error("Choose a PNG drawing.");
      const dv = new DataView(bytes.buffer),
        width = dv.getUint32(16),
        height = dv.getUint32(20);
      if (
        !width ||
        !height ||
        width > 3072 ||
        height > 3072 ||
        width / height < 0.35 ||
        width / height > 2.8
      )
        throw Error(
          "Choose a drawing up to 3072 px per side, less than 2.8 times as long as it is wide.",
        );
      const image = await load(bytes);
      if (page !== "make") return;
      custom = w = image;
      placing = true;
      playing = false;
      index = 0;
      first = null;
      skeleton = true;
      pageView();
    } catch (e) {
      msg(e instanceof Error ? e.message : "Could not read that PNG.");
    }
    file.value = "";
  };
  press("#undo", () => {
    w.bones.pop();
    w.active = w.bones.length - 1;
    if (!w.bones.length) playing = false;
    pageView();
  });
  press("#add", () => {
    placing = true;
    playing = false;
    first = null;
    pageView();
  });
  press("#cancel", () => {
    placing = false;
    first = null;
    playing = w.active >= 0 && !reduce.matches;
    pageView();
  });
  const active = $<HTMLSelectElement>("#active");
  if (active) {
    active.value = String(w.active);
    active.onchange = () => {
      w.active = Number(active.value);
      pageView();
    };
  }
}
ink.onclick = (e) => {
  if (!placing || w.sample || page !== "make") return;
  const rect = ink.getBoundingClientRect(),
    x = +((e.clientX - rect.left) / rect.width).toFixed(4),
    y = +((e.clientY - rect.top) / rect.height).toFixed(4);
  if (!first) {
    first = [x, y];
    recheck();
    return;
  }
  if (Math.hypot(x - first[0], y - first[1]) < 0.025) {
    msg("Tap farther away from your hinge.");
    return;
  }
  const slot = w.bones.length;
  w.bones.push({
    slot,
    name: "bone-" + (slot + 1),
    x0: first[0],
    y0: first[1],
    x1: x,
    y1: y,
    parent: Number($<HTMLSelectElement>("#parent").value),
    radius: 0.09,
  });
  w.active = slot;
  placing = false;
  first = null;
  playing = !reduce.matches;
  index = 7;
  skeleton = true;
  pageView();
};
function download() {
  if (placing || w.active < 0) return;
  save(
    w.sample ? "pip-wave.zip" : "my-character.zip",
    bundle(w, w.sample && page === "learn" ? "" : pitch),
  );
  msg("Project ZIP ready. The Render step shows how to make an MP4.");
}
function route() {
  if (location.hash === "#gallery" || location.hash === "#ai-prompt") {
    const anchor = location.hash;
    go("contribute");
    $(anchor)?.scrollIntoView();
    return;
  }
  const next = location.hash.slice(1) as Page;
  go(steps.includes(next) ? next : "learn");
}
async function start() {
  $("#steps").innerHTML = steps
    .map((key, i) => '<a href="#' + key + '">' + icon(key) + labels[i] + "</a>")
    .join("");
  const bytes = new Uint8Array(await (await fetch(pipFile)).arrayBuffer());
  pip = w = await load(bytes, true);
  starter = { ...pip, bones: pip.bones.map((b) => ({ ...b })) };
  $("#handLabel").remove();
  $("#drawing").append(hand);
  press("#play", () => {
    playing = !playing;
    playback();
  });
  press("#restart", () => {
    index = 0;
    playing = !reduce.matches;
    playback();
  });
  press("#bones", () => {
    skeleton = !skeleton;
    playback();
  });
  press("#teachers", () => $<HTMLDialogElement>("dialog").showModal());
  press("#save", download);
  if (!window.isSecureContext)
    msg("Open the secure link or the downloaded HTML file to use the lab.");
  time.oninput = () => {
    playing = false;
    index = +time.value - 1;
    playback();
  };
  window.onhashchange = route;
  reduce.onchange = () => {
    playing = !reduce.matches && !placing && !!w.bones.length;
    playback();
  };
  document.onvisibilitychange = () => {
    stamp = performance.now();
  };
  route();
  requestAnimationFrame(tick);
}
const hand = $("#handLabel");
start().catch((e) => {
  msg("Pip could not load. Open the site over HTTPS or localhost.");
  console.error(e);
});
