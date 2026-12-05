# Wearing a photographed face

The people in `models/people.glb` are MakeHuman bodies. Their faces are painted
by MakeHuman's skin texture. `tools/face_project.py` swaps a photograph of a
face onto that texture, so a person wears a face that was made somewhere else,
such as an image generator or a photo of someone who has agreed to it. It runs
inside the people build (`tools/assets_people_mpfb.py`), so it needs your
Blender 5.2 + MPFB setup. It does not work in the browser.

## 1. The photos

Make one folder per person, named by the person's `id` in `PEOPLE` (in
`assets_people_mpfb.py`), for example `faces/ya_winter/`. Put the photos in it:

- `front.png`, the face square on. **Required.**
- `side.png`, a profile at 90 degrees. Optional. It carries the face round past
  the cheekbones toward the ear. Without it, the front photo fades out at the
  sides of the face.

What makes a good photo:

- **Even, flat light**, with no hard shadows or bright highlights. The game
  lights the face itself, so a shadow in the photo stays painted on.
- **A neutral face**, with the mouth closed and the eyes open. The game moves
  the mouth, so a smile in the photo smiles all the time.
- **Hair off the forehead and ears.** Hair in the photo is painted onto the
  skin under the game's own hair.
- **A long lens, or stand well back.** A phone held close makes the nose
  bigger than it is.
- **At least about 600 px across the face.** More is better.

Keep the folder **outside the repo**. A face may be a real person's. The build
looks in `$PEOPLE_FACES`, or in `<MPFB_SCRATCH>/faces` when that is not set.

## 2. The landmarks

Open `tools/face_pick.html` in a browser. It works offline, and the photos
never leave your machine. Load the front photo, then click the points as it
asks. Right-click takes the last point back.

| Front photo | Side photo |
|---|---|
| eye on the left of the picture (pupil) | eye (centre) |
| eye on the right of the picture | nose tip |
| nose tip | mouth corner |
| middle of the mouth | bottom of the chin |
| bottom of the chin | ear hole |

For the side photo, say which of the person's sides it shows. Then click
**Save face.json** and put the file in the person's folder. The file looks like
this:

```json
{
 "front": {"image": "front.png", "pts": {"eye_a": [412, 530], "eye_b": [610, 528], "nose": [511, 668], "mouth": [512, 770], "chin": [514, 905]}},
 "side":  {"image": "side.png", "side": "left", "pts": {"eye": [...], "nose": [...], "mouth": [...], "chin": [...], "ear": [...]}},
 "px": 2048
}
```

Optional keys:

- `"px": 2048` gives this person a 2048 px skin texture instead of 1024, for a
  sharper face. That texture holds four times the pixels, so it makes people.glb
  noticeably bigger.
- `"spread": 0.6` sets how much of the photo's own colour contrast to keep.
  `0` keeps the old skin's contrast; `1` keeps the photo's.
- `"mask": {...}` overrides `FACE_MASK` in `face_project.py`, which sets how far
  the face reaches, measured in eye distances.

## 3. Build

```
PEOPLE_FACES=/path/to/faces HOME=<scratch>/mpfb/home python tools/assets_people_mpfb.py ya_winter
```

Use the same command you normally use for the people build. The only change is
that `PEOPLE_FACES` is set. Each person with a folder logs these lines:

```
face: ya_winter - face_project: front photo, 18.3 px per cm, landmarks off by at most 6.9 px before the warp
face: ya_winter - 41616 texels from the photos -> .../tex/face_ya_winter.png
```

The texture is also saved there, so you can check it. A "landmarks off by" figure
of more than about 30 px usually means a point was clicked in the wrong place.
People without a folder keep their MakeHuman face.

How it works:

1. A camera is fitted to the landmarks, so the photo lines up with the mesh.
2. A smooth warp pulls the photo's eyes, mouth and chin onto the mesh's.
3. A depth test keeps one part of the face from showing through another.
4. The photo fades out at the hairline, the ears and the neck.
5. The photo's colours are matched to the rest of the body's skin.
6. The person's own eyelids are kept.

To run the tests (numpy and PIL only, no Blender):

```
python3 -I tools/face_project_test.py
```
