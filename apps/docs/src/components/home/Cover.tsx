import React from 'react';

/** The cover of a record: rings around a point, cut by a horizon. Its colors come from the accent. */
export function Cover(): React.ReactElement {
  return (
    <svg className="home__cover" viewBox="0 0 320 320" aria-hidden="true">
      <rect className="home__art-1" width="320" height="320" />
      <circle className="home__art-2" cx="160" cy="208" r="136" />
      <circle className="home__art-3" cx="160" cy="208" r="100" />
      <circle className="home__art-4" cx="160" cy="208" r="64" />
      <circle className="home__art-5" cx="160" cy="208" r="28" />
      <path className="home__art-1" d="M0 208H320V320H0Z" />
      <path className="home__art-2" d="M24 208H296V218H24Z" />
      <path className="home__art-3" d="M60 232H260V240H60Z" />
      <path className="home__art-4" d="M96 254H224V260H96Z" />
      <path className="home__art-5" d="M132 274H188V278H132Z" />
    </svg>
  );
}
