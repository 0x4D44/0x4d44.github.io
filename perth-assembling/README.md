# Perth, Assembling

A two-minute timelapse of Perth building itself beside the Tay, from lava and ice to lights on the water. One HTML file, drawn in code with three.js: no models, images or audio.

- `index.html` is the source. The film's code is readable and sits in one module script; the last script block is three.js r180, tree-shaken and minified, inlined so that the page is a single file.
- Sections marked `E` are the engine, which `perth-assembling`, `dundee-assembling` and `aberdeen-assembling` share word for word. Sections marked `P` are Perth. A fix to the engine belongs in every page that has it.
- Everything on screen, each walking figure included, is a function of film time, so the scrubber can go anywhere. A link such as `#t=39` opens paused at that second.
- Units are metres, x east and n north of St John's Kirk. Heights are drawn 1.4 times their true size, and people 1.5 times theirs.
- Dates, the camera path, the weather and the captions are tables in `CITY`, the first thing in the script.

## What is known and what is not

The bridges are the thread: one lost in the flood that chroniclers date to 1209 or 1210 (the film uses 1210), John Mylne's of 1617 lost in October 1621, then ferries until John Smeaton's of 1766 to 1771, which stood through the ice flood of 1814 and stands today. The Battle of the Clans, thirty a side in September 1396, is in the exchequer rolls as well as the chronicles; which clans they were is still argued over. The shape of the first two bridges, the royal castle and the medieval houses is a reconstruction.

## Data

Heights come from the Scottish Public Sector LiDAR (Open Government Licence v3.0) and OS Terrain 50 (contains OS data © Crown copyright and database right 2026). Shores, streets and railways are from OpenStreetMap by way of Overture Maps (© OpenStreetMap contributors). Buildings are procedural, set along the real streets.
