import { Link } from 'react-router-dom';
import TeamLogo from './TeamLogo';

export function StatCard({ label, value, sub, to, highlight }) {
  const inner = (
    <>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </>
  );
  const className = `stat-card${to ? ' link-card' : ''}${highlight ? ' stat-card-highlight' : ''}`;
  return to ? (
    <Link to={to} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  );
}

export function TeamChip({ name, slug, titles }) {
  return (
    <Link to={`/schools/${slug}`} className="team-chip">
      <span>{name}</span>
      {titles > 0 && <span className="chip-badge">{titles}</span>}
    </Link>
  );
}

export function SchoolLink({ slug, name, teamName, hasLogo, className = '' }) {
  const label = teamName || name;
  return (
    <Link to={`/schools/${slug}`} className={`school-link ${className}`.trim()}>
      <TeamLogo slug={slug} name={name} hasLogo={hasLogo} size="sm" />
      <span className="school-link-text">
        <span className="school-link-name">{label}</span>
        {teamName && <span className="school-link-short">{name}</span>}
      </span>
    </Link>
  );
}

export function RecordBadge({ record, perfectSeason, size = 'md' }) {
  return (
    <span className={`record-badge ${size}${perfectSeason ? ' perfect' : ''}`}>
      {record}
      {perfectSeason && <span className="perfect-tag">40-0</span>}
    </span>
  );
}

export function PageHero({ eyebrow, title, subtitle, children }) {
  return (
    <section className="page-hero">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {subtitle && <p className="hero-sub">{subtitle}</p>}
      {children}
    </section>
  );
}

export function SectionHeader({ title, action }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {action}
    </div>
  );
}
