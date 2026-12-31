---
name: verify-party
description: >-
  Project-local verification skill for Christmas Party (Cloudflare Workers + laptop server).
  Use to validate games, run the automated suite, drive /practice.html, capture evidence,
  and tear down cleanly before declaring a change done.
---

# Verify Christmas Party

## Launch

- **Fast local gate:** `npm run check` (validates all 313 games via `build.mjs` and runs `npm test`).
- **Interactive dev server:** `npm run dev` (Wrangler dev server) or `npm run games` (rebuilds `laptop/party.mjs`).

## Doctor

Read-only check confirming the dev worker serves the practice harness:
`curl -fsSI http://127.0.0.1:8787/practice.html`

## Drive

Follow recipes under [features/README.md](./features/README.md). For full simulated room playthroughs while `npm run dev` is running, execute `node test/every.mjs`.

## Evidence

Record exact command outputs, test counts, and screenshots under `.audit/proofs/`. Never claim verified from `build.mjs` alone when UI or room logic changed.

## Cleanup

Kill only the Wrangler or Node PID started during Launch; keep `.audit/proofs/` intact after teardown.
