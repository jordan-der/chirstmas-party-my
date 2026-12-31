# AGENTS.md

Lean root rules for **Christmas Party** (313-game Cloudflare Workers + laptop party game).

Run `npm run check` before declaring any change done. For live practice-room verification and User-POV flows, load `.agents/skills/verify-party/SKILL.md`.

## Rule-to-Enforcer Table

| Rule | Enforced By |
| --- | --- |
| Every game definition in `data/games.json` passes schema and pack generation | `build.mjs` |
| All 45+ behavioral game, room, and laptop tests pass | `npm test` |
| Unified gate runs identically locally and in CI on every PR | `.github/workflows/ci.yml` |
| Pause before running `wrangler deploy` or publishing production worker updates | `judgment (irreducible)` |
