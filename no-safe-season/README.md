# No Safe Season: a Curious Doodle short

A 1:30 narrated explainer short built on this repository's data. It starts from the idea that food poisoning is a summer problem and that, in recent years, it peaked in October. It then updates that idea with MHLW's numbers up to 2025.

- **Busiest month:** October did lead from 2017 to 2021. Over 2016–2025, March is the busiest month on average (about 108 incidents a month).
- **Winter patients:** December to March accounts for 46% of patients.
- **Three season traps:**
  - Campylobacter in the warm months
  - poisonous mushrooms in October
  - norovirus in winter, including the Hyogo caterer's bento of 8 February 2025, which made 2,307 people ill
- **Three lunchbox traps:** slow cooling, moisture, and hands.

## Files

| Path | What it is |
|---|---|
| `video/no-safe-season_9x16_hq.mp4` | main cut, vertical 1080×1920, 90.5 s, H.264 + AAC, −14 LUFS |
| `video/no-safe-season_16x9_hq.mp4` | landscape 1920×1080, same timeline |
| `audio/full_mix.m4a` | narration, music and sound effects |
| `audio/music_and_sfx_only.m4a` | the same score without narration, for re-voicing |
| `storyboard.md` | scene-by-scene storyboard with beat times and image prompts, plus fact-check notes and sources |
| `posts.md` | title, caption with sources, and hashtags for posting |
| `source/script.txt` | narration script (`*word*` = caption highlight, `shown \|\| spoken` = respelling) |
| `source/film/` | the canvas film: `scenes.js` (this film), `timeline.js` (word timings), the engine and character rig, and fonts with their licenses |

## Preview the film source

```bash
python3 -m http.server -d no-safe-season/source/film
```

Then open `http://localhost:8000/?play&v` for 9:16 or `?play` for 16:9 (silent, real time), or `?t=45&v` for a still at 45 s.

## Credits and notes

- **Data:** MHLW food poisoning statistics (食中毒統計), 2016–2025 final data, as compiled in this repository (`data/months.csv`, `data/outbreaks.csv`).
- **Other sources:** Tokyo food safety guidance, CDC, MAFF, FSCJ and others, listed in `storyboard.md`.
- **Narration:** synthetic (Kokoro TTS, voice `am_michael`).
- **Score:** synthesized in code.
- **Fonts:** Gochi Hand, Patrick Hand, Kalam and Yomogi, under the SIL Open Font License (see `source/film/fonts/`).
- **Illustrative visuals:**
  - the ten person icons ("~1 in 2"; the exact figure is 2,307 of 4,832, or 47.7%)
  - the thermometer readings
  - the chart bar heights other than the labelled values
