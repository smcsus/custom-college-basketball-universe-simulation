import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RecordBadge, StatCard } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

function formatWinPct(winPct) {
  if (winPct == null) return '—';
  return `.${Math.round(winPct * 1000)
    .toString()
    .padStart(3, '0')
    .slice(0, 3)}`;
}

function streakLabel(length) {
  if (length === 2) return 'Back-to-back';
  if (length === 3) return 'Three-peat';
  if (length === 4) return 'Four-peat';
  if (length === 5) return 'Five-peat';
  return `${length}-peat`;
}

function StatsSection({ title, stats, compact }) {
  if (!stats.length) return null;
  return (
    <div className="school-stats-section">
      <div className="school-stats-section-head">{title}</div>
      <div className={`school-stats-strip${compact ? ' school-stats-strip-compact' : ''}`}>
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            sub={stat.sub}
            to={stat.to}
            highlight={stat.highlight}
          />
        ))}
      </div>
    </div>
  );
}

export default function SchoolDetail({ data }) {
  const { slug } = useParams();
  const school = data.schools.find((s) => s.slug === slug);

  if (!school) {
    return (
      <div className="empty-state">
        <h2>School not found</h2>
        <Link to="/schools">Back to schools</Link>
      </div>
    );
  }

  const conf = data.conferences.find((c) => c.slug === school.conferenceSlug);
  const confChamps = school.conferenceChampionships;
  const programHistory = school.programHistory;
  const history = confChamps ? conf?.history : null;
  const confRank =
    conf &&
    [...conf.teams]
      .map((t) => data.schools.find((s) => s.slug === t.slug))
      .filter(Boolean)
      .sort((a, b) => b.titles.length - a.titles.length)
      .findIndex((s) => s.slug === school.slug) + 1;

  const confTitleRank = history
    ? history.confTitleLeaders.findIndex((s) => s.slug === school.slug) + 1
    : 0;
  const regSeasonRank = history
    ? history.regSeasonLeaders.findIndex((s) => s.slug === school.slug) + 1
    : 0;

  const allTimeRank =
    [...data.schools]
      .filter((s) => s.titles.length)
      .sort((a, b) => b.titles.length - a.titles.length)
      .findIndex((s) => s.slug === school.slug) + 1;

  const latestRun = school.titleRuns[0];
  const firstRun = school.titleRuns.length
    ? [...school.titleRuns].sort((a, b) => a.year - b.year)[0]
    : null;
  const bestRun = [...school.titleRuns].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)[0];
  const worstRun = school.titleRuns.length
    ? [...school.titleRuns].sort((a, b) => a.winPct - b.winPct || b.losses - a.losses)[0]
    : null;
  const perfectRuns = school.titleRuns.filter((t) => t.perfectSeason);
  const perfectCount = perfectRuns.length;

  const repeatWinner = (data.repeatWinners || []).find((w) => w.slug === school.slug);
  const schoolStreaks = (data.titleStreaks || []).filter((s) => s.slug === school.slug);

  const centuryStandings = (data.centuryChampions || [])
    .map((century) => {
      const entry = century.leaders.find((l) => l.slug === school.slug);
      if (!entry) return null;
      return {
        century: century.century,
        label: century.label,
        rangeLabel: century.rangeLabel,
        rank: entry.rank,
        count: entry.count,
        years: entry.years,
        isChampion: century.champion?.slug === school.slug,
      };
    })
    .filter(Boolean);

  const centuryTitlesWon = centuryStandings.filter((c) => c.isChampion).length;

  const [historyDecade, setHistoryDecade] = useState('all');

  const historyDecades = useMemo(() => {
    if (!programHistory) return [];
    const set = new Set();
    for (const season of programHistory.seasons) {
      set.add(Math.floor(season.year / 10) * 10);
    }
    return [...set].sort((a, b) => b - a);
  }, [programHistory]);

  const filteredProgramSeasons = useMemo(() => {
    if (!programHistory) return [];
    if (historyDecade === 'all') return programHistory.seasons;
    const decade = parseInt(historyDecade, 10);
    return programHistory.seasons.filter((s) => s.year >= decade && s.year < decade + 10);
  }, [programHistory, historyDecade]);

  const showConferenceStatsRow =
    confRank > 0 ||
    (confChamps && (confChamps.confTitles > 0 || confChamps.regSeasonTitles > 0)) ||
    (programHistory?.confTitles > 0 && !confChamps);

  const nationalStats = useMemo(() => {
    const stats = [{ label: 'National Titles', value: school.titles.length, highlight: true }];
    if (school.titles.length > 0) {
      stats.push(
        { label: 'First Title', value: firstRun.year },
        { label: 'Most Recent', value: latestRun.year },
        { label: 'All-Time Rank', value: `#${allTimeRank}`, to: '/champions/leaders' },
      );
      if (perfectCount > 0) {
        stats.push({ label: 'Perfect 40-0', value: perfectCount, to: '/perfect-seasons' });
      }
      if (repeatWinner) {
        stats.push({
          label: 'Longest Streak',
          value: `${repeatWinner.longestStreak}×`,
          to: '/repeat-winners',
        });
      }
      if (centuryTitlesWon > 0) {
        stats.push({
          label: 'Century Titles',
          value: centuryTitlesWon,
          to: '/century-champions',
        });
      }
    }
    return stats;
  }, [
    school.titles.length,
    firstRun,
    latestRun,
    allTimeRank,
    perfectCount,
    repeatWinner,
    centuryTitlesWon,
  ]);

  const programStats = useMemo(() => {
    if (!programHistory) return [];
    return [
      { label: 'All-Time Record', value: programHistory.allTimeRecord.record },
      {
        label: 'Win Percentage',
        value: formatWinPct(programHistory.allTimeRecord.winPct),
      },
      { label: 'Tournament Apps', value: programHistory.tournamentAppearances },
      { label: 'Seasons', value: programHistory.seasonCount },
    ];
  }, [programHistory]);

  const finishStats = useMemo(() => {
    if (!programHistory?.tournamentFinishes.length) return [];
    return programHistory.tournamentFinishes.map((finish) => ({
      label: finish.label,
      value: finish.count,
    }));
  }, [programHistory]);

  const conferenceStats = useMemo(() => {
    if (!showConferenceStatsRow) return [];
    const stats = [];
    if (confRank > 0 && school.titles.length > 0) {
      stats.push({ label: 'Nat. Titles Rank', value: `#${confRank}`, sub: school.conference });
    }
    if (confChamps && confChamps.confTitles > 0) {
      stats.push({ label: 'Conf. Titles', value: confChamps.confTitles });
    } else if (programHistory?.confTitles > 0) {
      stats.push({ label: 'Conf. Titles', value: programHistory.confTitles });
    }
    if (confTitleRank > 0) {
      stats.push({ label: 'Conf. Titles Rank', value: `#${confTitleRank}` });
    }
    if (confChamps && confChamps.regSeasonTitles > 0) {
      stats.push({ label: 'Reg. Season Titles', value: confChamps.regSeasonTitles });
    }
    if (regSeasonRank > 0) {
      stats.push({ label: 'Reg. Season Rank', value: `#${regSeasonRank}` });
    }
    return stats;
  }, [
    showConferenceStatsRow,
    confRank,
    school.titles.length,
    school.conference,
    confChamps,
    programHistory,
    confTitleRank,
    regSeasonRank,
  ]);

  return (
    <>
      <section className="school-hero">
        <Link to="/schools" className="breadcrumb">← All Schools</Link>
        <div className="school-hero-brand">
          <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="hero" />
          <div>
            <span className="eyebrow">{school.conference} Conference</span>
            <h1>{school.teamName || school.name}</h1>
            {school.teamName && school.teamName !== school.name && (
              <p className="school-short-name">{school.name}</p>
            )}
          </div>
        </div>
        {programHistory?.bio && (
          <div className="school-bio">
            {programHistory.bio.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        )}
        <div className="school-stats-board">
          <StatsSection title="National Championships" stats={nationalStats} />
          <StatsSection title="Program Record" stats={programStats} />
          <StatsSection title="Tournament Finishes" stats={finishStats} compact />
          <StatsSection title={`${school.conference} Conference`} stats={conferenceStats} />
        </div>
        <div className="school-hero-actions">
          {conf && (
            <Link to={`/conferences/${conf.slug}`} className="btn btn-ghost">
              View {conf.name} Conference
            </Link>
          )}
          {school.titles.length > 0 && (
            <Link to="/champions" className="btn btn-ghost">
              National Champions
            </Link>
          )}
        </div>
      </section>

      {school.titles.length > 0 ? (
        <section className="panel">
          <h2 className="panel-title">Championship History</h2>
          <div className="school-summary-notes">
            {bestRun && (
              <p className="panel-note">
                Best title run: <RecordBadge record={bestRun.record} perfectSeason={bestRun.perfectSeason} size="sm" /> ({bestRun.year})
              </p>
            )}
            {worstRun && worstRun.year !== bestRun?.year && (
              <p className="panel-note">
                Most losses in a title run: <RecordBadge record={worstRun.record} perfectSeason={worstRun.perfectSeason} size="sm" /> ({worstRun.year})
              </p>
            )}
            {firstRun && (
              <p className="panel-note">
                First national title: {firstRun.year} ({firstRun.record})
              </p>
            )}
          </div>
          <div className="title-runs-grid">
            {school.titleRuns.map((run) => (
              <div key={run.year} className={`title-run-card${run.perfectSeason ? ' perfect' : ''}`}>
                <span className="title-run-year">{run.year}</span>
                <RecordBadge record={run.record} perfectSeason={run.perfectSeason} size="sm" />
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="panel empty-panel">
          <p>This program has not yet won a Campus Dynasty national championship.</p>
        </section>
      )}

      {perfectCount > 0 && (
        <section className="panel">
          <div className="section-header">
            <h2 className="panel-title">40-0 Club</h2>
            <Link to="/perfect-seasons" className="text-link">Full 40-0 history →</Link>
          </div>
          <p className="panel-note">
            {perfectCount} perfect championship season{perfectCount === 1 ? '' : 's'}
          </p>
          <div className="title-runs-grid">
            {perfectRuns.map((run) => (
              <div key={`perfect-${run.year}`} className="title-run-card perfect">
                <span className="title-run-year">{run.year}</span>
                <RecordBadge record="40-0" perfectSeason size="sm" />
              </div>
            ))}
          </div>
        </section>
      )}

      {schoolStreaks.length > 0 && (
        <section className="panel">
          <div className="section-header">
            <h2 className="panel-title">Repeat Title Streaks</h2>
            <Link to="/repeat-winners" className="text-link">All repeat winners →</Link>
          </div>
          <p className="panel-note">
            {schoolStreaks.length} consecutive streak{schoolStreaks.length === 1 ? '' : 's'} · longest{' '}
            {repeatWinner?.longestStreak || schoolStreaks[0]?.length} in a row
          </p>
          <div className="school-streak-list">
            {schoolStreaks.map((streak) => (
              <div key={`${streak.startYear}-${streak.endYear}`} className="school-streak-row">
                <span className={`repeat-streak-badge compact length-${Math.min(streak.length, 5)}`}>
                  {streak.length}×
                </span>
                <div className="school-streak-info">
                  <span className="school-streak-label">
                    {streakLabel(streak.length)} · {streak.startYear}–{streak.endYear}
                  </span>
                  <div className="repeat-streak-years">
                    {streak.years.map((year) => (
                      <span key={year} className="perfect-year-chip">{year}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {centuryStandings.length > 0 && (
        <section className="panel">
          <div className="section-header">
            <h2 className="panel-title">Century Standings</h2>
            <Link to="/century-champions" className="text-link">All centuries →</Link>
          </div>
          <p className="panel-note">
            National titles by century
            {centuryTitlesWon > 0 && ` · ${centuryTitlesWon} century championship${centuryTitlesWon === 1 ? '' : 's'}`}
          </p>
          <div className="school-century-grid">
            {centuryStandings.map((c) => (
              <Link
                key={c.century}
                to="/century-champions"
                className={`school-century-card${c.isChampion ? ' champion' : ''}`}
              >
                <span className="school-century-label">{c.label}</span>
                <span className="school-century-count">{c.count} title{c.count === 1 ? '' : 's'}</span>
                <span className="school-century-rank">
                  {c.isChampion ? 'Century Champion' : `#${c.rank} in century`}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {programHistory && (
        <section className="panel full-width">
          <h2 className="panel-title">Program History</h2>
          <p className="panel-note">
            {programHistory.seasonCount} seasons tracked ({programHistory.firstYear}–{programHistory.lastYear})
            {programHistory.tournamentAppearances > 0 &&
              ` · ${programHistory.tournamentAppearances} tournament appearance${programHistory.tournamentAppearances === 1 ? '' : 's'}`}
            {programHistory.confTitles > 0 &&
              ` · ${programHistory.confTitles} conference title${programHistory.confTitles === 1 ? '' : 's'}`}
          </p>

          <div className="title-leaders-stats school-history-stats">
            {programHistory.bestSeason && (
              <div className="title-leaders-stat">
                <span className="title-leaders-stat-value">{programHistory.bestSeason.record}</span>
                <span className="title-leaders-stat-label">
                  Best season ({programHistory.bestSeason.year})
                </span>
              </div>
            )}
            {programHistory.worstSeason && programHistory.worstSeason.year !== programHistory.bestSeason?.year && (
              <div className="title-leaders-stat">
                <span className="title-leaders-stat-value">{programHistory.worstSeason.record}</span>
                <span className="title-leaders-stat-label">
                  Worst season ({programHistory.worstSeason.year})
                </span>
              </div>
            )}
            {programHistory.coaches[0] && (
              <div className="title-leaders-stat">
                <Link
                  to={`/schools/${school.slug}/coaches/${programHistory.coaches[0].slug}`}
                  className="title-leaders-stat-value coach-profile-link"
                >
                  {programHistory.coaches[0].name}
                </Link>
                <span className="title-leaders-stat-label">
                  Winningest coach · {programHistory.coaches[0].nationalTitles} nat. title
                  {programHistory.coaches[0].nationalTitles === 1 ? '' : 's'}
                </span>
              </div>
            )}
          </div>

          {programHistory.confTitleYears.length > 0 && (
            <>
              <p className="panel-note conf-section-gap">
                {programHistory.confTitles} conference title{programHistory.confTitles === 1 ? '' : 's'}
              </p>
              <div className="title-runs-grid">
                {programHistory.confTitleYears.map((year) => (
                  <div key={`ph-conf-${year}`} className="title-run-card conf">
                    <span className="title-run-year">{year}</span>
                    <span className="title-run-type">Conf. Champion</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {programHistory.coaches.length > 1 && (
            <div className="school-coach-panel">
              <h3 className="school-subsection-title">Coaching Records</h3>
              <div className="table-wrap">
                <table className="data-table school-coach-table">
                  <thead>
                    <tr>
                      <th>Coach</th>
                      <th>Seasons</th>
                      <th>Record</th>
                      <th>Nat. Titles</th>
                      <th>Conf. Titles</th>
                    </tr>
                  </thead>
                  <tbody>
                    {programHistory.coaches.map((coach) => (
                      <tr key={coach.name}>
                        <td>
                          <Link to={`/schools/${school.slug}/coaches/${coach.slug}`} className="coach-link">
                            {coach.name}
                          </Link>
                        </td>
                        <td>{coach.seasons}</td>
                        <td>{coach.record}</td>
                        <td className={coach.nationalTitles > 0 ? 'has-titles' : ''}>{coach.nationalTitles}</td>
                        <td>{coach.confTitles}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="panel-toolbar school-history-toolbar">
            <h3 className="school-subsection-title">
              Season-by-Season Results
              {historyDecade !== 'all' && ` · ${historyDecade}s`} ({filteredProgramSeasons.length})
            </h3>
            <label className="filter-inline">
              <span>Decade</span>
              <select value={historyDecade} onChange={(e) => setHistoryDecade(e.target.value)}>
                <option value="all">All seasons</option>
                {historyDecades.map((d) => (
                  <option key={d} value={d}>
                    {d}s
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="table-wrap">
            <table className="data-table school-history-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Record</th>
                  <th>Result</th>
                  <th>Coach</th>
                </tr>
              </thead>
              <tbody>
                {filteredProgramSeasons.map((season) => (
                  <tr
                    key={season.year}
                    className={[
                      season.nationalChampion ? 'nat-champ' : '',
                      season.perfectSeason ? 'perfect' : '',
                      season.conferenceChampion && !season.nationalChampion ? 'conf-champ' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <td className="year-cell">{season.year}</td>
                    <td>
                      <RecordBadge
                        record={season.record}
                        perfectSeason={season.perfectSeason}
                        size="sm"
                      />
                    </td>
                    <td className="school-history-result">{season.result}</td>
                    <td>
                      <Link
                        to={`/schools/${school.slug}/coaches/${season.coachSlug}`}
                        className="coach-link"
                      >
                        {season.coach}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {confChamps && (confChamps.confTitleYears.length > 0 || confChamps.regSeasonTitleYears.length > 0) && (
        <section className="panel">
          <div className="section-header">
            <h2 className="panel-title">{confChamps.conferenceName} Conference Championships</h2>
            <Link to={`/conferences/${confChamps.conferenceSlug}/history`} className="text-link">
              Full {confChamps.conferenceName} rankings →
            </Link>
          </div>
          {confChamps.confTitleYears.length > 0 && (
            <>
              <p className="panel-note">
                {confChamps.confTitles} conference tournament title{confChamps.confTitles === 1 ? '' : 's'} · #{confTitleRank} in conference
              </p>
              <div className="title-runs-grid">
                {confChamps.confTitleYears.map((year) => (
                  <div key={`conf-${year}`} className="title-run-card conf">
                    <span className="title-run-year">{year}</span>
                    <span className="title-run-type">Conf. Champion</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {confChamps.regSeasonTitleYears.length > 0 && (
            <>
              <p className="panel-note conf-section-gap">
                {confChamps.regSeasonTitles} regular season title{confChamps.regSeasonTitles === 1 ? '' : 's'} · #{regSeasonRank} in conference
              </p>
              <div className="title-runs-grid">
                {confChamps.regSeasonTitleYears.map((year) => (
                  <div key={`reg-${year}`} className="title-run-card reg">
                    <span className="title-run-year">{year}</span>
                    <span className="title-run-type">Reg. Season</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}
