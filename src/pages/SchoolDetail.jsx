import { Link, useParams } from 'react-router-dom';
import { RecordBadge } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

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
  const confRank =
    conf &&
    [...conf.teams]
      .map((t) => data.schools.find((s) => s.slug === t.slug))
      .filter(Boolean)
      .sort((a, b) => b.titles.length - a.titles.length)
      .findIndex((s) => s.slug === school.slug) + 1;

  const allTimeRank =
    [...data.schools]
      .filter((s) => s.titles.length)
      .sort((a, b) => b.titles.length - a.titles.length)
      .findIndex((s) => s.slug === school.slug) + 1;

  const latestRun = school.titleRuns[0];
  const bestRun = [...school.titleRuns].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)[0];
  const perfectRuns = school.titleRuns.filter((t) => t.perfectSeason);
  const perfectCount = perfectRuns.length;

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
        <div className="school-hero-stats">
          <div className="school-stat">
            <span className="school-stat-value">{school.titles.length}</span>
            <span className="school-stat-label">National Titles</span>
          </div>
          {school.titles.length > 0 && (
            <>
              <div className="school-stat">
                <span className="school-stat-value">{latestRun.year}</span>
                <span className="school-stat-label">Most Recent Title</span>
              </div>
              <div className="school-stat">
                <span className="school-stat-value">{latestRun.record}</span>
                <span className="school-stat-label">Latest Title Record</span>
              </div>
              <div className="school-stat">
                <span className="school-stat-value">#{allTimeRank}</span>
                <span className="school-stat-label">All-Time Titles Rank</span>
              </div>
              {perfectCount > 0 && (
                <div className="school-stat">
                  <span className="school-stat-value">{perfectCount}</span>
                  <span className="school-stat-label">
                    Perfect 40-0 Titles
                    <Link to="/perfect-seasons" className="school-stat-link">View club →</Link>
                  </span>
                </div>
              )}
            </>
          )}
          {confRank > 0 && school.titles.length > 0 && (
            <div className="school-stat">
              <span className="school-stat-value">#{confRank}</span>
              <span className="school-stat-label">In {school.conference}</span>
            </div>
          )}
        </div>
        {conf && (
          <Link to={`/conferences/${conf.slug}`} className="btn btn-ghost">
            View {conf.name} Conference
          </Link>
        )}
      </section>

      {school.titles.length > 0 ? (
        <>
          <section className="panel">
            <h2 className="panel-title">Championship History</h2>
            {bestRun && bestRun.record !== latestRun?.record && (
              <p className="panel-note">
                Best title run: <RecordBadge record={bestRun.record} perfectSeason={bestRun.perfectSeason} size="sm" /> ({bestRun.year})
              </p>
            )}
            <div className="title-runs-grid">
              {school.titleRuns.map((run) => (
                <div key={run.year} className={`title-run-card${run.perfectSeason ? ' perfect' : ''}`}>
                  <span className="title-run-year">{run.year}</span>
                  <RecordBadge record={run.record} perfectSeason={run.perfectSeason} size="sm" />
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="panel empty-panel">
          <p>This program has not yet won a Campus Dynasty national championship.</p>
        </section>
      )}

      {conf && (
        <section className="panel">
          <h2 className="panel-title">{school.conference} Conference Peers</h2>
          <div className="peer-list">
            {conf.teams
              .filter((t) => t.slug !== school.slug)
              .map((t) => {
                const peer = data.schools.find((s) => s.slug === t.slug);
                return (
                  <Link key={t.slug} to={`/schools/${t.slug}`} className="peer-row">
                    <span>{peer?.teamName || t.name}</span>
                    <span>{peer?.titles.length || 0} titles</span>
                  </Link>
                );
              })}
          </div>
        </section>
      )}
    </>
  );
}
