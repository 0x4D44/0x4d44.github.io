# Edinburgh, Assembling

A two-minute timelapse of Edinburgh building itself, from volcanoes to a lit skyline. One HTML file, drawn in code with three.js: no models, images or audio.

- `index.html` is the source. The film's code is readable and sits in one module script; the last script block is three.js r180, tree-shaken and minified, inlined so that the page is a single file.
- Everything on screen is a function of film time, so the scrubber can go anywhere. A link such as `#t=95` opens paused at that second.
- Units are metres, x east and n north of Waverley. Heights are drawn 1.4 times their true size.
- The camera path, moods and day length are tables at the top of section 8. Dates are in the clock table in section 1.

The hills and cliffs hang on control points: spot heights, and the lip and foot of each cliff. Those for Castle Rock, Salisbury Crags, Arthur's Seat and Calton Hill were measured from the Scottish Public Sector LiDAR (Phase 5, 50 cm). Contains public sector information licensed under the Open Government Licence v3.0. The rock, the houses and the streets' buildings are procedural. Landmark positions were checked against Overture Maps and OpenStreetMap data.
