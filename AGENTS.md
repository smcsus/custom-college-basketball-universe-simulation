# AI Agent Guide — Campus Dynasty Website

**Read `CONTEXT.md` for the complete spec.** This file is the fast on-ramp.

## One sentence

Static React reference site for a 256-school Campus Dynasty simulation universe — national titles are king, data lives in `txt/` → `npm run parse` → `public/data.json`.

## Stack

Vite 6 · React 19 · React Router 7 · single `index.css` · no backend

## Dev

```bash
npm run dev     # http://localhost:5173/
npm run parse   # after txt/ or scripts/ changes
npm run build   # verify before done
```

## All routes

| Route | Page | What it shows |
|-------|------|---------------|
| `/` | Home | Latest champ, dynasty watch, recent titles, 40-0 preview, conf grid |
| `/schools` | Schools | Searchable 256-school table |
| `/schools/:slug` | SchoolDetail | National titles (primary) + conf titles (if member) |
| `/conferences` | Conferences | 16 cards — national title stats only |
| `/conferences/:slug` | ConferenceDetail | **Member school cards = star** |
| `/conferences/:slug/history` | ConferenceHistory | Full conf/reg rankings (where data exists) |
| `/champions` | Champions | Title timeline + filters + leaders preview |
| `/champions/leaders` | TitleLeaders | Full national title rankings |
| `/perfect-seasons` | PerfectSeasons | 40-0 club by school or by year |

## Data files (source of truth)

```
txt/conferences.txt              # 16 × 16 teams
txt/national_champions.txt       # YYYY - School (W-L)
txt/team_names.txt               # School | Mascot
txt/{slug}_conference_history.txt  # optional
logos_school/                    # logo uploads
scripts/match-logos.js           # LOGO_OVERRIDES
scripts/parse-data.js            # main parser
```

## Key `data.json` keys

- `meta` — counts, years, logo info
- `schools` — all 256 programs (+ optional `conferenceChampionships`)
- `champions` — 425 national title seasons
- `allTitleLeaders` — ranked national title winners
- `dynastyLeaders` — schools with 3+ titles (Home page)
- `perfectSeasonLeaders` / `perfectSeasonChamps` — 40-0 data
- `conferences` — teams + optional `history`

## Components to reuse

`TeamLogo` · `PageHero` · `SectionHeader` · `RecordBadge` · `SchoolLink` · `StatCard`

## Design

- Dark theme, red accent (`--accent`), gold for championships (`--gold`)
- Barlow Condensed headings, Barlow body
- Preview → drill-down pattern (Champions→Leaders, Conference→History)

## Critical rules

1. National titles are the primary stat everywhere
2. Never hand-edit `public/data.json`
3. Conference championships = per-conference only (Appalachian members only, for now)
4. COY not shown in UI
5. Conference list cards = national stats only (no History badge)
6. Conference detail = member schools first, history footer last
7. Only commit/push when user asks; no Co-authored-by

## Key source files

```
src/App.jsx
src/components/Layout.jsx
src/components/UI.jsx
src/components/TeamLogo.jsx
src/pages/Home.jsx
src/pages/SchoolDetail.jsx
src/pages/Champions.jsx
src/pages/TitleLeaders.jsx
src/pages/PerfectSeasons.jsx
src/pages/ConferenceDetail.jsx
src/index.css
scripts/parse-data.js
scripts/match-logos.js
```

## Full docs

→ `CONTEXT.md` (complete website spec)
