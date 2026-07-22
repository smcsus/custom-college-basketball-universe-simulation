import { Link, NavLink, Outlet } from 'react-router-dom';
import TeamLogo from './TeamLogo';

const nav = [
  { to: '/', label: 'Home', end: true },
  { to: '/conferences', label: 'Conferences' },
  { to: '/schools', label: 'Schools' },
  { to: '/champions', label: 'Champions' },
  { to: '/repeat-winners', label: 'Repeat Winners' },
  { to: '/century-champions', label: 'Centuries' },
  { to: '/perfect-seasons', label: '40-0 Club' },
];

export default function Layout({ data }) {
  const latest = data.champions[data.champions.length - 1];

  return (
    <div className="app">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">CD</span>
            <div>
              <strong>Campus Dynasty</strong>
              <span>College Basketball Universe</span>
            </div>
          </Link>
          <nav className="main-nav">
            {nav.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-badge">
            <span className="badge-label">{latest.year} Champion</span>
            <Link to={`/schools/${latest.schoolSlug}`} className="badge-champion">
              <TeamLogo slug={latest.schoolSlug} name={latest.schoolName} hasLogo={latest.hasLogo} size="xs" />
              <span className="badge-champion-name">{latest.teamName || latest.school}</span>
              <span className="badge-record">{latest.record}</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>
          {data.meta.totalConferences} conferences · {data.meta.totalTeams} teams · {data.meta.firstYear}–
          {data.meta.lastYear}
        </p>
      </footer>
    </div>
  );
}
