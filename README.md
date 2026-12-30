# AnimSpec STEM Lab · Mission 01

[![Code license Apache 2.0](https://img.shields.io/badge/code-Apache--2.0-blue)](LICENSE) [![Teaching materials CC BY 4.0](https://img.shields.io/badge/teaching_materials-CC_BY_4.0-007568)](#licensing-and-reuse)

[**Start Mission 01 · Make Pip wave**](https://animspec.github.io/Stem/) · [Render your video](https://animspec.github.io/Stem/#render) · [Play the character gallery](https://animspec.github.io/Stem/#gallery) · [Watch the sample MP4](https://animspec.github.io/Stem/pip-wave.mp4)

**Can a yellow glove say hello?** Start with Pip, a robot courier. Try changing the swing angle, then place a hinge on your own drawing. The four activities work as a classroom lab or a self-directed project. Teacher notes in the header include an adaptable 45-minute lesson and questions for grades 6–12.

## What students make

| Step | Experiment | Takeaway |
| --- | --- | --- |
| Learn | Angle, bone radius, period and follow-through | Downloaded lab notes with settings and prediction prompts |
| Make | Use the six-bone sample or place up to eight bones on a PNG | ZIP with original art, spec, timing, generator, setup and credit template |
| Render | Investigate playback rate, then render on a computer | Numbered PNG files, checksums and a four-second MP4 |
| Contribute | Pitch an original character and a single gesture | Private proposal and a four-item handoff checklist |

The online activities need no account. Uploaded artwork, settings and draft proposals stay in the browser. The optional GitHub links lead to the character guide and its public proposal template. Teach privacy, permission and age rules before anyone posts. A teacher can collect files privately instead. Pip is a practice drawing from the [field guide](https://github.com/Animspec/character-guide/tree/main/kit). The six original bones are preserved. Use your own original drawing for a new character proposal. See public/licenses for component notices.

## Optional contribution prompt

[Preview the AI prompt](https://animspec.github.io/Stem/#ai-prompt) under the handoff checklist. It treats checked boxes as self-reported, leaves the pitch out unless the student includes it, and sends nothing to a chat service. Students can copy it or save a text file. Each project ZIP also includes a blank AI-PROMPT.txt for offline use. A student can complete every activity without an AI account.

## Using the examples

The timeline counts pictures from 1 to 120. Rendered files use zero-based indices from 000.png to 119.png. At the project rate of 30 fps, the clip lasts four seconds. In the Render experiment, try 24 fps to see why the same pictures can take five seconds.

Pip’s MP4 has a poster made from 000.png. If video playback fails, choose **Play without video** to see the default wave using the same animation instructions. Blocking the movie still leaves a playable animation. The gallery shows three [AnimSpec Character Guide studies](https://github.com/Animspec/character-guide/tree/main/studies) separately from the invitation to students. Ember, Clover and Lumi play on demand with the AnimSpec puppet plugin. No submissions are collected by the site.

## Run the site

Use Node 24 for site development. Run `npm ci`, `npm test`, then `npm run dev`. The app needs HTTPS or localhost for the Web Crypto digest. `npm run offline` creates both the static site in docs/ and the self-contained Pip-STEM-Lab.html. The static build uses relative asset URLs and works under a Pages project path. To try the built copy locally, use `python3 -m http.server 4173 --bind 127.0.0.1 --directory docs` and visit http://127.0.0.1:4173/. GitHub Pages serves the root of the `gh-pages` branch. For a release, run the tests and rebuild, commit the updated docs/ directory alongside the source on main, then publish that directory’s contents at the root of gh-pages. Keep the capital S in the project path `/Stem/`.

## Reproduce the film

In the app select **Download project**, extract the ZIP, then open README.md in that folder. The student kit needs Node 22+ and an FFmpeg build with libx264. The first npm install needs internet. On school devices where installs are restricted, the teacher can do the render. The sample MP4 is available inside the Render step even offline.

The interactive browser and Node export both run AnimSpec 1.1.1 and @animspec/puppet 0.1.0. Vite binds the browser version to browser Canvas APIs. The downloadable kit uses @napi-rs/canvas 1.0.11. Both load the same PNG, bone string, rotation bindings, seed 27 and frame generator. The browser draws at preview resolution over a teaching grid. Labels, grid and bone overlays are teaching aids and do not appear in the movie. The Node renderer outputs 700-pixel-high pictures on white. Motion at any frame depends on its index and the saved inputs. Preview playback can skip frames on slow devices.

Timing lives in timing.json. The shared function in template/motion.mjs maps frame index to forearm, hand and head signals. The hand is delayed by a chosen number of frames. The radius is a fraction of the image height, not a hard edge. Single-image deformation can distort wide movements and cannot reveal hidden surfaces. Try narrower angles and inspect the extreme poses.

## Pilot checks

The tests cover the artwork digest, plugin validation, stable base, moving hand and all combinations of available periods and lags. For a classroom release, try the default ZIP, change the timing and angle, then try your own transparent PNG. Run each project from a fresh folder. Compare checksums.txt across repeats under the same software setup. The default movie should have 120 frames, 600 × 700 pixels, 30 fps and a duration of four seconds. Regenerate public/pip-wave.mp4 and copy frames/000.png to public/pip-first.png if you change the starter. The editor keeps work in memory and has no saved-project importer. Download before leaving the page.

## Licensing and reuse

Original lab code and the starter rendering scripts use [Apache 2.0](LICENSE). Lesson text, worksheets, original teaching art and the sample wave use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Pip, Ember, Clover and Lumi come from the [Character Field Guide](https://animspec.github.io/character-guide/licensing.html) under CC BY 4.0. See [sources and changes](public/licenses/sources.txt) and [component notices](public/licenses/).

**Students keep their work.** Exporting a ZIP or sharing a classroom exercise grants no new permission over a student’s drawing, writing or animation. Record credits and permissions in CHARACTER.md before sharing. The [starter guide](template/README.md) explains what travels with the ZIP.

When sharing code, include the [Apache license](LICENSE), retain applicable [notices](NOTICE) and mark modified files. For CC BY material, credit AnimSpec and any named creators, link to the source and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), keep existing notices and describe your changes.

These terms cover only rights the contributors can grant. Third-party materials retain their own terms. Identify the license and source of each community asset before reuse. Private and preview-only assets, including Juno, are excluded. AnimSpec logos and branding are reserved. Attribution does not imply endorsement.
