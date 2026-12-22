# Aberdeen, Assembling

A two-minute timelapse of Aberdeen building itself between the Don and the Dee, from molten rock and ice to the northern lights. One HTML file, drawn in code with three.js: no models, images or audio.

- `index.html` is the source. The film's code is readable and sits in one module script; the last script block is three.js r180, tree-shaken and minified, inlined so that the page is a single file.
- Sections marked `E` are the engine, which `perth-assembling`, `dundee-assembling` and `aberdeen-assembling` share word for word. Sections marked `P` are Aberdeen. A fix to the engine belongs in every page that has it.
- Everything on screen, each walking figure included, is a function of film time, so the scrubber can go anywhere. A link such as `#t=48` opens paused at that second.
- Units are metres, x east and n north of the Mercat Cross. Heights are drawn 1.4 times their true size, and people 1.5 times theirs.
- Dates, the camera path, the weather and the captions are tables in `CITY`, the first thing in the script.

## What is known and what is not

The two rivers, today's docks, the shore and the streets are surveyed. Before the docks, the Dee spread over a wide tidal estuary below the town; its outline and its sandbanks (the inches) are drawn by judgement, as is St Katherine's Hill, which Union Street was cut through. The ground won from the estuary is added in its own years: the quays and Victoria Dock in the 1840s, and the land left when the Dee was moved south into a new channel between 1869 and 1873.

The Brig o' Balgownie, St Machar's, King's College Chapel, the Tolbooth, the Kirk of St Nicholas, the Mercat Cross, Union Bridge, the Town House, Marischal College, Girdle Ness lighthouse, the piers and the Beach Ballroom stand where they stand, modelled by hand and simplified. The Brig is shown rising in the years before 1320; sources disagree about when it was begun, and it was rebuilt about 1605. The Bridge of Dee is dated 1527, though some sources say 1530. Montrose's army sacked the town on 13 September 1644; the film shows it by smoke and marching columns. The town ports, the medieval houses, the fishing village at Torry and the clutter on the quays are reconstructions. The eleven turbines of the offshore wind farm are placed approximately, and the aurora is there because the city is known for it.

## Data

Heights come from the Scottish Public Sector LiDAR (Open Government Licence v3.0) and, where that has gaps, OS Terrain 50 (contains OS data © Crown copyright and database right 2026). Shores, streets and railways are from OpenStreetMap by way of Overture Maps (© OpenStreetMap contributors). Buildings are procedural, set along the real streets.
