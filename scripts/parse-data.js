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

function resolveConferenceSchool(displayName, schoolMap) {
  const { slug, schoolName } = resolveSchool(displayName.trim(), schoolMap);
  const school = schoolMap.get(slug);
  const identity = teamNamesBySlug.get(slug);
  return {
    slug,
    name: school?.name || schoolName,
    teamName: school?.teamName || identity?.teamName || displayName.trim(),
  };
}

function parseConferenceHistorySeasons(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const seasons = [];
  const seasonRe = /^(\d{4}):\s*Conf:\s*(.+?)\s*\|\s*Reg:\s*(.+?)\s*\|\s*COY:\s*(.+)$/;

  for (const line of lines) {
    if (/^=+$/.test(line)) continue;
    if (/conference champion\s*\|/i.test(line)) continue;
    if (/conference\s*-\s*history/i.test(line)) continue;

    const match = line.match(seasonRe);
    if (!match) {
      console.warn(`Could not parse conference history line: ${line}`);
      continue;
    }

    seasons.push({
      year: parseInt(match[1], 10),
      confChampionName: match[2].trim(),
      regSeasonChampionName: match[3].trim(),
    });
  }

  return seasons;
}

function buildConferenceHistory(rawSeasons, schoolMap, logoMap, confTeams = []) {
  const enrichSchool = (name) => {
    const resolved = resolveConferenceSchool(name, schoolMap);
    return { ...resolved, hasLogo: logoMap.has(resolved.slug) };
  };

  const seasons = rawSeasons
    .map((season) => ({
      year: season.year,
      confChampion: enrichSchool(season.confChampionName),
      regSeasonChampion: enrichSchool(season.regSeasonChampionName),
    }))
    .sort((a, b) => b.year - a.year);

  const tallySchoolTitles = (key) => {
    const counts = new Map();
    for (const season of seasons) {
      const school = season[key];
      counts.set(school.slug, (counts.get(school.slug) || 0) + 1);
    }

    return confTeams
      .map((team) => {
        const school = schoolMap.get(team.slug);
        return {
          slug: team.slug,
          name: school?.name || team.name,
          teamName: school?.teamName || null,
          count: counts.get(team.slug) || 0,
          hasLogo: logoMap.has(team.slug),
        };
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .map((entry, i) => ({ ...entry, rank: i + 1 }));
  };

  const years = rawSeasons.map((s) => s.year);

  return {
    seasons,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    seasonCount: seasons.length,
    confTitleLeaders: tallySchoolTitles('confChampion'),
    regSeasonLeaders: tallySchoolTitles('regSeasonChampion'),
  };
}

function loadConferenceHistories(txtDir, schoolMap, logoMap, conferences) {
  const histories = new Map();
  const confBySlug = new Map(conferences.map((c) => [c.slug, c]));
  if (!fs.existsSync(txtDir)) return histories;

  for (const file of fs.readdirSync(txtDir)) {
    if (!file.endsWith('_conference_history.txt')) continue;
    const slug = file.replace('_conference_history.txt', '');
    const text = fs.readFileSync(path.join(txtDir, file), 'utf8');
    const rawSeasons = parseConferenceHistorySeasons(text);
    if (rawSeasons.length) {
      const conf = confBySlug.get(slug);
      histories.set(slug, buildConferenceHistory(rawSeasons, schoolMap, logoMap, conf?.teams || []));
    }
  }

  return histories;
}

function normalizeTournamentResult(result) {
  return result
    .replace(/Super Sixteen/g, 'Sweet 16')
    .replace(/Excellent Eight/g, 'Elite Eight')
    .replace(/Finishing Four/g, 'Final Four')
    .replace(/Terrific Two/g, 'National Runner-Up')
    .replace(/\bNat\. Champions\b/g, 'National Champions');
}

function parseSchoolHistorySeasons(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const seasons = [];
  const seasonRe = /^(\d{4})\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+)$/;

  for (const line of lines) {
    if (/^---/.test(line)) continue;
    if (/END OF HISTORY/i.test(line)) continue;
    if (/^Format:/i.test(line)) continue;
    if (/Compiled from/i.test(line)) continue;
    if (/BASKETBALL HISTORY/i.test(line)) continue;
    if (/Program totals/i.test(line)) continue;

    const match = line.match(seasonRe);
    if (!match) {
      if (line.includes('|')) console.warn(`Could not parse school history line: ${line}`);
      continue;
    }

    const record = match[2].trim();
    const recordMatch = record.match(/^(\d+)-(\d+)$/);
    const wins = recordMatch ? parseInt(recordMatch[1], 10) : null;
    const losses = recordMatch ? parseInt(recordMatch[2], 10) : null;
    const result = normalizeTournamentResult(match[3].trim());
    const coach = match[4].trim();

    seasons.push({
      year: parseInt(match[1], 10),
      record,
      wins,
      losses,
      winPct: wins != null && wins + losses > 0 ? wins / (wins + losses) : null,
      result,
      coach,
      coachSlug: slugify(coach),
      nationalChampion: /National Champions/i.test(result),
      conferenceChampion: /Conf\.?\s*Champions/i.test(result),
      perfectSeason: (wins === 40 && losses === 0) || /\b40-0\b/.test(result),
      madeTournament: !/No Tournament Bid/i.test(result),
    });
  }

  return seasons;
}

function buildCoachProfile(name, coachSeasons) {
  const sorted = [...coachSeasons].sort((a, b) => b.year - a.year);
  const years = coachSeasons.map((s) => s.year);
  const nationalTitleYears = coachSeasons
    .filter((s) => s.nationalChampion)
    .map((s) => s.year)
    .sort((a, b) => b - a);
  const confTitleYears = coachSeasons
    .filter((s) => s.conferenceChampion)
    .map((s) => s.year)
    .sort((a, b) => b - a);
  const perfectSeasonYears = coachSeasons
    .filter((s) => s.perfectSeason)
    .map((s) => s.year)
    .sort((a, b) => b - a);
  const wins = coachSeasons.reduce((sum, s) => sum + (s.wins || 0), 0);
  const losses = coachSeasons.reduce((sum, s) => sum + (s.losses || 0), 0);
  const withRecords = coachSeasons.filter((s) => s.wins != null);
  const bestSeason = withRecords.length
    ? [...withRecords].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)[0]
    : null;
  const worstSeason = withRecords.length
    ? [...withRecords].sort((a, b) => a.winPct - b.winPct || b.losses - a.losses)[0]
    : null;

  return {
    slug: slugify(name),
    name,
    seasons: coachSeasons.length,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    wins,
    losses,
    record: `${wins}-${losses}`,
    winPct: wins + losses > 0 ? wins / (wins + losses) : null,
    nationalTitles: nationalTitleYears.length,
    nationalTitleYears,
    confTitles: confTitleYears.length,
    confTitleYears,
    perfectSeasons: perfectSeasonYears.length,
    perfectSeasonYears,
    tournamentAppearances: coachSeasons.filter((s) => s.madeTournament).length,
    bestSeason: bestSeason
      ? { year: bestSeason.year, record: bestSeason.record, result: bestSeason.result }
      : null,
    worstSeason: worstSeason
      ? { year: worstSeason.year, record: worstSeason.record, result: worstSeason.result }
      : null,
    seasonLog: sorted.map((s) => ({
      year: s.year,
      record: s.record,
      result: s.result,
      nationalChampion: s.nationalChampion,
      conferenceChampion: s.conferenceChampion,
      perfectSeason: s.perfectSeason,
      madeTournament: s.madeTournament,
    })),
  };
}

function parseSchoolHistoryFile(text) {
  const lines = text.split('\n');
  const bioParagraphs = [];
  const bodyLines = [];
  let mode = 'header';
  let currentParagraph = [];

  const flushParagraph = () => {
    if (currentParagraph.length) {
      bioParagraphs.push(currentParagraph.join(' '));
      currentParagraph = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (mode === 'header') {
      if (/^Bio:?$/i.test(line)) {
        mode = 'bio';
      }
      continue;
    }
    if (mode === 'bio') {
      if (/^Format:/i.test(line) || /^\d{4}\s*\|/.test(line) || /^---/.test(line)) {
        flushParagraph();
        mode = 'body';
        if (line) bodyLines.push(rawLine);
        continue;
      }
      if (!line) {
        flushParagraph();
        continue;
      }
      currentParagraph.push(line);
      continue;
    }
    bodyLines.push(rawLine);
  }

  flushParagraph();

  return {
    bio: bioParagraphs.join('\n\n').trim() || null,
    seasons: parseSchoolHistorySeasons(bodyLines.join('\n')),
  };
}

const TOURNAMENT_FINISHES = [
  { key: 'nationalChampions', label: 'National Champions', pattern: /National Champions/i },
  { key: 'nationalRunnerUp', label: 'National Runner-Up', pattern: /National Runner-Up/i },
  { key: 'finalFour', label: 'Final Four', pattern: /Final Four/i },
  { key: 'eliteEight', label: 'Elite Eight', pattern: /Elite Eight/i },
  { key: 'sweet16', label: 'Sweet 16', pattern: /Sweet 16/i },
  { key: 'secondRound', label: 'Second Round', pattern: /Second Round/i },
  { key: 'firstRound', label: 'First Round', pattern: /First Round/i },
];

function classifyTournamentFinish(result) {
  for (const finish of TOURNAMENT_FINISHES) {
    if (finish.pattern.test(result)) return finish.key;
  }
  return null;
}

function buildTournamentFinishCounts(rawSeasons) {
  const counts = Object.fromEntries(TOURNAMENT_FINISHES.map((f) => [f.key, 0]));

  for (const season of rawSeasons) {
    if (!season.madeTournament) continue;
    const key = classifyTournamentFinish(season.result);
    if (key) counts[key] += 1;
  }

  return TOURNAMENT_FINISHES.map((f) => ({
    key: f.key,
    label: f.label,
    count: counts[f.key],
  })).filter((f) => f.count > 0);
}

function buildSchoolProgramHistory(rawSeasons, bio = null) {
  const seasons = [...rawSeasons].sort((a, b) => b.year - a.year);
  const years = rawSeasons.map((s) => s.year);

  const nationalTitleYears = rawSeasons
    .filter((s) => s.nationalChampion)
    .map((s) => s.year)
    .sort((a, b) => b - a);
  const confTitleYears = rawSeasons
    .filter((s) => s.conferenceChampion)
    .map((s) => s.year)
    .sort((a, b) => b - a);
  const perfectSeasonYears = rawSeasons
    .filter((s) => s.perfectSeason)
    .map((s) => s.year)
    .sort((a, b) => b - a);

  const coachMap = new Map();
  for (const season of rawSeasons) {
    if (!coachMap.has(season.coach)) coachMap.set(season.coach, []);
    coachMap.get(season.coach).push(season);
  }

  const coaches = [...coachMap.entries()]
    .map(([name, coachSeasons]) => buildCoachProfile(name, coachSeasons))
    .sort(
      (a, b) =>
        b.nationalTitles - a.nationalTitles ||
        b.seasons - a.seasons ||
        a.name.localeCompare(b.name),
    )
    .map((coach, i) => ({ ...coach, rank: i + 1 }));

  const withRecords = rawSeasons.filter((s) => s.wins != null);
  const bestSeason = withRecords.length
    ? [...withRecords].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)[0]
    : null;
  const worstSeason = withRecords.length
    ? [...withRecords].sort((a, b) => a.winPct - b.winPct || b.losses - a.losses)[0]
    : null;

  const totalWins = rawSeasons.reduce((sum, s) => sum + (s.wins || 0), 0);
  const totalLosses = rawSeasons.reduce((sum, s) => sum + (s.losses || 0), 0);
  const tournamentFinishes = buildTournamentFinishCounts(rawSeasons);

  return {
    bio,
    seasons,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    seasonCount: seasons.length,
    nationalTitles: nationalTitleYears.length,
    nationalTitleYears,
    confTitles: confTitleYears.length,
    confTitleYears,
    perfectSeasons: perfectSeasonYears.length,
    perfectSeasonYears,
    tournamentAppearances: rawSeasons.filter((s) => s.madeTournament).length,
    tournamentFinishes,
    allTimeRecord: {
      wins: totalWins,
      losses: totalLosses,
      record: `${totalWins}-${totalLosses}`,
      winPct: totalWins + totalLosses > 0 ? totalWins / (totalWins + totalLosses) : null,
    },
    coaches,
    bestSeason: bestSeason
      ? { year: bestSeason.year, record: bestSeason.record, result: bestSeason.result }
      : null,
    worstSeason: worstSeason
      ? { year: worstSeason.year, record: worstSeason.record, result: worstSeason.result }
      : null,
  };
}

function loadSchoolHistories(txtDir, schoolMap) {
  const histories = new Map();
  if (!fs.existsSync(txtDir)) return histories;

  for (const file of fs.readdirSync(txtDir)) {
    if (!file.endsWith('_history.txt') || file.endsWith('_conference_history.txt')) continue;
    const slug = file.replace('_history.txt', '');
    if (!schoolMap.has(slug)) {
      console.warn(`School history file for unknown school: ${file}`);
      continue;
    }
    const text = fs.readFileSync(path.join(txtDir, file), 'utf8');
    const { bio, seasons: rawSeasons } = parseSchoolHistoryFile(text);
    if (rawSeasons.length) {
      histories.set(slug, buildSchoolProgramHistory(rawSeasons, bio));
    }
  }

  return histories;
}

function applyConferenceStatsToSchools(schools, conferenceHistories, conferences) {
  const schoolBySlug = new Map(schools.map((s) => [s.slug, { ...s }]));

  for (const conf of conferences) {
    const history = conferenceHistories.get(conf.slug);
    if (!history) continue;

    const memberSlugs = new Set(conf.teams.map((t) => t.slug));
    const confYears = new Map();
    const regYears = new Map();

    for (const season of history.seasons) {
      const confChampSlug = season.confChampion.slug;
      const regChampSlug = season.regSeasonChampion.slug;

      if (memberSlugs.has(confChampSlug)) {
        if (!confYears.has(confChampSlug)) confYears.set(confChampSlug, []);
        confYears.get(confChampSlug).push(season.year);
      }
      if (memberSlugs.has(regChampSlug)) {
        if (!regYears.has(regChampSlug)) regYears.set(regChampSlug, []);
        regYears.get(regChampSlug).push(season.year);
      }
    }

    for (const memberSlug of memberSlugs) {
      const school = schoolBySlug.get(memberSlug);
      if (!school || school.conferenceSlug !== conf.slug) continue;

      const confTitleYears = (confYears.get(memberSlug) || []).sort((a, b) => b - a);
      const regSeasonTitleYears = (regYears.get(memberSlug) || []).sort((a, b) => b - a);

      school.conferenceChampionships = {
        conferenceSlug: conf.slug,
        conferenceName: conf.name,
        confTitles: confTitleYears.length,
        confTitleYears,
        regSeasonTitles: regSeasonTitleYears.length,
        regSeasonTitleYears,
      };
    }
  }

  return [...schoolBySlug.values()];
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

function buildTitleStreaks(championsList) {
  if (!championsList.length) return [];
  const streaks = [];
  let current = {
    slug: championsList[0].schoolSlug,
    name: championsList[0].schoolName,
    teamName: championsList[0].teamName,
    conference: schoolMap.get(championsList[0].schoolSlug)?.conference || null,
    conferenceSlug: schoolMap.get(championsList[0].schoolSlug)?.conferenceSlug || null,
    startYear: championsList[0].year,
    endYear: championsList[0].year,
    years: [championsList[0].year],
    length: 1,
  };

  for (let i = 1; i < championsList.length; i++) {
    const champ = championsList[i];
    if (champ.schoolSlug === current.slug && champ.year === current.endYear + 1) {
      current.endYear = champ.year;
      current.years.push(champ.year);
      current.length += 1;
    } else {
      if (current.length >= 2) streaks.push({ ...current });
      const school = schoolMap.get(champ.schoolSlug);
      current = {
        slug: champ.schoolSlug,
        name: school?.name || champ.schoolName,
        teamName: school?.teamName || champ.teamName,
        conference: school?.conference || null,
        conferenceSlug: school?.conferenceSlug || null,
        startYear: champ.year,
        endYear: champ.year,
        years: [champ.year],
        length: 1,
      };
    }
  }
  if (current.length >= 2) streaks.push({ ...current });

  return streaks.sort((a, b) => b.length - a.length || b.endYear - a.endYear || a.name.localeCompare(b.name));
}

const titleStreaks = buildTitleStreaks(champions);

const repeatWinnerMap = new Map();
for (const streak of titleStreaks) {
  if (!repeatWinnerMap.has(streak.slug)) {
    repeatWinnerMap.set(streak.slug, {
      slug: streak.slug,
      name: streak.name,
      teamName: streak.teamName,
      conference: streak.conference,
      conferenceSlug: streak.conferenceSlug,
      streaks: [],
      longestStreak: 0,
      streakCount: 0,
    });
  }
  const entry = repeatWinnerMap.get(streak.slug);
  entry.streaks.push({
    length: streak.length,
    startYear: streak.startYear,
    endYear: streak.endYear,
    years: streak.years,
  });
  entry.longestStreak = Math.max(entry.longestStreak, streak.length);
  entry.streakCount += 1;
}

const repeatWinners = [...repeatWinnerMap.values()]
  .map((w) => ({
    ...w,
    streaks: w.streaks.sort((a, b) => b.length - a.length || b.endYear - a.endYear),
  }))
  .sort((a, b) => b.longestStreak - a.longestStreak || b.streakCount - a.streakCount || a.name.localeCompare(b.name));

const { logoMap, version: logosVersion, unmatched } = matchLogosToSchools(schools, logosDir);
const publishedLogos = publishLogos(logoMap, logosDir, publicLogosDir);
const logoFiles = Object.fromEntries(publishedLogos);
const conferenceHistories = loadConferenceHistories(txtDir, schoolMap, logoMap, conferences);
const schoolHistories = loadSchoolHistories(txtDir, schoolMap);

const conferencesWithTeams = conferences.map((conf) => ({
  ...conf,
  history: conferenceHistories.get(conf.slug) || null,
  teams: conf.teams.map((team) => {
    const school = schools.find((s) => s.slug === team.slug);
    return {
      ...team,
      teamName: school?.teamName || null,
      mascot: school?.mascot || null,
    };
  }),
}));

if (unmatched.length) {
  console.warn(`Unmatched logo files (${unmatched.length}):`, unmatched.join(', '));
}

const schoolsWithConferenceStats = applyConferenceStatsToSchools(schools, conferenceHistories, conferences);

const schoolsWithLogos = schoolsWithConferenceStats.map((s) => ({
  ...s,
  hasLogo: logoMap.has(s.slug),
  logoFile: logoFiles[s.slug] || null,
  programHistory: schoolHistories.get(s.slug) || null,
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

const titleStreaksWithLogos = titleStreaks.map((s) => ({
  ...s,
  hasLogo: logoMap.has(s.slug),
}));

const repeatWinnersWithLogos = repeatWinners.map((w) => ({
  ...w,
  hasLogo: logoMap.has(w.slug),
}));

const championsWithLogos = champions.map((c) => ({
  ...c,
  hasLogo: logoMap.has(c.schoolSlug),
}));

const threePeatPlus = titleStreaks.filter((s) => s.length >= 3).length;
const longestTitleStreak = titleStreaks[0]?.length || 0;
const longestTitleStreakSchool = titleStreaks[0]?.name || null;

const seenTitleWinners = new Set();
const firstTimeWinners = [];
for (const champ of champions) {
  if (!seenTitleWinners.has(champ.schoolSlug)) {
    seenTitleWinners.add(champ.schoolSlug);
    const school = schoolMap.get(champ.schoolSlug);
    firstTimeWinners.push({
      year: champ.year,
      slug: champ.schoolSlug,
      name: school?.name || champ.schoolName,
      teamName: school?.teamName || champ.teamName,
      record: champ.record,
      perfectSeason: champ.perfectSeason,
      conference: school?.conference || null,
      conferenceSlug: school?.conferenceSlug || null,
    });
  }
}

const firstTimeWinnersRecent = [...firstTimeWinners].reverse();
const latestFirstTimeWinner = firstTimeWinnersRecent[0]
  ? { ...firstTimeWinnersRecent[0], hasLogo: logoMap.has(firstTimeWinnersRecent[0].slug) }
  : null;

function buildCenturyChampions(championsList) {
  const byCentury = new Map();

  for (const champ of championsList) {
    const centuryStart = Math.floor(champ.year / 100) * 100;
    if (!byCentury.has(centuryStart)) {
      byCentury.set(centuryStart, {
        century: centuryStart,
        label: `${centuryStart}s`,
        rangeLabel: `${centuryStart}–${centuryStart + 99}`,
        seasonCount: 0,
        schoolCounts: new Map(),
      });
    }
    const bucket = byCentury.get(centuryStart);
    bucket.seasonCount += 1;
    const existing = bucket.schoolCounts.get(champ.schoolSlug) || {
      slug: champ.schoolSlug,
      name: champ.schoolName,
      teamName: champ.teamName,
      conference: schoolMap.get(champ.schoolSlug)?.conference || null,
      conferenceSlug: schoolMap.get(champ.schoolSlug)?.conferenceSlug || null,
      count: 0,
      years: [],
    };
    existing.count += 1;
    existing.years.push(champ.year);
    bucket.schoolCounts.set(champ.schoolSlug, existing);
  }

  return [...byCentury.values()]
    .map((bucket) => {
      const leaders = [...bucket.schoolCounts.values()]
        .map((s) => {
          const yearsAsc = [...s.years].sort((a, b) => a - b);
          const yearsDesc = [...yearsAsc].reverse();
          return {
            ...s,
            years: yearsDesc,
            reachedCountYear: yearsAsc[yearsAsc.length - 1], // year they hit their final (tied) count
          };
        })
        .sort(
          (a, b) =>
            b.count - a.count ||
            a.reachedCountYear - b.reachedCountYear || // earlier to reach that count wins
            a.name.localeCompare(b.name),
        )
        .map(({ reachedCountYear, ...s }, i) => ({ ...s, rank: i + 1 }));

      const champion = leaders[0] || null;
      return {
        century: bucket.century,
        label: bucket.label,
        rangeLabel: bucket.rangeLabel,
        seasonCount: bucket.seasonCount,
        championCount: champion?.count || 0,
        champion,
        leaders,
      };
    })
    .sort((a, b) => b.century - a.century);
}

const centuryChampions = buildCenturyChampions(champions);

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
    titleStreaks: titleStreaks.length,
    threePeatPlus,
    repeatWinnerSchools: repeatWinners.length,
    longestTitleStreak,
    longestTitleStreakSchool,
    firstTimeWinners: firstTimeWinners.length,
    centuryCount: centuryChampions.length,
    schoolHistories: schoolHistories.size,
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
  titleStreaks: titleStreaksWithLogos,
  repeatWinners: repeatWinnersWithLogos,
  latestFirstTimeWinner,
  firstTimeWinners: firstTimeWinnersRecent.map((w) => ({
    ...w,
    hasLogo: logoMap.has(w.slug),
  })),
  centuryChampions: centuryChampions.map((c) => ({
    ...c,
    champion: c.champion
      ? { ...c.champion, hasLogo: logoMap.has(c.champion.slug) }
      : null,
    leaders: c.leaders.map((l) => ({
      ...l,
      hasLogo: logoMap.has(l.slug),
    })),
  })),
};

const outDir = path.join(root, 'public');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'data.json'), JSON.stringify(data, null, 2));
console.log(
  `Parsed ${conferences.length} conferences, ${schools.length} schools, ${champions.length} champions, ${perfectSeasonChamps.length} perfect seasons, ${logoMap.size} logos, ${conferenceHistories.size} conference histories, ${schoolHistories.size} school histories.`,
);
