# State 2954 — Frostdragon Tyrant Operations Portal (v4)

## GitHub Pages deployment
1. Extract this ZIP.
2. Upload every file in this folder to the repository root.
3. Replace files with matching names, especially `index.html`, `deployment.css`, `deployment.js`, and `deployment-data.json`.
4. Keep all media assets and `Code.gs` in the repository; the existing registration portal and Google Forms integration are retained.
5. Commit changes and wait for GitHub Pages to publish.

## v6 features
- Updated Team 1 (60 players) and Team 2 (59 player records) from the latest supplied rosters.
- Added open Team 3 for players not listed in Team 1 or Team 2 who want minimum SvS rewards; call to action supports the Top 95 goal.
- Duplicate display names are allowed when alliance labels differ (e.g. the two supplied Papi entries).
- Player rosters are sorted A–Z within each team (case-insensitive, with numeric-aware ordering); copied Discord rosters and the admin player selector use the same order.
- Tuesday reset deadline corrected to Tuesday, 15 December 2026 · 23:59 UTC.
- Operational deadline table with live countdowns for Wednesday reset and Thursday alliance check.
- Team 1 members must join K54; Team 2 members must join NEW before reset.
- All assigned members must remain in their assigned alliance until before Thursday 23:00 UTC.

## v4 features
- Responsive mobile-first and desktop command dashboard.
- My Assignment lookup with case-insensitive player search.
- Team and Alliance filters; collapsible team rosters.
- Team headcount and Alliance composition summaries.
- Player detail cards (only supplied assignment data; no invented commander roles).
- Discord-ready roster copy, browser print / Save as PDF.
- Battle briefing and roster revision / last-updated metadata.
- Local admin editor: add, edit, move, and delete players; import/export JSON; local change history.
- Mobile uses the static frost panorama by default to reduce video decoding and data use. Users can opt into motion using the existing motion control. Audio remains user-initiated.

## Important: static-site admin behavior
GitHub Pages is a static host. Admin edits are stored in the current browser's local storage only; they do not write to GitHub or a server and are not protected by account authentication. To publish an edit for all visitors, use **Export Roster JSON**, then replace `deployment-data.json` in the repository and commit it. Do not treat local admin mode as a secure multi-user admin backend.

## Updating roster data
Edit `deployment-data.json` or use the local admin editor. Each player has `name`, `alliance`, and optional `role`. Supported alliance labels: `AoA`, `BDE`, `LIL`, `IRS`; an empty string means unassigned. Preserve player names exactly as shown in-game.

## Current roster basis
- Team 1: 60 listed player records.
- Team 2: 59 listed player records.
- Team 3: open SvS support group; no players supplied yet.
- Total named roster records: 119.
- The two supplied Papi entries are retained separately because their alliance labels differ (BDE and LIL).
- No individual attendance confirmations or commander appointments have been inferred.

## Project files
- `index.html` — existing portal plus operations dashboard.
- `deployment-data.json` — roster, revision and status metadata.
- `deployment.css` — responsive command UI and print layout.
- `deployment.js` — search, filters, dashboard, exports and local admin editor.
- `Code.gs` — original Google Apps Script, preserved unchanged.
- `Frostdragon-banner.png`, MP3 and MP4 assets — original media, preserved.


## v6.0.1 update
- Added `TEAM 3 — Join SvS` to the Tuesday Reset row under Required Alliance / Action.
- Updated the Team 3 display title to `TEAM 3 — SVS` and its message to the requested minimum FDT rewards wording.


## v6.0.2 update
- Removed the separate SVS PARTICIPATION row from the Deployment Deadlines table.
- Kept the TEAM 3 — Join SvS instruction in the Tuesday Reset row.


## v6.0.3 update (16 Dec 2026)
- Replaced Team 1 and Team 2 with the latest supplied rosters.
- Team 1: 60 players; Team 2: 60 players.
- Preserved Team 3 — SVS, the Tuesday Reset Team 3 action, and all existing portal functionality.
- Bumped the local draft storage key to v6 so an older browser draft does not override the newly published roster.
