# Campus Dynasty

A college basketball reference site based on gameplay from the Campus Dynasty mobile app by Scott Johnson Studios (App Store only). This project tracks a custom universe from that game: 256 schools across 16 conferences, national champions, title leaders, and perfect 40-0 seasons.

## Stack

- Vite + React + React Router
- Data parsed from text files in `txt/`

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:5173/`. The `dev` script runs the data parser before starting Vite.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Parse data and start the dev server |
| `npm run build` | Parse data and build for production |
| `npm run preview` | Preview the production build |
| `npm run parse` | Regenerate `public/data.json` and publish logos |
| `npm run generate-teams` | Regenerate `txt/team_names.txt` from conferences |

## Data

Source files live in `txt/`:

- `conferences.txt` — 16 conferences, 256 schools
- `national_champions.txt` — title history by year
- `team_names.txt` — school names and mascots
- `{slug}_conference_history.txt` — optional per-conference history (Appalachian exists; see `CONTEXT.md`)

Logo source files go in `logos_school/`. Running `npm run parse` matches them to schools and copies them to `public/logos/`. Filename overrides are configured in `scripts/match-logos.js`.

## Project layout

```
txt/              Source data
logos_school/     Logo source files
public/           Generated data.json and logos
scripts/          Parse and logo-matching scripts
src/              React app
```

## Pages

- `/` — Home
- `/conferences` — Conference list and detail
- `/conferences/:slug/history` — Full conference championship rankings (where history data exists)
- `/schools` — School directory and profiles
- `/champions` — Full title history
- `/champions/leaders` — Schools ranked by titles
- `/perfect-seasons` — 40-0 seasons

## Project context (for developers & AI)

- **`CONTEXT.md`** — Complete website spec: all pages, data schema, design system, workflows
- **`AGENTS.md`** — AI agent quick-start
- **`.cursor/rules/`** — Cursor rules (core, UI, data, logos, conferences, git)
