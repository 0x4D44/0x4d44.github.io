# Dundee, Assembling

A two-minute timelapse of Dundee building itself above the Tay, from lava and ice to lights on the firth. One HTML file, drawn in code with three.js: no models, images or audio.

- `index.html` is the source. The film's code is readable and sits in one module script; the last script block is three.js r180, tree-shaken and minified, inlined so that the page is a single file.
- Sections marked `E` are the engine, which `perth-assembling`, `dundee-assembling` and `aberdeen-assembling` share word for word. Sections marked `P` are Dundee. A fix to the engine belongs in every page that has it.
- Everything on screen, each walking figure included, is a function of film time, so the scrubber can go anywhere. A link such as `#t=54` opens paused at that second.
- Units are metres, x east and n north of the old town. Heights are drawn 1.4 times their true size, and people 1.5 times theirs.
- Dates, the camera path, the weather and the captions are tables in `CITY`, the first thing in the script.

## What is known and what is not

The Law, the shore and the streets are surveyed. The old shoreline, which ran close under the High Street, is drawn from old maps, and the ground won from the firth since is added in its own years: the docks from 1815, the railway yards and Victoria Dock after them, the western esplanade, and the filling of the old docks for the road bridge of 1966.

The Old Steeple (about 1460 to 1490), William Adam's Town House (1732 to 1932), the Royal Arch, the mills and Cox's Stack stand where they stood. The first Tay Bridge opened on 1 June 1878; its high girders fell on 28 December 1879 with a train on them and nobody aboard survived. The film shows the fall from a distance. The stumps beside the present bridge are the first bridge's piers. The town wall is drawn at the end of the sixteenth century, which is the usual date for the one gate that survives; when the circuit was begun is not certain. The harbour before 1815, the castle and the medieval houses are reconstructions, and the *Discovery* and V&A Dundee are placed within about 80 metres of their true berths.

## Data

Heights come from the Scottish Public Sector LiDAR (Open Government Licence v3.0) and OS Terrain 50 (contains OS data © Crown copyright and database right 2026). Shores, streets and railways are from OpenStreetMap by way of Overture Maps (© OpenStreetMap contributors). Buildings are procedural, set along the real streets.
