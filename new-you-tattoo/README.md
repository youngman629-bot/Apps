# New You Tattoo

One app for iPhone, Android and web: Missouri tattoo rules in plain English, mentors taking apprentices, a moderated community, and videos, tips and tools for artists.

| Area | What it does |
|---|---|
| Guide | 15 pages on Missouri licensing, studios, consent, minors, inspections, skin and ink safety. Searchable, offline, each linked to its official source |
| Mentors | Listings from license-reviewed artists, with introductions and replies |
| Community | Seven topics, replies, reporting, blocking, word filter, staff review |
| Learn | Videos, studio notes, practice log, affidavit deadline, needle decoder, checklists |
| Members | Apprentice, artist, mentor partner, studio, parent or guardian, educator or supplier, state oversight, client |
| Review desk | Staff approve verifications, act on reports and publish videos from the phone |

## Run it
```bash
npm install
npm start          # press w for web, or scan the code with Expo Go
```
Without backend settings it opens in preview mode with sample data kept on the device. Copy `.env.example` to `.env` to connect Supabase.

## Check it
```bash
npm run typecheck && npm run lint && npm test
npm run test:db    # security rules on a throwaway local Postgres
```
Going live: [LAUNCH.md](LAUNCH.md). Store text and form answers: [STORE.md](STORE.md).
