import { drawSpec } from "animspec";
import { $, icon } from "./ui";
import { pose, type Work } from "./rig";
import { studies, studyFrame } from "./studies";

// Play a four-second loop by frame number, independent of the editor's clock.
// Hidden or removed examples should never keep a render loop running.
function loop(
  draw: (index: number) => void,
  onChange: (playing: boolean) => void,
) {
  let raf = 0,
    index = 0,
    origin = 0;
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    onChange(false);
  }
  function tick(now: number) {
    const next = Math.floor((Math.max(0, now - origin) * 30) / 1000) % 120;
    if (next !== index) {
      index = next;
      draw(index);
    }
    raf = requestAnimationFrame(tick);
  }
  function toggle() {
    if (raf) {
      stop();
      return;
    }
    origin = performance.now() - (index * 1000) / 30;
    onChange(true);
    draw(index);
    raf = requestAnimationFrame(tick);
  }
  return { toggle, stop };
}

export function samplePlayer(starter: Work) {
  const video = $<HTMLVideoElement>("#movie");
  const canvas = $<HTMLCanvasElement>("#replay");
  const toggle = $<HTMLButtonElement>("#alternate");
  const info = $("#movieStatus");
  let waiting = 0,
    alternate = false;
  const player = loop(
    (i) => pose(starter, i).draw(canvas),
    (playing) => {
      toggle.innerHTML =
        icon(playing ? "pause" : "play") +
        (playing ? "Pause animation" : "Play animation");
    },
  );
  function clear() {
    clearTimeout(waiting);
  }
  function fallback(play: boolean) {
    if (alternate || !video.isConnected) return;
    alternate = true;
    clear();
    video.pause();
    video.hidden = true;
    canvas.hidden = false;
    pose(starter, 0).draw(canvas);
    info.textContent = "Showing the same wave drawn by AnimSpec.";
    if (play) player.toggle();
    else player.stop();
  }
  function watch() {
    clear();
    if (alternate || video.paused) return;
    const initial = video.currentTime;
    waiting = window.setTimeout(() => {
      if (
        !video.paused &&
        (video.readyState < 2 || video.currentTime === initial)
      )
        fallback(true);
    }, 3500);
  }
  toggle.onclick = () => (alternate ? player.toggle() : fallback(true));
  canvas.onclick = () => player.toggle();
  video.onplay = video.onwaiting = video.onstalled = watch;
  video.onpause = clear;
  video.onerror = () => fallback(!video.paused);
  if (video.error) fallback(false);
  return () => {
    clear();
    video.onpause =
      video.onplay =
      video.onwaiting =
      video.onstalled =
      video.onerror =
        null;
    video.pause();
    player.stop();
  };
}

export function gallery() {
  return `<section id="gallery" class="sheet">
 <div class="kicker">${icon("stars")}Character gallery</div>
 <h2>Three ways to move</h2>
 <p>Play these examples from the AnimSpec Character Guide. What leads, what follows, and what stays still?</p>
 <div class="studies">${studies
   .map(
     (s) => `
 <article class="study">
 <button type="button" id="study-${s.id}" aria-label="Play ${s.name}">
 <img src="${s.image}" alt="" width="960" height="1120">
 <canvas width="288" height="336" hidden></canvas>
 <span>${icon("play")}</span>
 </button>
 <div><h3>${s.name}</h3><strong>${s.subject}</strong><p>${s.watch}</p></div>
 </article>`,
   )
   .join("")}</div>
 <div class="gallery-links"><a href="https://animspec.github.io/character-guide/motion-studies.zip">Download all three studies ${icon("download")}</a>
 <a href="https://github.com/Animspec/character-guide/tree/main/studies" target="_blank" rel="noopener">See the source ${icon("link")}</a></div>
 <div class="student"><div><div class="kicker">Student gallery</div><h3>There are no characters in the gallery yet. Make one.</h3></div><a class="button primary" href="#make">Make a character ${icon("next")}</a></div>
 </section>`;
}
export function setupGallery() {
  const stops = studies.map((s) => {
    const button = $<HTMLButtonElement>("#study-" + s.id);
    const image = button.querySelector("img")!;
    const canvas = button.querySelector("canvas")!;
    const ctx = canvas.getContext("2d") as unknown as Parameters<
      typeof drawSpec
    >[0];
    // Use intrinsic pixel dimensions for the mesh, independent of the CSS thumbnail.
    const source = new Image();
    source.src = image.src;
    const player = loop(
      (frame) => {
        drawSpec(ctx, canvas, studyFrame(frame), s.spec, {
          creative: true,
          seed: 27,
          reducedFlicker: true,
          assets: { [s.id]: source },
          onLayerError: (_, e) => {
            throw e;
          },
        });
        canvas.hidden = false;
        image.hidden = true;
      },
      (playing) => {
        button.querySelector("span")!.innerHTML = icon(
          playing ? "pause" : "play",
        );
        button.setAttribute(
          "aria-label",
          (playing ? "Pause " : "Play ") + s.name,
        );
      },
    );
    button.onclick = async () => {
      button.disabled = true;
      try {
        await source.decode();
        if (button.isConnected) player.toggle();
      } catch {
        player.stop();
        button.replaceWith(
          "Preview unavailable. Try the study download below.",
        );
      } finally {
        button.disabled = false;
      }
    };
    return player.stop;
  });
  return () => stops.forEach((stop) => stop());
}
