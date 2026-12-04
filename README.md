# Anime Wrapped 2026

A Next.js MVP for manually entering a 2026 anime watch history and generating a shareable recap card.

## Requirements
- Node.js 20.9+
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Current features
- Search anime through the AniList GraphQL API.
- Select an anime and enter episodes watched, personal rating, and status.
- Save watch history in browser localStorage.
- Calculate anime count, episode count, estimated watch hours, average rating, and top genres.
- Generate and download a PNG recap card.

## Notes
- This first MVP stores data only in the current browser. Clearing browser storage removes it; it is not yet synced across devices.
- Watch hours are estimated at 24 minutes per episode and should be labelled as estimates.
- Anime metadata and artwork are fetched from AniList. Review AniList's API and artwork terms before public/commercial launch.
- The current genre calculation counts episodes watched for each anime under each of that anime's genres. It is an approximation, not a per-episode genre classification.

## Next development steps
1. Add character search and favourite character selection.
2. Add more card templates and multi-card export.
3. Add Supabase accounts and cloud persistence.
4. Add input validation and better mobile UX.
