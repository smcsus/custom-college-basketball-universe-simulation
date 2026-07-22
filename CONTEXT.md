# Campus Dynasty — Complete Project Context

> **Read this first.** Full spec for the entire website — not just conferences. Also see `AGENTS.md` and `.cursor/rules/`.

---

## 1. What this is

**Campus Dynasty** is a reference website for a custom college basketball simulation universe from the **Campus Dynasty** mobile app by **Scott Johnson Studios** (App Store only).

- This is the user's **personal game universe**, not real NCAA basketball.
- **256 schools** across **16 conferences** (16 teams each).
- **425 national championship seasons** (2019–2444 as of last parse).
- **51 perfect 40-0** national title runs.
- **256 school logos** matched and published.
- **1 conference history file** so far: Appalachian (426 seasons).

**GitHub:** `https://github.com/smcsus/custom-college-basketball-universe-simulation`

### Attribution & user preferences

- README credits Campus Dynasty / Scott Johnson Studios. **App Store only** — no App Store hyperlink unless user asks.
- **Only commit when user explicitly asks.** Never add `Co-authored-by: Cursor`.
- **Never push unless user asks.**

---

## 2. Tech stack

| Layer | Technology |
|-------|------------|
| Build | Vite 6 |
| Framework | React 19 |
| Routing | React Router 7 (`BrowserRouter` in `main.jsx`) |
| Styling | Single global `src/index.css` — CSS variables, no Tailwind/CSS modules |
| Fonts | Google Fonts: **Barlow Condensed** (display/headings), **Barlow** (body) |
| Data | Static JSON — no API, no database |
| Logos | Static files in `public/logos/` |

### Commands

```bash
npm install
npm run dev          # parse + dev server → http://localhost:5173/
npm run parse        # regenerate public/data.json + publish logos
npm run build        # parse + production build → dist/
npm run preview      # preview production build
npm run generate-teams  # regenerate txt/team_names.txt from conferences.txt
```

**Rule:** After any change to `txt/` or `scripts/`, run `npm run parse`.

---

## 3. Architecture

```
txt/*.txt  +  logos_school/*
        ↓
scripts/parse-data.js  (+ match-logos.js)
        ↓
public/data.json  +  public/logos/*
        ↓
App.jsx fetches /data.json on mount
        ↓
DataContext.Provider + data prop to each page
        ↓
React pages render UI
```

### Entry points

| File | Role |
|------|------|
| `index.html` | HTML shell, font links, title "Campus Dynasty \| College Basketball" |
| `src/main.jsx` | React root, StrictMode, BrowserRouter |
| `src/App.jsx` | Fetches data, defines all routes, loading/error states |
| `src/context/DataContext.jsx` | `DataContext` + `useSiteData()` hook (used by `TeamLogo`) |
| `src/components/Layout.jsx` | Site header nav, footer, `<Outlet />` for pages |

### Data loading pattern

- `App.jsx` fetches `/data.json` once on mount.
- Most pages receive `data` as a **prop**: `<Home data={data} />`.
- `TeamLogo` uses `useSiteData()` from context for `meta.logoFiles` and cache-busting version.
- Both prop and context point to the same data object.

---

## 4. Visual design system

### Color palette (`:root` in `index.css`)

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#0d1117` | Page background |
| `--bg-card` | `#1a2230` | Panels, cards |
| `--bg-elevated` | `#151b24` | Elevated surfaces |
| `--accent` | `#d0192d` | Brand red — header border, CTAs, badges |
| `--gold` | `#f5c842` | Championships, perfect seasons, highlights |
| `--text` | `#eef2f7` | Primary text |
| `--text-muted` | `#8b97a8` | Secondary text |
| `--border` | `#2a3548` | Card borders |
| `--max-w` | `1280px` | Content max width |

### Typography

- **Display/headings:** `var(--font-display)` — Barlow Condensed, uppercase titles common
- **Body:** `var(--font-body)` — Barlow

### Key UI patterns

| Pattern | CSS classes | Used on |
|---------|-------------|---------|
| Page intro | `.page-hero`, `.eyebrow`, `.hero-sub` | Conferences, Schools, Champions, Title Leaders |
| Home hero | `.hero-banner`, `.hero-content`, `.hero-stats` | Home only |
| Panel/card | `.panel`, `.panel-title`, `.panel-note` | All pages |
| Leaderboard row | `.leaderboard`, `.leader-row`, `.rank` | Home, Champions, Conference detail |
| Data table | `.data-table`, `.table-link` | Schools, Title Leaders, Conference History |
| Stat card | `.stat-card`, `.stat-value` | Home hero stats |
| Record badge | `.record-badge`, `.perfect` + `.perfect-tag` "40-0" | Champions, school profiles |
| Highlight strip | `.highlight-strip`, `.gold-strip` | Champions, conference detail |
| Button | `.btn`, `.btn-primary`, `.btn-ghost` | CTAs throughout |
| Text link | `.text-link` | "View all →" style links |
| Team grid | `.team-grid`, `.team-card` | Conference detail |
| Title pills | `.title-pill` (gold), `.conf` (blue), `.reg` (green) | Conference team cards |

### TeamLogo component

- **Sizes:** `xs`, `sm`, `md`, `lg`, `xl`, `hero`
- Loads from `/logos/{logoFile}?v={logosVersion}`
- Falls back to **initials placeholder** if `hasLogo` is false or image fails
- Initials: first + last word of school name

---

## 5. Site navigation

Header nav (`Layout.jsx`):

| Link | Route |
|------|-------|
| Home | `/` |
| Conferences | `/conferences` |
| Schools | `/schools` |
| Champions | `/champions` |
| 40-0 Club | `/perfect-seasons` |

Header badge: always shows **latest national champion** (year, school, record).

Footer: `{conferences} conferences · {teams} teams · {firstYear}–{lastYear}`

---

## 6. Every page — purpose & behavior

### `/` — Home (`src/pages/Home.jsx`)

The landing page. Highlights the **latest national champion** prominently.

**Sections:**
1. **Hero banner** — Latest title year, champion with logo, record badge, meta description, CTAs to Champions and Conferences
2. **Hero stat cards** — Teams, Conferences, Seasons, Latest Title (linked)
3. **Dynasty Watch** — Top 10 schools with ≥3 national titles (`data.dynastyLeaders`)
4. **Most National Titles** — Bar chart of top 8 title winners
5. **Recent Champions** — Last 8 champions as cards
6. **40-0 Club preview** — Schools with multiple perfect seasons (`multiPerfectSeasonLeaders`, top 6)
7. **Conferences preview** — All 16 conferences with team count + combined national titles

### `/schools` — Schools directory (`src/pages/Schools.jsx`)

Searchable, filterable table of all 256 programs.

**Filters:**
- Text search (name, teamName, mascot)
- Conference dropdown
- Sort: name, titles, conference

**Columns:** School (logo + link), Conference, Titles, Latest Title year, Title Record

Uses `SchoolLink` component from UI.

### `/schools/:slug` — School profile (`src/pages/SchoolDetail.jsx`)

Individual program page. **National championships are the primary story.**

**Hero stats:**
- National titles count
- If titles exist: most recent year, latest record, all-time rank, perfect 40-0 count
- National titles rank within conference (if applicable)
- If `conferenceChampionships` exists and has titles: conf/reg counts + conference rank

**Sections:**
1. **Championship History** — Grid of every national title year + record badge (or empty state)
2. **{Conference} Conference Championships** — Only if `school.conferenceChampionships` has title years (Appalachian members only, for now)
3. **Conference Peers** — Other schools in same conference with their national title counts

### `/conferences` — Conference list (`src/pages/Conferences.jsx`)

Grid of 16 conference cards. **Every card looks identical:**

- Conference name
- `16 Teams` badge
- **National Titles** (combined across members)
- **Programs w/ Titles** (members with ≥1 national title)
- Preview of first 4 team names + "+12 more"

**Do NOT** show conference-history stats or History badges on list cards.

### `/conferences/:slug` — Conference detail (`src/pages/ConferenceDetail.jsx`)

**Member school cards are the star of the page.**

**Layout order:**
1. Page hero (conference name, member count, combined national titles)
2. Optional highlight strip if a member has the most national titles in conference
3. **Member Schools grid** (primary) — logo, team name, pills for national/conf/reg titles
4. Small **Conference History** footer (only if `conf.history` exists) — top 5 conf leaders + link to full rankings

**Do NOT** put large stats blocks, dual leaderboards, or season tables here.

### `/conferences/:slug/history` — Conference history drill-down (`src/pages/ConferenceHistory.jsx`)

Only exists for conferences with a `{slug}_conference_history.txt` file.

Modeled after national title leaders page:
- Summary stats (most conf titles, most reg season titles, seasons tracked)
- Two full ranking tables (all 16 members, most → least)
- Season-by-season table with decade filter

Subtitle clarifies conference scope: e.g. "Appalachian only".

### `/champions` — National champions (`src/pages/Champions.jsx`)

Full national title history hub.

**Sections:**
1. Page hero with season span and perfect season count
2. **40-0 Club** gold highlight strip → links to `/perfect-seasons`
3. **All-Time Title Leaders** preview (top 12) + link to `/champions/leaders`
4. **Filters** — decade + school dropdown
5. **Championship Results timeline** — filtered list of every title year

Uses `.champions-timeline` / `.champ-row` layout.

### `/champions/leaders` — Title leaders (`src/pages/TitleLeaders.jsx`)

Complete national title rankings (like a hall of fame table).

- Filter: minimum titles (1+, 2+, 3+, 5+, 10+)
- Table: Rank, Program (with logo + bar chart), Conference, Titles, Latest, 40-0 count
- Bar width proportional to leader's title count

**This is the pattern** conference history drill-down follows.

### `/perfect-seasons` — 40-0 Club (`src/pages/PerfectSeasons.jsx`)

Dedicated page for perfect national championship seasons.

**Hero:** Stats for perfect runs, schools with 40-0, multi-perfect schools, leader

**View toggle:**
- **By School** — Multiple perfect seasons (cards with years) + one-and-done perfects grid
- **By Year** — Timeline of every 40-0 champion

Perfect season definition: `wins === 40 && losses === 0` in parser.

---

## 7. Shared components (`src/components/`)

### `UI.jsx` exports

| Component | Props | Purpose |
|-----------|-------|---------|
| `StatCard` | label, value, sub?, to? | Clickable or static stat box |
| `TeamChip` | name, slug, titles | Small team link with title badge |
| `SchoolLink` | slug, name, teamName, hasLogo | Table row school link with logo |
| `RecordBadge` | record, perfectSeason, size | W-L display; gold "40-0" tag if perfect |
| `PageHero` | eyebrow, title, subtitle, children | Standard page header |
| `SectionHeader` | title, action | Panel header with optional right-side link |

### `TeamLogo.jsx`

See section 4. Uses `useSiteData()` for logo paths.

### `Layout.jsx`

Sticky header, nav, latest champion badge, footer. Wraps all routes via `<Outlet />`.

---

## 8. Data pipeline (`scripts/parse-data.js`)

### Input files (all in `txt/`)

| File | Required | Format |
|------|----------|--------|
| `conferences.txt` | Yes | Conference name lines + team names |
| `national_champions.txt` | Yes | `YYYY - School Name (W-L)` |
| `team_names.txt` | Yes | `School Name \| Mascot` |
| `{slug}_conference_history.txt` | Optional | See section 10 |

### Parse order

1. Parse conferences → build `schoolMap` (256 schools with conference assignment)
2. Parse team names → `teamName` = "School Mascot"
3. Parse national champions → enrich schools with `titleRuns`, compute `perfectSeason`
4. Build derived lists: `dynastyLeaders`, `allTitleLeaders`, `perfectSeasonLeaders`, etc.
5. Match logos (`match-logos.js`) → `hasLogo`, `logoFiles`, `logosVersion`
6. Load conference histories (auto-discover `*_conference_history.txt`)
7. Apply `conferenceChampionships` to member schools only
8. Write `public/data.json`

### School resolution (`resolveSchool`)

Maps champion display names (e.g. "Duke Blue Devils") to school slugs via:
1. Direct slug match
2. Prefix match against school names in map

### Slug function

```js
name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// "East Tennessee State" → "east-tennessee-state"
// "Loyola (MD)" → "loyola-md"
```

### The 16 conferences

`APPALACHIAN`, `ATLANTIC`, `EMPIRE`, `GOLDEN`, `GULF`, `LAKES`, `MIDWEST`, `MOUNTAIN`, `NORTHEAST`, `PACIFIC`, `PATRIOT`, `PLAINS`, `SOUTH`, `SOUTHEAST`, `SOUTHWEST`, `VALLEY`

---

## 9. `data.json` — complete schema

### `meta`

```json
{
  "name": "Campus Dynasty",
  "totalTeams": 256,
  "totalConferences": 16,
  "firstYear": 2019,
  "lastYear": 2444,
  "totalSeasons": 425,
  "perfectSeasons": 51,
  "perfectSeasonSchools": 42,
  "multiPerfectSeasonSchools": 8,
  "mostPerfectSeasons": 4,
  "mostPerfectSeasonSchool": "Duke",
  "logosAvailable": 256,
  "logosVersion": "hash-string",
  "logoFiles": { "duke": "duke.png", ... },
  "titleWinningSchools": 180
}
```

### `schools[]` — every program

```json
{
  "slug": "duke",
  "name": "Duke",
  "teamName": "Duke Blue Devils",
  "mascot": "Blue Devils",
  "conference": "ATLANTIC",
  "conferenceSlug": "atlantic",
  "titles": [2392, 2391, 2390],
  "titleRuns": [
    { "year": 2392, "record": "40-0", "wins": 40, "losses": 0, "winPct": 1, "perfectSeason": true }
  ],
  "perfectSeasons": [2392, 2344],
  "perfectSeasonCount": 2,
  "hasLogo": true,
  "logoFile": "duke.png",
  "conferenceChampionships": null
}
```

`conferenceChampionships` only on members of conferences with history files:

```json
"conferenceChampionships": {
  "conferenceSlug": "appalachian",
  "conferenceName": "APPALACHIAN",
  "confTitles": 63,
  "confTitleYears": [2444, 2443],
  "regSeasonTitles": 65,
  "regSeasonTitleYears": [2444, 2441]
}
```

### `champions[]` — one per season

```json
{
  "year": 2444,
  "school": "Kentucky Wildcats",
  "schoolName": "Kentucky",
  "teamName": "Kentucky Wildcats",
  "mascot": "Wildcats",
  "schoolSlug": "kentucky",
  "record": "34-6",
  "wins": 34,
  "losses": 6,
  "winPct": 0.85,
  "perfectSeason": false,
  "hasLogo": true
}
```

Champions array is in **chronological order** (oldest first). Pages often `.reverse()` or `.slice(-N)` for recent.

### `allTitleLeaders[]` — national title rankings

Schools with ≥1 title, sorted most → least:

```json
{
  "rank": 1,
  "slug": "duke",
  "name": "Duke",
  "teamName": "Duke Blue Devils",
  "conference": "ATLANTIC",
  "conferenceSlug": "atlantic",
  "titles": 34,
  "latestTitle": 2392,
  "latestRecord": "40-0",
  "perfectSeasonCount": 4,
  "hasLogo": true
}
```

### `dynastyLeaders[]`

Schools with **≥3 national titles**, top 10, used on Home page.

### `perfectSeasonLeaders[]` / `multiPerfectSeasonLeaders[]`

Grouped by school with `years[]` and `count`. Multi = count ≥ 2.

### `perfectSeasonChamps[]`

Chronological 40-0 champions (reversed in output for display).

### `conferences[]`

```json
{
  "name": "APPALACHIAN",
  "slug": "appalachian",
  "teams": [{ "name": "...", "slug": "...", "teamName": "...", "mascot": "..." }],
  "history": { ... }  // null if no history file
}
```

---

## 10. Conference history (optional feature)

Only `txt/appalachian_conference_history.txt` exists (426 seasons, 2019–2444).

### Source format

```
2019: Conf: Liberty | Reg: George Mason | COY: Andre Burke
```

### Rules

1. **Per-conference only** — stats attach only to that conference's 16 members
2. **COY not used** — in source txt for future, not parsed or displayed (coaches can't be mapped to schools)
3. **Auto-discovery** — add `txt/{slug}_conference_history.txt` + `npm run parse`
4. **UI scope** — list cards don't show it; detail page has small footer; drill-down at `/conferences/:slug/history`; school profiles show section for members with titles

### `conferences[].history` shape

```json
{
  "seasonCount": 426,
  "firstYear": 2019,
  "lastYear": 2444,
  "seasons": [{ "year": 2444, "confChampion": {...}, "regSeasonChampion": {...} }],
  "confTitleLeaders": [{ "slug": "...", "rank": 1, "count": 63, "teamName": "...", "hasLogo": true }],
  "regSeasonLeaders": [{ "slug": "...", "rank": 1, "count": 65, ... }]
}
```

Leader arrays include **all 16 members** ranked most → least (including 0-title teams).

---

## 11. Logo system (`scripts/match-logos.js`)

### Flow

1. User adds files to `logos_school/`
2. `matchLogosToSchools()` maps filenames → school slugs
3. `publishLogos()` copies to `public/logos/`
4. Parser sets `hasLogo`, `logoFile` on schools; `meta.logoFiles` and `meta.logosVersion` for cache busting

### Matching priority

1. **`LOGO_OVERRIDES`** dict — explicit `filename → slug` (primary tool for fixes)
2. Normalized filename heuristics (school name in filename, etc.)

### Adding/fixing a logo

```js
// scripts/match-logos.js
'Weird_File_Name.png': 'school-slug',
```

Then `npm run parse`.

### Known unmatched (ignore)

- `detroitmercy_2001.jpg`
- `1632232420604.png`
- `cincinnati-aluminum-embossed-football-logo-emblem-2__81393.jpg`

---

## 12. UI/UX principles (do not regress)

### Information hierarchy

1. **National championships** are the most important stat site-wide
2. **School/team profiles** are the destination — most things link to `/schools/:slug`
3. **Conference history** is secondary, scoped, and drill-down only
4. **Preview → full rankings** pattern: Home→Champions→Leaders, Conference→History, Champions→Leaders

### Display conventions

- Show `teamName` (e.g. "Duke Blue Devils") in UI; `name` (e.g. "Duke") as subtitle when different
- Conference names are ALL CAPS in data: "APPALACHIAN", "ATLANTIC"
- Perfect seasons always highlighted in gold with "40-0" tag
- Empty states should be friendly, not broken-looking

### What NOT to do

- ❌ Hand-edit `public/data.json`
- ❌ Show COY (Coach of the Year)
- ❌ Put conference history front-and-center on conference list or detail
- ❌ Attach conference stats to schools outside their conference
- ❌ Auto-commit or Co-authored-by commits
- ❌ Add Tailwind or new CSS frameworks
- ❌ Create backend/API — this is a static site

---

## 13. Common workflows

### Add new national champion years

```
1. Append to txt/national_champions.txt:
   2445 - School Name (38-2)
2. npm run parse
```

### Add a school logo

```
1. Drop file in logos_school/
2. Add LOGO_OVERRIDES entry if needed
3. npm run parse
```

### Add conference history for a new conference

```
1. Create txt/atlantic_conference_history.txt (same format as Appalachian)
2. npm run parse
3. Verify 16 members get conferenceChampionships
```

### Regenerate team names

```
npm run generate-teams   # from conferences.txt
npm run parse
```

### Add a new page/route

```
1. Create src/pages/NewPage.jsx (receive data prop)
2. Add route in App.jsx
3. Add nav link in Layout.jsx if needed
4. Add styles to index.css following existing patterns
5. Update this file + AGENTS.md
```

---

## 14. Project layout

```
CBB/
├── txt/                          # SOURCE OF TRUTH
│   ├── conferences.txt
│   ├── national_champions.txt
│   ├── team_names.txt
│   └── appalachian_conference_history.txt
├── logos_school/                 # Raw logo uploads
├── public/
│   ├── data.json                 # GENERATED
│   └── logos/                    # GENERATED
├── scripts/
│   ├── parse-data.js             # Main parser
│   ├── match-logos.js            # Logo matching + LOGO_OVERRIDES
│   └── generate-team-names.js
├── src/
│   ├── App.jsx                   # Routes + data fetch
│   ├── main.jsx
│   ├── index.css                 # ALL styles
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── TeamLogo.jsx
│   │   └── UI.jsx
│   ├── context/DataContext.jsx
│   └── pages/
│       ├── Home.jsx
│       ├── Conferences.jsx
│       ├── ConferenceDetail.jsx
│       ├── ConferenceHistory.jsx
│       ├── Schools.jsx
│       ├── SchoolDetail.jsx
│       ├── Champions.jsx
│       ├── TitleLeaders.jsx
│       └── PerfectSeasons.jsx
├── CONTEXT.md                    # This file
├── AGENTS.md                     # AI quick-start
├── README.md                     # User-facing quick start
└── .cursor/rules/                # Cursor IDE rules
```

---

## 15. Current universe snapshot

| Stat | Value |
|------|-------|
| Schools | 256 |
| Conferences | 16 |
| National champion seasons | 425 (2019–2444) |
| Perfect 40-0 titles | 51 |
| Logos matched | 256 |
| Conference histories | 1 (Appalachian, 426 seasons) |
| Top national titles | Duke leads (34) |
| Notable | Creighton 40-0 in 2438 |

---

## 16. Related docs

| File | Audience |
|------|----------|
| `README.md` | Quick start for humans |
| `AGENTS.md` | AI agent quick-start |
| `.cursor/rules/campus-dynasty-core.mdc` | Always-on Cursor rules |
| `.cursor/rules/data-and-parser.mdc` | txt/ and scripts/ work |
| `.cursor/rules/react-ui.mdc` | src/ UI work |
| `.cursor/rules/conference-history.mdc` | Conference history feature |
| `.cursor/rules/git-workflow.mdc` | Git/commit rules |

---

*Last updated: full website context including all pages, components, data schema, design system, and workflows.*
