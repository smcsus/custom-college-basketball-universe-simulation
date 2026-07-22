import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RecordBadge } from '../components/UI';
import CoachAvatar from '../components/CoachAvatar';
import TeamLogo from '../components/TeamLogo';

function formatWinPct(winPct) {
  if (winPct == null) return '—';
  return `.${Math.round(winPct * 1000)
    .toString()
    .padStart(3, '0')
    .slice(0, 3)}`;
}

export default function CoachDetail({ data }) {
  const { slug: schoolSlug, coachSlug } = useParams();
  const [decade, setDecade] = useState('all');

  const school = data.schools.find((s) => s.slug === schoolSlug);
  const coach = school?.programHistory?.coaches.find((c) => c.slug === coachSlug);

  const decades = useMemo(() => {
    if (!coach) return [];
    const set = new Set();
    for (const season of coach.seasonLog) {
      set.add(Math.floor(season.year / 10) * 10);
    }
    return [...set].sort((a, b) => b - a);
  }, [coach]);

  const filteredSeasons = useMemo(() => {
    if (!coach) return [];
    if (decade === 'all') return coach.seasonLog;
    const d = parseInt(decade, 10);
    return coach.seasonLog.filter((s) => s.year >= d && s.year < d + 10);
  }, [coach, decade]);

  if (!school || !coach) {
    return (
      <div className="empty-state">
        <h2>Coach not found</h2>
        <Link to={school ? `/schools/${school.slug}` : '/schools'}>
          Back to {school?.teamName || school?.name || 'schools'}
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="coach-hero">
        <Link to={`/schools/${school.slug}`} className="breadcrumb">
          ← {school.teamName || school.name}
        </Link>
        <div className="coach-hero-brand">
          <CoachAvatar schoolSlug={school.slug} coach={coach} size="hero" />
          <div>
            <span className="eyebrow">{school.conference} Conference</span>
            <h1>{coach.name}</h1>
            <Link to={`/schools/${school.slug}`} className="coach-school-link">
              <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
              {school.teamName || school.name}
            </Link>
          </div>
        </div>
        <div className="school-hero-stats">
          <div className="school-stat">
            <span className="school-stat-value">{coach.record}</span>
            <span className="school-stat-label">Career Record</span>
          </div>
          <div className="school-stat">
            <span className="school-stat-value">{formatWinPct(coach.winPct)}</span>
            <span className="school-stat-label">Win Percentage</span>
          </div>
          <div className="school-stat">
            <span className="school-stat-value">{coach.seasons}</span>
            <span className="school-stat-label">Seasons</span>
          </div>
          <div className="school-stat">
            <span className="school-stat-value">
              {coach.firstYear}–{coach.lastYear}
            </span>
            <span className="school-stat-label">Tenure</span>
          </div>
          {coach.nationalTitles > 0 && (
            <div className="school-stat">
              <span className="school-stat-value">{coach.nationalTitles}</span>
              <span className="school-stat-label">National Titles</span>
            </div>
          )}
          {coach.confTitles > 0 && (
            <div className="school-stat">
              <span className="school-stat-value">{coach.confTitles}</span>
              <span className="school-stat-label">Conf. Titles</span>
            </div>
          )}
          {coach.tournamentAppearances > 0 && (
            <div className="school-stat">
              <span className="school-stat-value">{coach.tournamentAppearances}</span>
              <span className="school-stat-label">Tournament Apps</span>
            </div>
          )}
          {coach.perfectSeasons > 0 && (
            <div className="school-stat">
              <span className="school-stat-value">{coach.perfectSeasons}</span>
              <span className="school-stat-label">Perfect 40-0 Seasons</span>
            </div>
          )}
        </div>
      </section>

      {(coach.bestSeason || coach.worstSeason) && (
        <section className="panel">
          <h2 className="panel-title">Career Highlights</h2>
          <div className="school-summary-notes">
            {coach.bestSeason && (
              <p className="panel-note">
                Best season: <RecordBadge record={coach.bestSeason.record} size="sm" /> ({coach.bestSeason.year}) ·{' '}
                {coach.bestSeason.result}
              </p>
            )}
            {coach.worstSeason && coach.worstSeason.year !== coach.bestSeason?.year && (
              <p className="panel-note">
                Worst season: <RecordBadge record={coach.worstSeason.record} size="sm" /> ({coach.worstSeason.year}) ·{' '}
                {coach.worstSeason.result}
              </p>
            )}
          </div>
        </section>
      )}

      {coach.nationalTitleYears.length > 0 && (
        <section className="panel">
          <h2 className="panel-title">National Championships</h2>
          <div className="title-runs-grid">
            {coach.nationalTitleYears.map((year) => {
              const season = coach.seasonLog.find((s) => s.year === year);
              return (
                <div key={year} className={`title-run-card${season?.perfectSeason ? ' perfect' : ''}`}>
                  <span className="title-run-year">{year}</span>
                  <RecordBadge record={season?.record || '—'} perfectSeason={season?.perfectSeason} size="sm" />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {coach.confTitleYears.length > 0 && (
        <section className="panel">
          <h2 className="panel-title">Conference Championships</h2>
          <div className="title-runs-grid">
            {coach.confTitleYears.map((year) => (
              <div key={`conf-${year}`} className="title-run-card conf">
                <span className="title-run-year">{year}</span>
                <span className="title-run-type">Conf. Champion</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel-toolbar">
          <h2 className="panel-title">
            Season Log
            {decade !== 'all' && ` · ${decade}s`} ({filteredSeasons.length})
          </h2>
          <label className="filter-inline">
            <span>Decade</span>
            <select value={decade} onChange={(e) => setDecade(e.target.value)}>
              <option value="all">All seasons</option>
              {decades.map((d) => (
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
              </tr>
            </thead>
            <tbody>
              {filteredSeasons.map((season) => (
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
                    <RecordBadge record={season.record} perfectSeason={season.perfectSeason} size="sm" />
                  </td>
                  <td className="school-history-result">{season.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
