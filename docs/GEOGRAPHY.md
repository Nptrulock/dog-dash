# Geography Dash accuracy notes

Geography Dash is picture-first so a 5-year-old can play while still learning to read. Spoken prompts are short catch lines in the same AvaNeural voice as the rest of Dog Dash, and they start with the question (`Catch the land!`, `Catch Michigan!`) instead of a lead-in such as `What is`.

Level 1 of each world shows the matching picture once, as an introduction. Later levels ask him to listen and catch the right picture, or show a different clue: a landmark for its flag, a flag for its country, or a highlighted place on a world map or Great Lakes map. The speaker button repeats the prompt. The first correct catch of an item in a level plays a short fun fact without stopping the run.

Map outlines are simplified from Natural Earth 50m data, which is public domain. Europe is drawn as the familiar western shape; Russia is shown with Asia so the Europe outline is not stretched across the top of the map.

## Curriculum

| World | Name | Teaches |
| --- | --- | --- |
| g1 | Land and Water Bay | Land, water, islands, peninsulas |
| g2 | Michigan Mitten | Michigan’s mitten shape, Florida as a contrast, Great Lakes intro |
| g3 | Great Lakes Trail | Lake Superior, Michigan, Huron, Erie, Ontario |
| g4 | Mountain Meadow | Mountains, hills, valleys, plains |
| g5 | River Run | Rivers, lakes, oceans, waterfalls |
| g6 | Lake Lagoon | Lakes, ponds, islands, bays |
| g7 | Map Maker | Maps, globes, compass, simple map symbols |
| g8 | Compass Cove | North, south, east, west |
| g9 | Continent Quest | Seven continents |
| g10 | Ocean Odyssey | Pacific, Atlantic, Indian, Southern, Arctic |
| g11 | North America | United States, Canada, Mexico and their flags |
| g12 | Country Catch | Well-known country flags |
| g13 | Flag Parade | More flags, including look-alike tricolors |
| g14 | Landmark Lane | Famous world and U.S. landmarks |
| g15 | Michigan Hometown | Mackinac Bridge, Sleeping Bear Dunes, Tahquamenon Falls, Great Lakes |
| g16 | Where in the World | Match a landmark to its country flag |
| g17 | Globe Spinner | Continents and oceans together |
| g18 | Flag and Country | Match flags to countries |
| g19 | Landmark Mix | Landmarks, flags, maps, Michigan places |
| g20 | Geography Summit | Mixed review and boss level |

Star Geography Circuit (`gE`) and Map Nap free play (`gF`) sit after the 20 worlds, like the other sections.

## Facts used in the game

- There are seven continents: North America, South America, Europe, Africa, Asia, Australia, Antarctica.
- There are five oceans: Pacific (largest), Atlantic, Indian, Southern, Arctic (smallest).
- The Great Lakes, west to east / size: Superior (largest), Huron, Michigan, Erie, Ontario (smallest). Lake Michigan is the only Great Lake entirely in the United States.
- Michigan’s Lower Peninsula is the familiar mitten; the Upper Peninsula sits above it. The Mackinac Bridge joins the two peninsulas. Mackinac is pronounced Mackinaw.
- Canada is north of the United States; Mexico is south of the United States.
- On a standard map or compass, north is up, south is down, east is right, west is left.
- Landmark countries: Statue of Liberty, Mount Rushmore, Golden Gate Bridge — United States; Eiffel Tower — France; Big Ben — United Kingdom; Great Wall — China; Pyramids — Egypt; Taj Mahal — India; Sydney Opera House — Australia; Christ the Redeemer — Brazil; Colosseum — Italy.

## How the pictures were checked

Continent, country, Michigan, and Great Lakes drawings are simplified north-up outlines meant to stay recognizable at bubble size. Flags follow the official layouts used for kids’ geography:

- United States: 13 stripes, blue canton
- Canada: red-white-red with a maple leaf
- Mexico, France, Italy, Ireland: vertical tricolors in the correct color order
- United Kingdom: Union Jack
- Japan: white field, red disc
- Brazil: green field, yellow diamond, blue circle
- Australia: blue field, Union Jack canton, stars
- Germany: black-red-gold horizontal
- Spain: red-yellow-red horizontal
- India: saffron-white-green with a navy wheel
- China: red field with yellow stars
- Egypt: red-white-black with a gold emblem
- Greece: blue and white stripes with a canton cross

Pronunciation overrides in `tools/gen_audio.py` keep Mackinac as Mackinaw and keep place names such as Huron, Eiffel, and Tahquamenon in the spoken clips.
