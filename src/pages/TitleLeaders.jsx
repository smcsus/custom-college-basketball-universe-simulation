import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

export default function TitleLeaders({ data }) {
  const [minTitles, setMinTitles] = useState('1');

  const filtered = useMemo(() => {
    const min = parseInt(minTitles, 10);
    return data.allTitleLeaders.filter((s) => s.titles >= min);
  }, [data.allTitleLeaders, minTitles]);

  const topCount = data.allTitleLeaders[0]?.titles || 0;

  return (
    <>
      <PageHero
        eyebrow="Championship History"
        title="All-Time Title Leaders"
        subtitle={`${data.meta.titleWinningSchools} programs with at least one national title · ranked by total championships`}
      >
        <Link to="/champions" className="breadcrumb">← Back to Champions</Link>
      </PageHero>

      <div className="title-leaders-stats">
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{data.allTitleLeaders[0]?.teamName || data.allTitleLeaders[0]?.name}</span>
          <span className="title-leaders-stat-label">Most titles ({topCount})</span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{data.meta.titleWinningSchools}</span>
          <span className="title-leaders-stat-label">Programs w/ a title</span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{filtered.length}</span>
          <span className="title-leaders-stat-label">Shown in list</span>
        </div>
      </div>

      <section className="panel full-width">
        <div className="title-leaders-toolbar">
          <h2 className="panel-title">Full Rankings</h2>
          <label className="title-leaders-filter">
            Minimum titles
            <select value={minTitles} onChange={(e) => setMinTitles(e.target.value)} className="filter-select">
              <option value="1">1+ titles</option>
              <option value="2">2+ titles</option>
              <option value="3">3+ titles</option>
              <option value="5">5+ titles</option>
              <option value="10">10+ titles</option>
            </select>
          </label>
        </div>

        <div className="title-leaders-table-wrap">
          <table className="data-table title-leaders-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Program</th>
                <th>Conference</th>
                <th>Titles</th>
                <th>Latest</th>
                <th>40-0</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((school, i) => (
                <tr key={school.slug}>
                  <td className="rank-cell">{i + 1}</td>
                  <td>
                    <Link to={`/schools/${school.slug}`} className="title-leader-program">
                      <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
                      <span>
                        <span className="title-leader-name">{school.teamName || school.name}</span>
                        {school.teamName && <span className="title-leader-short">{school.name}</span>}
                      </span>
                    </Link>
                    <div className="title-leader-bar-wrap">
                      <div
                        className="title-leader-bar"
                        style={{ width: `${(school.titles / topCount) * 100}%` }}
                      />
                    </div>
                  </td>
                  <td>
                    <Link to={`/conferences/${school.conferenceSlug}`} className="table-link muted">
                      {school.conference}
                    </Link>
                  </td>
                  <td className="has-titles">{school.titles}</td>
                  <td>{school.latestTitle}</td>
                  <td>{school.perfectSeasonCount || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
