import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SectionHeader, StatCard, RecordBadge, SchoolLink } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

export default function Home({ data }) {
  const [firstTimeOpen, setFirstTimeOpen] = useState(false);
  const latest = data.champions[data.champions.length - 1];
  const recent = [...data.champions].slice(-8).reverse();
  const topTitles = [...data.schools]
    .filter((s) => s.titles.length)
    .sort((a, b) => b.titles.length - a.titles.length)
    .slice(0, 8);
  const firstTimeWinners = data.firstTimeWinners || [];
  const latestFirst = data.latestFirstTimeWinner || firstTimeWinners[0];

  return (
    <>
      <section className="hero-banner">
        <div className="hero-content">
          <span className="eyebrow">National Championship</span>
          <h1>{latest.year}</h1>
          <p className="hero-champion">
            <Link to={`/schools/${latest.schoolSlug}`} className="hero-champion-link">
              <TeamLogo slug={latest.schoolSlug} name={latest.schoolName} hasLogo={latest.hasLogo} size="xl" />
              <span>{latest.teamName || latest.school}</span>
            </Link>
          </p>
          <p className="hero-record">
            <RecordBadge record={latest.record} perfectSeason={latest.perfectSeason} size="lg" />
            <span className="hero-record-label">Championship season record</span>
          </p>
          <p className="hero-desc">
            Your home for the Campus Dynasty universe — {data.meta.totalTeams} programs across{' '}
            {data.meta.totalConferences} conferences, spanning {data.meta.totalSeasons} seasons of history.
          </p>
          <div className="hero-actions">
            <Link to="/champions" className="btn btn-primary">
              Full Title History
            </Link>
            <Link to="/conferences" className="btn btn-ghost">
              Browse Conferences
            </Link>
          </div>
        </div>
        <div className="hero-stats">
          <StatCard label="Teams" value={data.meta.totalTeams} to="/schools" />
          <StatCard label="Conferences" value={data.meta.totalConferences} to="/conferences" />
          <StatCard label="Seasons" value={data.meta.totalSeasons} sub={`${data.meta.firstYear}–${data.meta.lastYear}`} />
          <StatCard label="Latest Title" value={latest.record} sub={`${latest.school} · ${latest.year}`} to={`/schools/${latest.schoolSlug}`} />
        </div>
      </section>

      {latestFirst && (
        <section className={`first-time-panel${firstTimeOpen ? ' open' : ''}`}>
          <button
            type="button"
            className="first-time-toggle"
            onClick={() => setFirstTimeOpen((open) => !open)}
            aria-expanded={firstTimeOpen}
          >
            <div className="first-time-toggle-main">
              <span className="first-time-label">Most Recent First-Time Champion</span>
              <Link
                to={`/schools/${latestFirst.slug}`}
                className="highlight-school-link"
                onClick={(e) => e.stopPropagation()}
              >
                <TeamLogo
                  slug={latestFirst.slug}
                  name={latestFirst.name}
                  hasLogo={latestFirst.hasLogo}
                  size="sm"
                />
                {latestFirst.teamName || latestFirst.name}
                <span className="first-time-meta">
                  {latestFirst.year} · {latestFirst.record}
                  {latestFirst.conference ? ` · ${latestFirst.conference}` : ''}
                </span>
              </Link>
            </div>
            <span className="first-time-chevron" aria-hidden="true">
              {firstTimeOpen ? 'Hide list' : `Show ${firstTimeWinners.length} first-time winners`}
            </span>
          </button>

          {firstTimeOpen && (
            <div className="first-time-list">
              {firstTimeWinners.map((winner, i) => (
                <Link
                  key={`${winner.slug}-${winner.year}`}
                  to={`/schools/${winner.slug}`}
                  className="first-time-row"
                >
                  <span className="first-time-rank">{i + 1}</span>
                  <span className="first-time-year">{winner.year}</span>
                  <TeamLogo slug={winner.slug} name={winner.name} hasLogo={winner.hasLogo} size="sm" />
                  <span className="first-time-school">{winner.teamName || winner.name}</span>
                  <span className="first-time-conf">{winner.conference || '—'}</span>
                  <RecordBadge record={winner.record} perfectSeason={winner.perfectSeason} size="sm" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="content-grid">
        <section className="panel">
          <SectionHeader
            title="Dynasty Watch"
            action={
              <Link to="/champions" className="text-link">
                All champions →
              </Link>
            }
          />
          <div className="leaderboard">
            {data.dynastyLeaders.map((school, i) => (
              <Link key={school.slug} to={`/schools/${school.slug}`} className="leader-row">
                <span className="rank">{i + 1}</span>
                <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
                <span className="leader-name">{school.teamName || school.name}</span>
                <span className="leader-conf">{school.conference}</span>
                <span className="leader-titles">{school.titles.length} titles</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel">
          <SectionHeader title="Most National Titles" />
          <div className="bar-chart">
            {topTitles.map((school) => (
              <Link key={school.slug} to={`/schools/${school.slug}`} className="bar-row">
                <span className="bar-name">{school.teamName || school.name}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(school.titles.length / topTitles[0].titles.length) * 100}%` }}
                  />
                </div>
                <span className="bar-count">{school.titles.length}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="panel full-width">
        <SectionHeader title="Recent Champions" />
        <div className="recent-grid">
          {recent.map((c) => (
            <Link key={c.year} to={`/schools/${c.schoolSlug}`} className="recent-card">
              <TeamLogo slug={c.schoolSlug} name={c.schoolName} hasLogo={c.hasLogo} size="md" />
              <span className="recent-year">{c.year}</span>
              <span className="recent-school">{c.teamName || c.school}</span>
              <RecordBadge record={c.record} perfectSeason={c.perfectSeason} size="sm" />
            </Link>
          ))}
        </div>
      </section>

      <section className="panel full-width perfect-preview">
        <SectionHeader
          title="The 40-0 Club"
          action={
            <Link to="/perfect-seasons" className="text-link">
              Full 40-0 history →
            </Link>
          }
        />
        <p className="panel-intro">
          {data.meta.perfectSeasons} perfect championship seasons · {data.meta.multiPerfectSeasonSchools} schools with multiple 40-0 titles
        </p>
        <div className="leaderboard">
          {data.multiPerfectSeasonLeaders.slice(0, 6).map((school, i) => (
            <Link key={school.slug} to={`/schools/${school.slug}`} className="leader-row">
              <span className="rank gold-rank">{i + 1}</span>
              <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
              <span className="leader-name">{school.name}</span>
              <span className="leader-conf">{school.years.join(', ')}</span>
              <span className="leader-titles">{school.count}× 40-0</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel full-width">
        <SectionHeader
          title="Conferences"
          action={
            <Link to="/conferences" className="text-link">
              View all →
            </Link>
          }
        />
        <div className="conf-preview-grid">
          {data.conferences.map((conf) => {
            const confTitles = conf.teams.reduce((sum, t) => {
              const school = data.schools.find((s) => s.slug === t.slug);
              return sum + (school?.titles.length || 0);
            }, 0);
            return (
              <Link key={conf.slug} to={`/conferences/${conf.slug}`} className="conf-preview-card">
                <h3>{conf.name}</h3>
                <p>{conf.teams.length} teams · {confTitles} national titles</p>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
