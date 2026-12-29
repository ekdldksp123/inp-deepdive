import { useEffect, useState } from 'react';

type EventEntry = {
  ts: number;
  name: string;
  duration: number;
  target?: string;
};

type LoafEntry = {
  ts: number;
  duration: number;
  blockingDuration: number;
  scriptCount: number;
};

function rating(ms: number): 'good' | 'warn' | 'bad' {
  if (ms <= 200) return 'good';
  if (ms <= 500) return 'warn';
  return 'bad';
}

/**
 * web-vitals 라이브러리 없이 PerformanceObserver만으로 INP를 흉내냅니다.
 * - 'event' 엔트리: 인터랙션의 duration (입력~다음 페인트)
 * - 'long-animation-frame' 엔트리: 메인 스레드 점유 프레임
 */
export default function PerfObserverPanel({ resetSignal }: { resetSignal: number }) {
  const [clicks, setClicks] = useState<Record<string, number>>({});
  const [events, setEvents] = useState<EventEntry[]>([]);
  const [loafs, setLoafs] = useState<LoafEntry[]>([]);

  useEffect(() => {
    setClicks({});
    setEvents([]);
    setLoafs([]);
  }, [resetSignal]);

  useEffect(() => {
    const supported = (type: string) =>
      PerformanceObserver.supportedEntryTypes?.includes(type as never);

    const eventObs = new PerformanceObserver((list) => {
      const next = list.getEntries().map((e) => {
        const ee = e as PerformanceEventTiming;
        return {
          ts: Date.now(),
          name: ee.name,
          duration: ee.duration,
          target: ee.target ? describeTarget(ee.target as Element) : undefined,
        };
      });
      // Keep both sides even when pointer events evict a click from the raw log.
      const measured: Record<string, number> = {};
      for (const { name, target, duration } of next) {
        if (name === 'click' && target && /^[BD] (BEFORE|AFTER)$/.test(target)) {
          measured[target] = Math.round(duration);
        }
      }
      if (Object.keys(measured).length) setClicks(prev => ({ ...prev, ...measured }));
      setEvents((cur) => [...next.reverse(), ...cur].slice(0, 8));
    });

    try {
      eventObs.observe({
        type: 'event',
        buffered: true,
        // @ts-expect-error durationThreshold is supported by browsers
        durationThreshold: 16,
      });
    } catch {
      /* ignore */
    }

    let loafObs: PerformanceObserver | null = null;
    if (supported('long-animation-frame')) {
      loafObs = new PerformanceObserver((list) => {
        const next = list.getEntries().map((e) => {
          const le = e as PerformanceEntry & {
            blockingDuration: number;
            scripts: { name: string }[];
          };
          return {
            ts: Date.now(),
            duration: le.duration,
            blockingDuration: le.blockingDuration,
            scriptCount: le.scripts?.length ?? 0,
          };
        });
        setLoafs((cur) => [...next, ...cur].slice(0, 5));
      });
      try {
        loafObs.observe({ type: 'long-animation-frame', buffered: true });
      } catch {
        /* ignore */
      }
    }

    return () => {
      eventObs.disconnect();
      loafObs?.disconnect();
    };
  }, []);

  const worst = events.reduce((m, e) => Math.max(m, e.duration), 0);
  const latest = events[0];

  return (
    <>
      {['B', 'D'].map(key => {
        const before = clicks[key + ' BEFORE'];
        const after = clicks[key + ' AFTER'];
        if (before == null && after == null) return null;
        return (
          <div key={key} style={{ marginBottom: 6, fontVariantNumeric: 'tabular-nums' }}>
            <strong>{key} · 마지막으로 기록된 click</strong>
            {'　'}BEFORE {before == null ? '—' : before + 'ms'}
            {'　'}AFTER {after == null ? '—' : after + 'ms'}
          </div>
        );
      })}
      <div className="metrics">
        <div className="metric">
          <div className="label">Latest event</div>
          <div className={`value ${latest ? rating(latest.duration) : ''}`}>
            {latest ? `${Math.round(latest.duration)}ms` : '—'}
          </div>
          <div className="sub">{latest?.name ?? '클릭해 보세요'}</div>
        </div>
        <div className="metric">
          <div className="label">최근 8개 중 최댓값</div>
          <div className={`value ${worst ? rating(worst) : ''}`}>
            {worst ? `${Math.round(worst)}ms` : '—'}
          </div>
          <div className="sub">최근 8건 중</div>
        </div>
        <div className="metric">
          <div className="label">LoAF count</div>
          <div className="value">{loafs.length}</div>
          <div className="sub">long-animation-frame</div>
        </div>
        <div className="metric">
          <div className="label">Worst LoAF</div>
          <div className="value">
            {loafs.length ? `${Math.round(Math.max(...loafs.map((l) => l.duration)))}ms` : '—'}
          </div>
          <div className="sub">총 프레임 길이</div>
        </div>
        <div className="metric">
          <div className="label">Worst blocking</div>
          <div className="value">
            {loafs.length
              ? `${Math.round(Math.max(...loafs.map((l) => l.blockingDuration)))}ms`
              : '—'}
          </div>
          <div className="sub">메인 스레드 점유</div>
        </div>
      </div>
      <div className="events">
        {events.length === 0 && (
          <div className="row">PerformanceObserver — 인터랙션이 없습니다.</div>
        )}
        {events.map((e, i) => (
          <div key={`${e.ts}-${i}`} className="row">
            {new Date(e.ts).toLocaleTimeString()} — {e.name} — {Math.round(e.duration)}ms{' '}
            {e.target ? `(${e.target})` : ''}
          </div>
        ))}
      </div>
    </>
  );
}

function describeTarget(el: Element): string {
  const experiment = el.closest('[data-experiment]')?.getAttribute('data-experiment');
  if (experiment) return experiment;
  const id = el.id ? `#${el.id}` : '';
  const cls = el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : '';
  return `${el.tagName.toLowerCase()}${id}${cls}`;
}
