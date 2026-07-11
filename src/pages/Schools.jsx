import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, SchoolLink } from '../components/UI';

export default function Schools({ data }) {
  const [query, setQuery] = useState('');
  const [confFilter, setConfFilter] = useState('all');
  const [sort, setSort] = useState('name');

  const filtered = useMemo(() => {
    let list = [...data.schools];
    if (query) {
      list = list.filter((s) => {
        const q = query.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.teamName?.toLowerCase().includes(q) ||
          s.mascot?.toLowerCase().includes(q)
        );
      });
    }
    if (confFilter !== 'all') {
      list = list.filter((s) => s.conferenceSlug === confFilter);
    }
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'titles') list.sort((a, b) => b.titles.length - a.titles.length || a.name.localeCompare(b.name));
    if (sort === 'conference') list.sort((a, b) => a.conference.localeCompare(b.conference) || a.name.localeCompare(b.name));
    return list;
  }, [data.schools, query, confFilter, sort]);

  return (
    <>
      <PageHero
        eyebrow="Program Directory"
        title="Schools"
        subtitle={`Browse all ${data.meta.totalTeams} Campus Dynasty programs · ${data.meta.logosAvailable} logos uploaded`}
      />
      <div className="filters-bar">
        <input
          type="search"
          placeholder="Search schools..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <select value={confFilter} onChange={(e) => setConfFilter(e.target.value)} className="filter-select">
          <option value="all">All Conferences</option>
          {data.conferences.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="filter-select">
          <option value="name">Sort: Name</option>
          <option value="titles">Sort: Titles</option>
          <option value="conference">Sort: Conference</option>
        </select>
        <span className="filter-count">{filtered.length} schools</span>
      </div>
      <div className="schools-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>School</th>
              <th>Conference</th>
              <th>Titles</th>
              <th>Latest Title</th>
              <th>Title Record</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((school) => (
              <tr key={school.slug}>
                <td>
                  <SchoolLink slug={school.slug} name={school.name} teamName={school.teamName} hasLogo={school.hasLogo} />
                </td>
                <td>
                  <Link to={`/conferences/${school.conferenceSlug}`} className="table-link muted">
                    {school.conference}
                  </Link>
                </td>
                <td className={school.titles.length ? 'has-titles' : ''}>{school.titles.length || '—'}</td>
                <td>{school.titles[0] || '—'}</td>
                <td>{school.titleRuns[0]?.record || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
