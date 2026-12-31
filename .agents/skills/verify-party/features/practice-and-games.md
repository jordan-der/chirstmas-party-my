# Feature: Practice Harness & 313-Game Suite

## Sub-features

- Game pack validation across all 313 games in `data/games.json`
- Multi-guest room lifecycle, scoring, and laptop offline voice fallback
- Side-by-side TV + 2 simulated phone views at `/practice.html`

## How to get to it (user POV)

Run `npm run check` for deterministic validation, or open `/practice.html` while `npm run dev` is running to watch TV + two phones play any game side by side.

## Driving it with `node:test` / Browser

1. Run `npm run check` (`node build.mjs && npm test`) and confirm `0` failures.
2. For full interactive verification, start `npm run dev`, open `/practice.html`, select a target game by English or Mandarin name, and run `node test/every.mjs` for automated guest simulation.

## Gotchas

- `npm run games` also regenerates `laptop/party.mjs`; rerun it whenever `laptop/server.js` or `data/games.json` changes so laptop and Worker bundles never diverge.
