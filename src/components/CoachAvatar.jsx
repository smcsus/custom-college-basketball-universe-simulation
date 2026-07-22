import { useState } from 'react';

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
}

export default function CoachAvatar({ schoolSlug, coach, size = 'hero' }) {
  const [failed, setFailed] = useState(false);
  const src = `/coaches/${schoolSlug}/${coach.slug}.png`;

  if (failed) {
    return (
      <div className={`coach-avatar coach-avatar-${size}`} aria-hidden="true">
        {initials(coach.name)}
      </div>
    );
  }

  return (
    <div className={`coach-avatar coach-avatar-photo coach-avatar-${size}`}>
      <img src={src} alt={coach.name} onError={() => setFailed(true)} />
    </div>
  );
}
