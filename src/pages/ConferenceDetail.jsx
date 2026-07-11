import { Link, useParams } from 'react-router-dom';
import { PageHero } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

export default function ConferenceDetail({ data }) {
  const { slug } = useParams();
  const conf = data.conferences.find((c) => c.slug === slug);

  if (!conf) {
    return (
      <div className="empty-state">
        <h2>Conference not found</h2>
        <Link to="/conferences">Back to conferences</Link>
      </div>
    );
  }

  const teamsWithMeta = conf.teams
    .map((t) => {
      const school = data.schools.find((s) => s.slug === t.slug);
      return { ...t, titles: school?.titles.length || 0, titleRuns: school?.titleRuns || [], hasLogo: school?.hasLogo || false, teamName: school?.teamName || null, mascot: school?.mascot || null };
    })
    .sort((a, b) => b.titles - a.titles || a.name.localeCompare(b.name));

  const totalTitles = teamsWithMeta.reduce((s, t) => s + t.titles, 0);
  const topProgram = teamsWithMeta[0];

  return (
    <>
      <PageHero
        eyebrow="Conference Profile"
        title={conf.name}
        subtitle={`${conf.teams.length} member programs · ${totalTitles} combined national championships`}
      >
        <Link to="/conferences" className="breadcrumb">← All Conferences</Link>
      </PageHero>

      {topProgram.titles > 0 && (
        <section className="highlight-strip">
          <span>Most titles in conference</span>
          <Link to={`/schools/${topProgram.slug}`} className="highlight-school-link">
            <TeamLogo slug={topProgram.slug} name={topProgram.name} hasLogo={topProgram.hasLogo} size="sm" />
            {topProgram.teamName || topProgram.name} — {topProgram.titles} national {topProgram.titles === 1 ? 'title' : 'titles'}
          </Link>
        </section>
      )}

      <section className="panel">
        <h2 className="panel-title">Member Schools</h2>
        <div className="team-grid">
          {teamsWithMeta.map((team) => (
            <Link key={team.slug} to={`/schools/${team.slug}`} className="team-card">
              <div className="team-card-top">
                <TeamLogo slug={team.slug} name={team.name} hasLogo={team.hasLogo} size="md" />
                <h3>{team.teamName || team.name}</h3>
                {team.titles > 0 && <span className="title-pill">{team.titles} 🏆</span>}
              </div>
              {team.titleRuns.length > 0 ? (
                <p className="team-card-meta">
                  Latest: {team.titleRuns[0].year} ({team.titleRuns[0].record})
                  {team.titleRuns.length > 1 && ` · ${team.titleRuns.length} titles`}
                </p>
              ) : (
                <p className="team-card-meta muted">No national titles</p>
              )}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
