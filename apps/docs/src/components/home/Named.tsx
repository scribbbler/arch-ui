import React from 'react';

/** A component with a line around it and its name on that line. */
export default function Named({
  name,
  className = '',
  children,
}: {
  name: string;
  className?: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className={`home__named ${className}`}>
      {children}
      <span className="home__named-line">
        <span className="home__named-name">{name}</span>
      </span>
    </div>
  );
}
