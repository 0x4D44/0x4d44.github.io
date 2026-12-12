# Isomers — Same formula, different worlds

The [film](../isomers.mp4) is 96 seconds at 1920 × 1080 and 30 fps. It has stereo audio, eight chapter markers and English subtitles. The web player uses the [WebVTT captions](../isomers.en.vtt). No build step is needed to watch.

## Render

Run from the repository root with Node, Chrome, FFmpeg with libx264, Python 3 and NumPy. The original render used macOS fonts Avenir Next, Georgia and Menlo. Set `CHROME` to use another Chrome executable. The [Conformers film](../../conformers/video-src/) uses a community GLaDOS-style Piper voice. This film uses that same voice, 0.9 length scale, 1.15× playback tempo and 18 ms echo. The narrator reads an original script. The voice model stays outside Git.

Put `en_US-glados.onnx` and `tokens.txt` from [this model revision](https://huggingface.co/csukuangfj/vits-piper-en_US-glados/tree/85187bb7b2b5fda1fde6329f3e67eeb799e3e2ed) in `.scratch/glados/`. The voice pass uses the repository’s bundled ONNX Runtime Web in Node. No model or runtime loads in the player.

```sh
nice -n 19 node isomers/video-src/render.mjs -1 12 35 50 69 84
nice -n 19 node isomers/video-src/render.mjs
nice -n 19 node isomers/video-src/voice.mjs
nice -n 19 python3 isomers/video-src/score.py
nice -n 19 python3 isomers/video-src/mix.py
sh isomers/video-src/finish.sh
```

The first command samples the film in seconds. The special time `-1` makes the poster. The render and audio passes write intermediates under `.scratch`. Mixing writes the caption track. The final pass writes the web MP4 and poster.

## Edit

- `film.js` stages each scene against an absolute clock. `studio.js` projects the molecular coordinates and paints the atoms, bonds and lighting.
- `lines.txt` gives each spoken cue's start, end and text. `phonemes.txt` supplies matching pronunciations. Keep these in step with the chapter transcript and the five caption splits in `mix.py`.
- `score.py` synthesises the instruments, effects and reverb. The tune reverses at the mirror. `mix.py` lowers the score under speech and writes chapter times. It speeds up a line if needed to fit its cue. Listen again after changing the script as Piper varies between takes.

The structures follow the interactive chapters. The boiling points use the guide’s approximate whole-degree figures at one atmosphere. See [OpenStax on hydrogen bonding](https://openstax.org/books/chemistry-atoms-first-2e/pages/10-1-intermolecular-forces) and [the American Chemical Society on carvone](https://www.acs.org/molecule-of-the-week/archive/c/carvone.html).
