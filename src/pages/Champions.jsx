import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, RecordBadge, SectionHeader } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

export default function Champions({ data }) {
  const [decade, setDecade] = useState('all');
  const [schoolFilter, setSchoolFilter] = useState('all');

  const decades = useMemo(() => {
    const set = new Set();
    for (const c of data.champions) {
      set.add(Math.floor(c.year / 10) * 10);
    }
    return [...set].sort((a, b) => b - a);
  }, [data.champions]);

  const titleWinners = useMemo(
    () =>
      [...data.schools]
        .filter((s) => s.titles.length)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [data.schools]
  );

  const filtered = useMemo(() => {
    let list = [...data.champions].reverse();
    if (decade !== 'all') {
      const d = parseInt(decade, 10);
      list = list.filter((c) => c.year >= d && c.year < d + 10);
    }
    if (schoolFilter !== 'all') {
      list = list.filter((c) => c.schoolSlug === schoolFilter);
    }
    return list;
  }, [data.champions, decade, schoolFilter]);

  const repeatChamps = data.allTitleLeaders.slice(0, 12);

  return (
    <>
      <PageHero
        eyebrow="Title History"
        title="National Champions"
        subtitle={`${data.meta.totalSeasons} seasons · ${data.meta.firstYear} through ${data.meta.lastYear} · ${data.meta.perfectSeasons} perfect 40-0 title runs`}
      />

      <section className="highlight-strip gold-strip">
        <span>40-0 Club</span>
        <Link to="/perfect-seasons">
          {data.meta.perfectSeasons} perfect seasons · {data.meta.mostPerfectSeasonSchool} leads with {data.meta.mostPerfectSeasons}
        </Link>
      </section>

      <section className="highlight-strip">
        <span>Repeat Winners</span>
        <Link to="/repeat-winners">
          {data.meta.titleStreaks} consecutive streaks · {data.meta.repeatWinnerSchools} schools have gone back-to-back or better
        </Link>
      </section>

      <section className="highlight-strip">
        <span>Century Champions</span>
        <Link to="/century-champions">
          {data.meta.centuryCount} centuries · click to see who dominated each 100-year span
        </Link>
      </section>

      <div className="content-grid">
        <section className="panel">
          <SectionHeader
            title="All-Time Title Leaders"
            action={
              <Link to="/champions/leaders" className="text-link">
                Full rankings →
              </Link>
            }
          />
          <div className="leaderboard compact">
            {repeatChamps.map((s) => (
              <Link key={s.slug} to={`/schools/${s.slug}`} className="leader-row">
                <span className="rank">{s.rank}</span>
                <TeamLogo slug={s.slug} name={s.name} hasLogo={s.hasLogo} size="sm" />
                <span className="leader-name">{s.teamName || s.name}</span>
                <span className="leader-titles">{s.titles}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Filters</h2>
          <div className="filter-stack">
            <label>
              Decade
              <select value={decade} onChange={(e) => setDecade(e.target.value)} className="filter-select full">
                <option value="all">All Decades</option>
                {decades.map((d) => (
                  <option key={d} value={d}>
                    {d}s
                  </option>
                ))}
              </select>
            </label>
            <label>
              School
              <select value={schoolFilter} onChange={(e) => setSchoolFilter(e.target.value)} className="filter-select full">
                <option value="all">All Schools</option>
                {titleWinners.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name} ({s.titles.length})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>
      </div>

      <section className="panel full-width">
        <h2 className="panel-title">
          Championship Results {decade !== 'all' && `· ${decade}s`} ({filtered.length})
        </h2>
        <div className="champions-timeline">
          <div className="champ-row champ-header">
            <span>Year</span>
            <span>Champion</span>
            <span>Record</span>
          </div>
          {filtered.map((c) => (
            <Link key={c.year} to={`/schools/${c.schoolSlug}`} className="champ-row">
              <span className="champ-year">{c.year}</span>
              <span className="champ-school">
                <TeamLogo slug={c.schoolSlug} name={c.schoolName} hasLogo={c.hasLogo} size="sm" />
                {c.teamName || c.school}
              </span>
              <RecordBadge record={c.record} perfectSeason={c.perfectSeason} size="sm" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
