# Maps

Maps are data, not images: a name, world type, scale, description, a `seed` and a list of markers. `components/map-view.tsx` draws the picture as SVG from that data, so there are no uploads and the same seed always gives the same map. This is the base the future interactive map / fog of war can build on (markers already have positions).

## Scales

Five scales (`MAP_SCALES` in `lib/maps.ts`), smallest to largest:

| Scale    | Size        | Covers                                               |
| -------- | ----------- | ---------------------------------------------------- |
| `city`   | Small       | A town, a building, a ship: any one place to explore |
| `region` | Medium      | The land around: roads, rivers, the places between   |
| `world`  | Large       | A planet: continents, seas, nations                  |
| `system` | Extra large | A star and what orbits it                            |
| `galaxy` | Max         | Spiral arms and star systems                         |

Each world type only gets the scales that make sense (`SCALES_BY_WORLD`, mirrored in `firestore.rules` as `scaleFitsWorld`):

- Medieval, post-apocalyptic, modern day: city, region, world
- Future civ: + solar system
- Type II civ: + solar system, galaxy

## Drawing

Each world type has its own palette (parchment, dusty wasteland, clean modern map, dark holographic blue, cosmic violet and gold). Each scale has its own terrain:

- **City**: street blocks, a river, roads between markers; walls around medieval towns, half-ruined blocks after the apocalypse.
- **Region**: land with a coast, a river, a lake, forests and hills, dashed roads between places.
- **World**: ocean with a grid; continents are random blobs plus land grown under every marker, so places never sit in the sea.
- **Solar system**: star field, the star glowing at its marker, an orbit ring through every planet/station.
- **Galaxy**: spiral arms of stars around a glowing core.

Marker kinds (`MarkerKind`) set the symbol: settlement (square), landmark (triangle), danger (red ✕), site (ring: a place to explore), planet, station (diamond), star. Marker x/y are 0–100 percentages.

## Built-in maps

`lib/map-catalog.ts`: one basic map per world type × allowed scale (18), ids `basic.{world}.{scale}`. Template dungeons add story maps of their own (`lib/dungeon-templates/maps.ts`, keyed by template id): a world map (or the star system / galaxy for the Type II templates), a couple of regions, and a map for every town or place to explore, with markers matching the template's story (floors, encounter difficulty, NPCs). They're written into the dungeon when it's created from the template (`lib/create-from-template.ts`, `sourceId: "template"`, private) and listed in the pickers under the template's name; `catalogMapsFor(world)` returns basic + template maps.

## Where maps live

- **Maps library** (`/libraries/maps`, top-level `maps` collection with `owner`): add from templates, view, open (full page with privacy + Copy link, Add to any dungeon you run, whatever its world, delete). Someone opening a shared map can save a copy.
- **Dungeons** (`dungeons/{id}/maps`): the lobby's Maps section (in The world). Import from library (your maps + built-in templates), Import from public (other people's public maps); both pickers open on the dungeon's world type with a World choice to bring in maps from any other world, Delete, and who can see each map. Players see revealed (Link/Public) maps in their own Maps section.

Copies keep a `sourceId`: `catalog:{id}`, `template`, `library-{id}` or `public-{id}`.
