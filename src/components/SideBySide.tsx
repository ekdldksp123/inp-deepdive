import type { ReactNode } from 'react';

type Props = {
  before: ReactNode;
  after: ReactNode;
  beforeNote?: string;
  afterNote?: string;
};

export default function SideBySide({ before, after, beforeNote, afterNote }: Props) {
  return (
    <div className="side-by-side">
      <section className="side bad-side">
        <h3>BEFORE</h3>
        {beforeNote && <p className="muted">{beforeNote}</p>}
        <div className="content">{before}</div>
      </section>
      <section className="side good-side">
        <h3>AFTER</h3>
        {afterNote && <p className="muted">{afterNote}</p>}
        <div className="content">{after}</div>
      </section>
    </div>
  );
}
