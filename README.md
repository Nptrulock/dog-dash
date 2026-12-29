# Dog Dash 🐶

An ad-free, wait-free, Cat Dash-style learning runner made for Wesley (age 5), built for iPad.
Live: https://nptrulock.github.io/dog-dash/

- **v2 play (Cat Dash pacing)**: each level is a short ~35-45 s auto-run that ends at a checkered finish line. **Tap to jump, tap again in the air for a higher double jump, hold to float**; swipe down (or ArrowDown) drops. Space / ArrowUp / W jump on a keyboard.
- Targets (letters, words, numbers) come in columns at ground, one-jump and double-jump heights: be at the right height when the column reaches the pup. The prompt is spoken as each column appears, and spawning never waits for audio. Math prompts lead with the problem (`5 plus 3`, `7 minus 2`, `4 plus what makes 9`) so the numbers are heard before the catch.
- Hazards about every 3 s: short orange spike rows, step-up ledges and step-downs, small spike pits, platforms, stairs, and a longer spike pit crossed on a thin floating platform. **No lives**: a spike, a wall or a pit just bumps the pup up (Boing!) and he keeps running. The first level of every world shows little **TAP** markers before each jump.
- **3 red stars per level** (one on a platform, one over a pit, one up high). They show as slots on the progress bar at the top; the map and the end screen show your best. Gold stars are still the Pup Shop currency.
- **Unlocks**: level 1 of every world (Reading, Math, and Geography) is open from the start; finishing a level opens the next one in that world. Bonus worlds open when bought. No ads, no wait timers, no day gates.
- **Reading Dash** (20 worlds × 10 levels + Star Reader Circuit + Puppy Picnic free play), **Math Dash** (20 worlds × 10 levels + Star Math Circuit + Star Nap free play), **Geography Dash** (20 worlds × 10 levels + Star Geography Circuit + Map Nap free play), **Bonus worlds** (bought with stars): Squishy Playground, Puppy Library, Comet Cove, Squishy Garden (reading) and Treat Island, Bone Bakery, Star Kennel, Puzzle Pier (math). Every world has 10 map nodes. The medal badge shows finished levels (`3/10`). The portal opens after every level in the world is finished.
- New reading practice: beginning blends, word families, rhymes, longer sentences. New math practice: word problems, tens and ones, shapes, time to the hour, coins, greater/smaller, add and subtract within 20. Geography starts with land and water, then Michigan and the Great Lakes, mountains, rivers, lakes, maps, compass directions, continents, oceans, countries, flags, and landmarks. Picture and map bubbles keep it playable for a 5-year-old who is still learning to read.
- Level 10 of the new worlds is a boss challenge. Power bones give a short magnet or shield. Free-play worlds are slower, with no hazards, and every level stays open to replay after you finish the one before.
- **Pup Shop**: 12 pups, 44 Squishy Friends, 12 hats/outfits, 10 dash trails, plus high-star items so a big star pile still has something fun to buy. The Squishies album shows every friend, including ones earned by finishing a world or a free-play level. Real-toy notes are in `docs/SQUISHIES_REAL_TOYS.md`.
- **Music**: public-domain tunes sung by a synthesized dog choir (woof / arf / yip / howl) over bass, chords, drums and a counter-melody: one per world, plus map, shop and celebration songs. Settings has a music on/off switch and a volume slider.
- **Landscape only**: the manifest is landscape, the app calls `screen.orientation.lock` where it can, and in portrait a "Turn me sideways!" screen pauses the game.
- Progress saves in `localStorage` (`dogdash.save.v2`, migrated from v1 without losing stars or items; the v1 save stays as a backup). Leaving mid-level resumes at the last checkpoint. A stale checkpoint at or after the end restarts the level, and the HUD ↻ button starts it over.
- Voice: pre-recorded `edge-tts` en-US-AvaNeural clips in `audio/`, Web Audio playback with HTML-audio and speechSynthesis fallbacks.

## Tools
- `python3 tools/gen_audio.py` — generate/refresh voice clips + `audio/manifest.js` (copies shared clips from `../wesley-reading/audio`).
- `python3 tools/make_icons.py` — render the app icons from the in-game art.
- `python3 tools/build_sw.py` — stamp `version.js` + `sw.js` (run before each deploy).
- `python3 tools/test.py [url] [--quick]` — headless checks in Chrome (iPad 1024×768, iPad-UA emulation with audio that never resolves, portrait overlay, iPhone landscape) and real WebKit (iPad); screenshots in `shots/`. (`tools/test_v1.py` is the old v1 suite.)
- Grown-ups: Settings ⚙️ → hold "open all levels" for 2 seconds.
