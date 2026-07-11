import { useState } from 'react';
import { useSiteData } from '../context/DataContext';

function initials(name) {
  if (!name) return '?';
  const parts = name.replace(/[()]/g, ' ').split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function TeamLogo({ slug, name, hasLogo, size = 'md', className = '' }) {
  const data = useSiteData();
  const [failed, setFailed] = useState(false);
  const showImage = hasLogo && !failed;
  const logoFile = data?.meta?.logoFiles?.[slug] || `${slug}.png`;
  const version = data?.meta?.logosVersion;

  if (showImage) {
    return (
      <img
        src={`/logos/${logoFile}${version ? `?v=${version}` : ''}`}
        alt=""
        className={`team-logo ${size} ${className}`.trim()}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className={`team-logo placeholder ${size} ${className}`.trim()} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
