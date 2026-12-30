# One drawing, one gesture

You need Node.js 22 or newer (includes npm), FFmpeg with libx264, and internet for the first install. Ask your teacher about installs on shared computers. Extract this ZIP first. Open a terminal inside the folder with package.json. Run each command separately.

```sh
node --version
ffmpeg -version
npm ci
npm start
ffmpeg -framerate 30 -i frames/%03d.png -frames:v 120 -c:v libx264 -pix_fmt yuv420p -movflags +faststart wave.mp4
```

Open wave.mp4. To repeat an encode, give the next video a new name. If the terminal cannot find ffmpeg, the PNGs are still yours. Install FFmpeg from https://ffmpeg.org/download.html or use a teacher's machine. Node is available at https://nodejs.org/. No account is required.

## Try a prediction

A frame is one picture. Play 30 pictures every second. How long will 120 last? Divide 120 by 30 to get 4 seconds. The lab counts pictures 1 through 120. The files start at zero, so picture 1 is 000.png and picture 120 is 119.png. Index 120 starts the next loop. Encoding it too would hold the first pose an extra beat.

Open timing.json in a text editor. The period counts frames per cycle. Change 30 to 60 and predict how many waves will fit. Run npm start again. A period of 60 gives two full cycles in 120 frames. Try 15, 30, 60 or 120. Lag shifts the second motion back by 0 to 12 frames. In Pip's rig, 3 frames is one tenth of a second. On a single bone there is no second motion to delay.

## What to keep

art.png holds the picture. wave.json names each bone and its angle range. timing.json and motion.mjs supply the movement for each frame. render.mjs uses AnimSpec 1.1.1, @animspec/puppet 0.1.0 and @napi-rs/canvas 1.0.11 with seed 27. The movie is 700 pixels high with an even width based on the drawing. FFmpeg packages the pictures into an H.264 MP4.

Run npm start twice with the same setup and compare checksums.txt from both runs. Matching rows mean the PNG bytes match. A different encoder or software build can change file bytes. The script checks index 0 twice, then compares it with index 120 at the start of the next loop. Keep the original PNG and its crop or the digest check will stop the render. Re-export if you change the art.

## Share with care

Read CHARACTER.md and fill in the blanks. Share the PNG and source only with permission. Share the MP4 as a preview if permitted. Leave out frames/, node_modules/ and personal details. A teacher can collect your ZIP privately. See https://github.com/Animspec/character-guide/blob/main/CONTRIBUTING.md for the optional public route.

## Optional help with the proposal

Open AI-PROMPT.txt if your school allows an AI assistant. It starts with a blank checklist. You can also [copy a prompt with your checklist choices](https://animspec.github.io/Stem/#ai-prompt). Read it before you paste. Keep private details and artwork out of the chat. Check suggestions against your project and ask your teacher before sharing anything publicly.

## Sharing the project

The starter scripts use the Apache License 2.0 in LICENSE. Keep NOTICE and mark files you change. The starter instructions and lessons by AnimSpec use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit [AnimSpec STEM Lab](https://github.com/Animspec/Stem), include the license link and say what you changed.

If you used Pip, keep the credit in CHARACTER.md with the art and movie. If you used your own drawing, you keep your rights. Exporting this ZIP gives nobody new permission to use your work. List the creator, source and terms for anything you added before you share it.
