import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

export default function CenturyChampions({ data }) {
  const centuries = data.centuryChampions || [];
  const [selected, setSelected] = useState(centuries[0]?.century?.toString() || '');

  const active = useMemo(() => {
    if (!centuries.length) return null;
    const match = centuries.find((c) => String(c.century) === selected);
    return match || centuries[0];
  }, [centuries, selected]);

  const topCount = active?.leaders[0]?.count || 0;

  return (
    <>
      <PageHero
        eyebrow="Century Club"
        title="Century Champions"
        subtitle={`${data.meta.centuryCount} centuries tracked · which program owns each 100-year span`}
      >
        <Link to="/champions" className="breadcrumb">← Back to Champions</Link>
      </PageHero>

      <div className="century-overview">
        {centuries.map((century) => (
          <button
            key={century.century}
            type="button"
            className={`century-card${String(century.century) === String(active?.century) ? ' active' : ''}`}
            onClick={() => setSelected(String(century.century))}
          >
            <span className="century-card-label">{century.label}</span>
            {century.champion ? (
              <>
                <span className="century-card-champ">
                  <TeamLogo
                    slug={century.champion.slug}
                    name={century.champion.name}
                    hasLogo={century.champion.hasLogo}
                    size="xs"
                  />
                  {century.champion.teamName || century.champion.name}
                </span>
                <span className="century-card-count">{century.champion.count} titles</span>
              </>
            ) : (
              <span className="century-card-count">No titles</span>
            )}
          </button>
        ))}
      </div>

      {active && (
        <section className="panel full-width">
          <div className="title-leaders-toolbar">
            <h2 className="panel-title">
              {active.label} Champions
              <span className="century-range"> {active.rangeLabel}</span>
            </h2>
            <span className="filter-count">{active.seasonCount} seasons · {active.leaders.length} programs</span>
          </div>

          {active.champion && (
            <div className="century-winner-banner">
              <span className="century-winner-label">Century Champion</span>
              <Link to={`/schools/${active.champion.slug}`} className="century-winner-link">
                <TeamLogo
                  slug={active.champion.slug}
                  name={active.champion.name}
                  hasLogo={active.champion.hasLogo}
                  size="md"
                />
                <span>
                  <span className="century-winner-name">{active.champion.teamName || active.champion.name}</span>
                  <span className="century-winner-meta">
                    {active.champion.conference} · {active.champion.count} national titles
                  </span>
                </span>
              </Link>
            </div>
          )}

          <div className="title-leaders-table-wrap">
            <table className="data-table title-leaders-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Program</th>
                  <th>Conference</th>
                  <th>Titles</th>
                  <th>Latest</th>
                </tr>
              </thead>
              <tbody>
                {active.leaders.map((school) => (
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
                    <td>
                      {school.conferenceSlug ? (
                        <Link to={`/conferences/${school.conferenceSlug}`} className="table-link muted">
                          {school.conference}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="has-titles">{school.count}</td>
                    <td>{school.years[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
