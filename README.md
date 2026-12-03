# Dog Dash 🐶

An ad-free, wait-free, Cat Dash-style learning runner made for Wesley (age 5), built for iPad.
Live: https://nptrulock.github.io/dog-dash/

- **Steer**: touch and drag (or tap) anywhere to glide the pup up/down; ArrowUp/ArrowDown or W/S on a keyboard.
- **Reading Dash** (5 worlds × 8 levels): Letter & Phonics → CVC Word Builder → Blends & Big Words → Sentence Dash → Super Reader Mix.
- **Math Dash** (4 worlds × 8 levels): Number Catch 1–20 → Puppy Addition → Puppy Subtraction → Super Math Dash (to 20).
- **Bonus worlds** (bought with stars): Squishy Playground (reading) and Treat Island (math).
- **Pup Shop**: 8 pups, 5 Squishy Friends (Toastee S'more, Doughnut, Turkey, Blue Kitty, Creeper), 6 hats/outfits, 5 dash trails.
- No ads, no timers, no lives. Wrong catches just say "Oops, try again!"; bees in later worlds send you back to the last checkpoint instantly.
- Progress saves in `localStorage` (stars, best stars per level, 10× 3-star mastery badge per world, unlocks, settings). Leaving mid-level resumes at the last checkpoint.
- Voice: pre-recorded `edge-tts` en-US-AvaNeural clips in `audio/` (letters, phonics, words, sentences, numbers 0–20, phrases), Web Audio playback with HTML-audio and speechSynthesis fallbacks; iOS audio unlocks on the first tap. Music, barks and squishy sounds are synthesized with Web Audio.

## Tools
- `python3 tools/gen_audio.py` — generate/refresh voice clips + `audio/manifest.js` (copies shared clips from `../wesley-reading/audio`).
- `python3 tools/make_icons.py` — render the app icons from the in-game art.
- `python3 tools/build_sw.py` — stamp `version.js` + `sw.js` (run before each deploy).
- `python3 tools/test.py [url]` — headless Chrome checks on iPad (1024×768) and iPhone (390×844); screenshots in `shots/`.
- Grown-ups: Settings ⚙️ → hold "open all levels" for 2 seconds.
