import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

function SchoolLink({ school }) {
  return (
    <Link to={`/schools/${school.slug}`} className="table-link conf-history-link">
      <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="xs" />
      <span>{school.teamName || school.name}</span>
    </Link>
  );
}

function LeadersTable({ leaders, topCount, titleLabel }) {
  return (
    <div className="title-leaders-table-wrap">
      <table className="data-table title-leaders-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Program</th>
            <th>{titleLabel}</th>
          </tr>
        </thead>
        <tbody>
          {leaders.map((school) => (
            <tr key={school.slug}>
              <td className="rank-cell">{school.rank}</td>
              <td>
                <Link to={`/schools/${school.slug}`} className="title-leader-program">
                  <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
                  <span>
                    <span className="title-leader-name">{school.teamName || school.name}</span>
                    {school.teamName && <span className="title-leader-short">{school.name}</span>}
                  </span>
                </Link>
                {topCount > 0 && (
                  <div className="title-leader-bar-wrap">
                    <div
                      className="title-leader-bar"
                      style={{ width: `${(school.count / topCount) * 100}%` }}
                    />
                  </div>
                )}
              </td>
              <td className={school.count > 0 ? 'has-titles' : ''}>{school.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ConferenceHistory({ data }) {
  const { slug } = useParams();
  const [decade, setDecade] = useState('all');
  const conf = data.conferences.find((c) => c.slug === slug);
  const history = conf?.history;

  const decades = useMemo(() => {
    if (!history) return [];
    const set = new Set();
    for (const season of history.seasons) {
      set.add(Math.floor(season.year / 10) * 10);
    }
    return [...set].sort((a, b) => b - a);
  }, [history]);

  const filteredSeasons = useMemo(() => {
    if (!history) return [];
    if (decade === 'all') return history.seasons;
    const d = parseInt(decade, 10);
    return history.seasons.filter((s) => s.year >= d && s.year < d + 10);
  }, [history, decade]);

  if (!conf || !history) {
    return (
      <div className="empty-state">
        <h2>Conference history not found</h2>
        <Link to={conf ? `/conferences/${conf.slug}` : '/conferences'}>
          Back to {conf?.name || 'conferences'}
        </Link>
      </div>
    );
  }

  const topConf = history.confTitleLeaders[0];
  const topReg = history.regSeasonLeaders[0];

  return (
    <>
      <PageHero
        eyebrow={`${conf.name} Conference`}
        title="Conference History"
        subtitle={`${conf.name} only · ${history.seasonCount} seasons · ${history.firstYear} through ${history.lastYear}`}
      >
        <Link to={`/conferences/${conf.slug}`} className="breadcrumb">
          ← Back to {conf.name}
        </Link>
      </PageHero>

      <div className="title-leaders-stats">
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{topConf?.teamName || topConf?.name}</span>
          <span className="title-leaders-stat-label">Most conf. titles ({topConf?.count || 0})</span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{topReg?.teamName || topReg?.name}</span>
          <span className="title-leaders-stat-label">Most reg. season titles ({topReg?.count || 0})</span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{history.seasonCount}</span>
          <span className="title-leaders-stat-label">Seasons tracked</span>
        </div>
      </div>

      <div className="content-grid">
        <section className="panel">
          <h2 className="panel-title">{conf.name} Conference Tournament Champions</h2>
          <LeadersTable
            leaders={history.confTitleLeaders}
            topCount={topConf?.count || 0}
            titleLabel="Titles"
          />
        </section>

        <section className="panel">
          <h2 className="panel-title">{conf.name} Regular Season Champions</h2>
          <LeadersTable
            leaders={history.regSeasonLeaders}
            topCount={topReg?.count || 0}
            titleLabel="Titles"
          />
        </section>
      </div>

      <section className="panel full-width">
        <div className="panel-toolbar">
          <h2 className="panel-title">
            Season-by-Season Results {decade !== 'all' && `· ${decade}s`} ({filteredSeasons.length})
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
          <table className="data-table conf-history-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Conf. Champion</th>
                <th>Reg. Season</th>
              </tr>
            </thead>
            <tbody>
              {filteredSeasons.map((season) => (
                <tr key={season.year}>
                  <td className="year-cell">{season.year}</td>
                  <td>
                    <SchoolLink school={season.confChampion} />
                  </td>
                  <td>
                    <SchoolLink school={season.regSeasonChampion} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
