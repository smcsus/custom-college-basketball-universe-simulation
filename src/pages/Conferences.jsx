import { Link } from 'react-router-dom';
import { PageHero } from '../components/UI';

export default function Conferences({ data }) {
  return (
    <>
      <PageHero
        eyebrow="League Structure"
        title="Conferences"
        subtitle={`${data.meta.totalConferences} conferences · ${data.meta.totalTeams} teams · 16 teams per conference`}
      />
      <div className="conf-grid">
        {data.conferences.map((conf) => {
          const titleCount = conf.teams.reduce((sum, t) => {
            const school = data.schools.find((s) => s.slug === t.slug);
            return sum + (school?.titles.length || 0);
          }, 0);
          const champSchools = conf.teams.filter((t) => {
            const school = data.schools.find((s) => s.slug === t.slug);
            return school?.titles.length;
          }).length;

          return (
            <Link key={conf.slug} to={`/conferences/${conf.slug}`} className="conf-card">
              <div className="conf-card-header">
                <h2>{conf.name}</h2>
                <span className="conf-badge">16 Teams</span>
              </div>
              <div className="conf-card-stats">
                <div>
                  <span className="mini-stat-value">{titleCount}</span>
                  <span className="mini-stat-label">National Titles</span>
                </div>
                <div>
                  <span className="mini-stat-value">{champSchools}</span>
                  <span className="mini-stat-label">Programs w/ Titles</span>
                </div>
              </div>
              <ul className="conf-team-preview">
                {conf.teams.slice(0, 4).map((t) => (
                  <li key={t.slug}>{t.name}</li>
                ))}
                <li className="more">+{conf.teams.length - 4} more</li>
              </ul>
            </Link>
          );
        })}
      </div>
    </>
  );
}
