import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, SectionHeader } from '../components/UI';
import TeamLogo from '../components/TeamLogo';

function streakLabel(length) {
  if (length === 2) return 'Back-to-back';
  if (length === 3) return 'Three-peat';
  if (length === 4) return 'Four-peat';
  if (length === 5) return 'Five-peat';
  return `${length}-peat`;
}

export default function RepeatWinners({ data }) {
  const [view, setView] = useState('streaks');
  const [minLength, setMinLength] = useState('2');

  const min = parseInt(minLength, 10);

  const filteredStreaks = useMemo(
    () => data.titleStreaks.filter((s) => s.length >= min),
    [data.titleStreaks, min],
  );

  const filteredSchools = useMemo(
    () => data.repeatWinners.filter((w) => w.longestStreak >= min),
    [data.repeatWinners, min],
  );

  const longest = data.titleStreaks[0];

  return (
    <>
      <PageHero
        eyebrow="Dynasty Club"
        title="Repeat Winners"
        subtitle={`${data.meta.titleStreaks} consecutive title streaks · ${data.meta.repeatWinnerSchools} schools have gone back-to-back or better`}
      >
        <Link to="/champions" className="breadcrumb">← Back to Champions</Link>
      </PageHero>

      <div className="title-leaders-stats">
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{data.meta.longestTitleStreak}</span>
          <span className="title-leaders-stat-label">
            Longest streak
            {longest && (
              <Link to={`/schools/${longest.slug}`} className="school-stat-link">
                {longest.teamName || longest.name}
              </Link>
            )}
          </span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{data.meta.threePeatPlus}</span>
          <span className="title-leaders-stat-label">Three-peats or longer</span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{data.meta.repeatWinnerSchools}</span>
          <span className="title-leaders-stat-label">Schools who've done it</span>
        </div>
        <div className="title-leaders-stat">
          <span className="title-leaders-stat-value">{filteredStreaks.length}</span>
          <span className="title-leaders-stat-label">Streaks shown</span>
        </div>
      </div>

      <div className="view-toggle">
        <button type="button" className={view === 'streaks' ? 'active' : ''} onClick={() => setView('streaks')}>
          By Streak
        </button>
        <button type="button" className={view === 'schools' ? 'active' : ''} onClick={() => setView('schools')}>
          By School
        </button>
      </div>

      <section className="panel full-width">
        <div className="title-leaders-toolbar">
          <h2 className="panel-title">
            {view === 'streaks' ? 'Consecutive Title Streaks' : "Who's Done It"}
          </h2>
          <label className="title-leaders-filter">
            Minimum streak
            <select value={minLength} onChange={(e) => setMinLength(e.target.value)} className="filter-select">
              <option value="2">2+ (back-to-back)</option>
              <option value="3">3+ (three-peat)</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </select>
          </label>
        </div>

        {view === 'streaks' ? (
          <div className="repeat-streak-list">
            {filteredStreaks.map((streak) => (
              <Link
                key={`${streak.slug}-${streak.startYear}`}
                to={`/schools/${streak.slug}`}
                className="repeat-streak-card"
              >
                <span className={`repeat-streak-badge length-${Math.min(streak.length, 5)}`}>
                  {streak.length}×
                </span>
                <TeamLogo slug={streak.slug} name={streak.name} hasLogo={streak.hasLogo} size="sm" />
                <div className="repeat-streak-info">
                  <span className="repeat-streak-name">{streak.teamName || streak.name}</span>
                  <span className="repeat-streak-meta">
                    {streakLabel(streak.length)} · {streak.conference} · {streak.startYear}–{streak.endYear}
                  </span>
                </div>
                <div className="repeat-streak-years">
                  {streak.years.map((year) => (
                    <span key={year} className="perfect-year-chip">{year}</span>
                  ))}
                </div>
              </Link>
            ))}
            {filteredStreaks.length === 0 && (
              <p className="panel-note">No streaks match this filter.</p>
            )}
          </div>
        ) : (
          <div className="repeat-school-list">
            {filteredSchools.map((school, i) => (
              <div key={school.slug} className="repeat-school-card">
                <div className="repeat-school-top">
                  <span className="rank gold-rank">{i + 1}</span>
                  <Link to={`/schools/${school.slug}`} className="perfect-leader-name">
                    <TeamLogo slug={school.slug} name={school.name} hasLogo={school.hasLogo} size="sm" />
                    {school.teamName || school.name}
                  </Link>
                  <span className="repeat-school-best">
                    Best: {school.longestStreak} in a row
                  </span>
                </div>
                <div className="repeat-school-streaks">
                  {school.streaks.map((streak) => (
                    <div key={`${streak.startYear}-${streak.endYear}`} className="repeat-school-streak-row">
                      <span className={`repeat-streak-badge compact length-${Math.min(streak.length, 5)}`}>
                        {streak.length}×
                      </span>
                      <span className="repeat-school-streak-label">
                        {streakLabel(streak.length)} · {streak.startYear}–{streak.endYear}
                      </span>
                      <div className="repeat-streak-years">
                        {streak.years.map((year) => (
                          <span key={year} className="perfect-year-chip">{year}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {filteredSchools.length === 0 && (
              <p className="panel-note">No schools match this filter.</p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
