import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { matchLogosToSchools, publishLogos } from './match-logos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const txtDir = path.join(root, 'txt');
const logosDir = path.join(root, 'logos_school');
const publicLogosDir = path.join(root, 'public', 'logos');

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const CONFERENCE_NAMES = new Set([
  'APPALACHIAN', 'ATLANTIC', 'EMPIRE', 'GOLDEN', 'GULF', 'LAKES', 'MIDWEST',
  'MOUNTAIN', 'NORTHEAST', 'PACIFIC', 'PATRIOT', 'PLAINS', 'SOUTH', 'SOUTHEAST',
  'SOUTHWEST', 'VALLEY',
]);

function parseConferences(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const conferences = [];
  let current = null;

  for (const line of lines) {
    if (line.startsWith('COLLEGE BASKETBALL') || line.includes('Conferences x')) continue;
    if (CONFERENCE_NAMES.has(line)) {
      if (current) conferences.push(current);
      current = { name: line, slug: slugify(line), teams: [] };
    } else if (current) {
      current.teams.push({ name: line, slug: slugify(line) });
    }
  }
  if (current) conferences.push(current);
  return conferences;
}

function parseChampions(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const champions = [];

  for (const line of lines) {
    if (line.startsWith('NATIONAL CHAMPIONS')) continue;
    const match = line.match(/^(\d{4})\s*-\s*(.+?)\s+\((\d+)-(\d+)\)$/);
    if (match) {
      const wins = parseInt(match[3], 10);
      const losses = parseInt(match[4], 10);
      champions.push({
        year: parseInt(match[1], 10),
        displayName: match[2].trim(),
        record: `${wins}-${losses}`,
        wins,
        losses,
        winPct: wins + losses > 0 ? wins / (wins + losses) : 0,
        perfectSeason: wins === 40 && losses === 0,
      });
    }
  }
  return champions;
}

function resolveSchool(displayName, schoolMap) {
  const slug = slugify(displayName);
  if (schoolMap.has(slug)) {
    return { slug, schoolName: schoolMap.get(slug).name };
  }

  let best = null;
  for (const school of schoolMap.values()) {
    if (displayName === school.name || displayName.startsWith(`${school.name} `)) {
      if (!best || school.name.length > best.name.length) best = school;
    }
  }
  if (best) return { slug: best.slug, schoolName: best.name };

  return { slug, schoolName: displayName };
}

function buildTeamIdentity(schoolName, mascot) {
  return {
    teamName: `${schoolName} ${mascot}`,
    mascot,
  };
}

function parseTeamNames(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const map = new Map();

  for (const line of lines) {
    if (line.startsWith('CAMPUS DYNASTY') || line.startsWith('School Name')) continue;
    const match = line.match(/^(.+?)\s*\|\s*(.+)$/);
    if (!match) continue;
    const schoolName = match[1].trim();
    const mascot = match[2].trim();
    map.set(slugify(schoolName), buildTeamIdentity(schoolName, mascot));
  }
  return map;
}

const confText = fs.readFileSync(path.join(txtDir, 'conferences.txt'), 'utf8');
const champText = fs.readFileSync(path.join(txtDir, 'national_champions.txt'), 'utf8');
const teamNamesText = fs.readFileSync(path.join(txtDir, 'team_names.txt'), 'utf8');

const conferences = parseConferences(confText);
const rawChampions = parseChampions(champText);
const teamNamesBySlug = parseTeamNames(teamNamesText);

const schoolMap = new Map();

for (const conf of conferences) {
  for (const team of conf.teams) {
    if (!schoolMap.has(team.slug)) {
      const identity = teamNamesBySlug.get(team.slug);
      if (!identity) {
        console.warn(`Missing team name for: ${team.name} (${team.slug})`);
      }
      schoolMap.set(team.slug, {
        name: team.name,
        slug: team.slug,
        teamName: identity?.teamName || null,
        mascot: identity?.mascot || null,
        conference: conf.name,
        conferenceSlug: conf.slug,
        titleRuns: [],
      });
    }
  }
}

const champions = rawChampions.map((raw) => {
  const { slug, schoolName } = resolveSchool(raw.displayName, schoolMap);
  const identity = teamNamesBySlug.get(slug) || buildTeamIdentity(schoolName, raw.displayName.slice(schoolName.length + 1).trim());
  return {
    year: raw.year,
    school: identity.teamName,
    schoolName,
    teamName: identity.teamName,
    mascot: identity.mascot,
    schoolSlug: slug,
    record: raw.record,
    wins: raw.wins,
    losses: raw.losses,
    winPct: raw.winPct,
    perfectSeason: raw.perfectSeason,
  };
});

for (const champ of champions) {
  const run = {
    year: champ.year,
    record: champ.record,
    wins: champ.wins,
    losses: champ.losses,
    winPct: champ.winPct,
    perfectSeason: champ.perfectSeason,
  };
  const school = schoolMap.get(champ.schoolSlug);
  if (school) {
    school.titleRuns.push(run);
  } else {
    const identity = teamNamesBySlug.get(champ.schoolSlug);
    schoolMap.set(champ.schoolSlug, {
      name: champ.schoolName,
      slug: champ.schoolSlug,
      teamName: identity?.teamName || champ.teamName,
      mascot: identity?.mascot || champ.mascot,
      conference: null,
      conferenceSlug: null,
      titleRuns: [run],
    });
  }
}

const schools = [...schoolMap.values()]
  .map((s) => {
    const titleRuns = s.titleRuns.sort((a, b) => b.year - a.year);
    const perfectSeasons = titleRuns.filter((t) => t.perfectSeason).map((t) => t.year);
    const identity = teamNamesBySlug.get(s.slug);
    return {
      ...s,
      teamName: identity?.teamName || s.teamName || null,
      mascot: identity?.mascot || s.mascot || null,
      titleRuns,
      titles: titleRuns.map((t) => t.year),
      perfectSeasons,
      perfectSeasonCount: perfectSeasons.length,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const conferencesWithTeams = conferences.map((conf) => ({
  ...conf,
  teams: conf.teams.map((team) => {
    const school = schools.find((s) => s.slug === team.slug);
    return {
      ...team,
      teamName: school?.teamName || null,
      mascot: school?.mascot || null,
    };
  }),
}));

const dynastyLeaders = schools
  .filter((s) => s.titles.length >= 3)
  .sort((a, b) => b.titles.length - a.titles.length || b.titles[0] - a.titles[0])
  .slice(0, 10)
  .map((s) => ({
    ...s,
    displayName: s.teamName || s.name,
  }));

const allTitleLeaders = schools
  .filter((s) => s.titles.length > 0)
  .sort((a, b) => b.titles.length - a.titles.length || b.titles[0] - a.titles[0] || a.name.localeCompare(b.name))
  .map((s, i) => ({
    rank: i + 1,
    slug: s.slug,
    name: s.name,
    teamName: s.teamName,
    conference: s.conference,
    conferenceSlug: s.conferenceSlug,
    titles: s.titles.length,
    latestTitle: s.titles[0],
    latestRecord: s.titleRuns[0]?.record || null,
    perfectSeasonCount: s.perfectSeasonCount,
    hasLogo: false,
  }));

const perfectSeasonChamps = champions.filter((c) => c.perfectSeason);

const perfectLeaderMap = new Map();
for (const champ of perfectSeasonChamps) {
  if (!perfectLeaderMap.has(champ.schoolSlug)) {
    const school = schoolMap.get(champ.schoolSlug);
    perfectLeaderMap.set(champ.schoolSlug, {
      slug: champ.schoolSlug,
      name: school?.name || champ.schoolName,
      teamName: school?.teamName || champ.teamName,
      mascot: school?.mascot || champ.mascot,
      conference: school?.conference || null,
      conferenceSlug: school?.conferenceSlug || null,
      years: [],
    });
  }
  perfectLeaderMap.get(champ.schoolSlug).years.push(champ.year);
}

const perfectSeasonLeaders = [...perfectLeaderMap.values()]
  .map((l) => ({ ...l, years: l.years.sort((a, b) => b - a), count: l.years.length }))
  .sort((a, b) => b.count - a.count || b.years[0] - a.years[0]);

const multiPerfectSeasonLeaders = perfectSeasonLeaders.filter((l) => l.count >= 2);

const { logoMap, version: logosVersion, unmatched } = matchLogosToSchools(schools, logosDir);
const publishedLogos = publishLogos(logoMap, logosDir, publicLogosDir);
const logoFiles = Object.fromEntries(publishedLogos);

if (unmatched.length) {
  console.warn(`Unmatched logo files (${unmatched.length}):`, unmatched.join(', '));
}

const schoolsWithLogos = schools.map((s) => ({
  ...s,
  hasLogo: logoMap.has(s.slug),
  logoFile: logoFiles[s.slug] || null,
}));

const dynastyLeadersWithLogos = dynastyLeaders.map((s) => ({
  ...s,
  hasLogo: logoMap.has(s.slug),
}));

const allTitleLeadersWithLogos = allTitleLeaders.map((s) => ({
  ...s,
  hasLogo: logoMap.has(s.slug),
}));

const perfectSeasonLeadersWithLogos = perfectSeasonLeaders.map((l) => ({
  ...l,
  hasLogo: logoMap.has(l.slug),
}));

const multiPerfectSeasonLeadersWithLogos = multiPerfectSeasonLeaders.map((l) => ({
  ...l,
  hasLogo: logoMap.has(l.slug),
}));

const championsWithLogos = champions.map((c) => ({
  ...c,
  hasLogo: logoMap.has(c.schoolSlug),
}));

const data = {
  meta: {
    name: 'Campus Dynasty',
    totalTeams: schools.length,
    totalConferences: conferences.length,
    firstYear: champions[0]?.year,
    lastYear: champions[champions.length - 1]?.year,
    totalSeasons: champions.length,
    perfectSeasons: perfectSeasonChamps.length,
    perfectSeasonSchools: perfectSeasonLeaders.length,
    multiPerfectSeasonSchools: multiPerfectSeasonLeaders.length,
    mostPerfectSeasons: perfectSeasonLeaders[0]?.count || 0,
    mostPerfectSeasonSchool: perfectSeasonLeaders[0]?.name || null,
    logosAvailable: logoMap.size,
    logosVersion,
    logoFiles,
    titleWinningSchools: allTitleLeaders.length,
  },
  conferences: conferencesWithTeams,
  champions: championsWithLogos,
  schools: schoolsWithLogos,
  dynastyLeaders: dynastyLeadersWithLogos,
  allTitleLeaders: allTitleLeadersWithLogos,
  perfectSeasonChamps: [...perfectSeasonChamps].reverse().map((c) => ({
    ...c,
    hasLogo: logoMap.has(c.schoolSlug),
  })),
  perfectSeasonLeaders: perfectSeasonLeadersWithLogos,
  multiPerfectSeasonLeaders: multiPerfectSeasonLeadersWithLogos,
};

const outDir = path.join(root, 'public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'data.json'), JSON.stringify(data, null, 2));
console.log(
  `Parsed ${conferences.length} conferences, ${schools.length} schools, ${champions.length} champions, ${perfectSeasonChamps.length} perfect seasons, ${logoMap.size} logos.`,
);
