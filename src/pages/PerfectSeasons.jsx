import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, RecordBadge, SectionHeader } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

export default function PerfectSeasons({ data }) {
  const [view, setView] = useState('leaders');
  const topLeader = data.perfectSeasonLeaders[0];

  const soloPerfects = useMemo(
    () => data.perfectSeasonLeaders.filter((l) => l.count === 1),
    [data.perfectSeasonLeaders],
  );

  return (
    <>
      <section className="perfect-hero">
        <span className="eyebrow gold">Exclusive Club</span>
        <h1>40-0 Club</h1>
        <p className="perfect-hero-sub">
          {data.meta.perfectSeasons} national champions went a perfect 40-0 on the way to the title — just{' '}
          {((data.meta.perfectSeasons / data.meta.totalSeasons) * 100).toFixed(1)}% of all champions.
        </p>
        <div className="perfect-hero-stats">
          <div className="perfect-stat">
            <span className="perfect-stat-value">{data.meta.perfectSeasons}</span>
            <span className="perfect-stat-label">Perfect Title Runs</span>
          </div>
          <div className="perfect-stat">
            <span className="perfect-stat-value">{data.meta.perfectSeasonSchools}</span>
            <span className="perfect-stat-label">Schools w/ a 40-0 Title</span>
          </div>
          <div className="perfect-stat">
            <span className="perfect-stat-value">{data.meta.multiPerfectSeasonSchools}</span>
            <span className="perfect-stat-label">Multiple 40-0 Titles</span>
          </div>
          {topLeader && (
            <div className="perfect-stat">
              <span className="perfect-stat-value">{topLeader.count}</span>
              <span className="perfect-stat-label">
                Most by One School
                <Link to={`/schools/${topLeader.slug}`} className="perfect-stat-link">{topLeader.name}</Link>
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="view-toggle">
        <button type="button" className={view === 'leaders' ? 'active' : ''} onClick={() => setView('leaders')}>
          By School
        </button>
        <button type="button" className={view === 'timeline' ? 'active' : ''} onClick={() => setView('timeline')}>
          By Year
        </button>
      </div>

      {view === 'leaders' ? (
        <>
          {data.multiPerfectSeasonLeaders.length > 0 && (
            <section className="panel full-width">
              <SectionHeader title="Multiple Perfect Seasons" />
              <div className="perfect-leaders">
                {data.multiPerfectSeasonLeaders.map((school, i) => (
                  <div key={school.slug} className="perfect-leader-card">
                    <div className="perfect-leader-top">
                      <span className="rank gold-rank">{i + 1}</span>
                      <div>
                        <Link to={`/schools/${school.slug}`} className="perfect-leader-name">
                          <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
                          {school.teamName || school.name}
                        </Link>
                        <span className="perfect-leader-conf">{school.conference} · {school.count} perfect titles</span>
                      </div>
                      <RecordBadge record="40-0" perfectSeason size="sm" />
                    </div>
                    <div className="perfect-years">
                      {school.years.map((year) => (
                        <span key={year} className="perfect-year-chip">{year}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="panel full-width">
            <SectionHeader title={`One-and-Done Perfect Seasons (${soloPerfects.length})`} />
            <div className="solo-perfect-grid">
              {soloPerfects.map((school) => (
                <Link key={school.slug} to={`/schools/${school.slug}`} className="solo-perfect-card">
                  <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
                  <span className="solo-perfect-name">{school.teamName || school.name}</span>
                  <span className="solo-perfect-meta">{school.conference} · {school.years[0]}</span>
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="panel full-width">
          <SectionHeader title="Every 40-0 National Champion" />
          <div className="champions-timeline">
            <div className="champ-row champ-header">
              <span>Year</span>
              <span>Champion</span>
              <span>Record</span>
            </div>
            {data.perfectSeasonChamps.map((c) => (
              <Link key={c.year} to={`/schools/${c.schoolSlug}`} className="champ-row perfect-row">
                <span className="champ-year">{c.year}</span>
                <span className="champ-school">
                  <TeamLogo slug={c.schoolSlug} name={c.schoolName} hasLogo={c.hasLogo} size="sm" />
                  {c.teamName || c.school}
                </span>
                <RecordBadge record="40-0" perfectSeason size="sm" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
