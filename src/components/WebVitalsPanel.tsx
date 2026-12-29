import { useEffect, useState } from 'react';
import { onINP, type INPMetricWithAttribution } from 'web-vitals/attribution';

function rating(value: number): 'good' | 'warn' | 'bad' {
  if (value <= 200) return 'good';
  if (value <= 500) return 'warn';
  return 'bad';
}

export default function WebVitalsPanel({ resetSignal }: { resetSignal: number }) {
  const [latest, setLatest] = useState<INPMetricWithAttribution | null>(null);
  const [worst, setWorst] = useState<INPMetricWithAttribution | null>(null);
  const [history, setHistory] = useState<{ ts: number; value: number; target: string }[]>([]);

  // 리셋 신호: dashboard에서 Clear 누르면 history 초기화
  useEffect(() => {
    setLatest(null);
    setWorst(null);
    setHistory([]);
  }, [resetSignal]);

  useEffect(() => {
    onINP(
      (metric) => {
        setLatest(metric);
        setWorst((cur) => (!cur || metric.value > cur.value ? metric : cur));
        setHistory((h) =>
          [
            { ts: Date.now(), value: metric.value, target: metric.attribution.interactionTarget || '?' },
            ...h,
          ].slice(0, 8),
        );
      },
      { reportAllChanges: true, durationThreshold: 16 },
    );
  }, []);

  const a = latest?.attribution;

  return (
    <>
      <div className="metrics">
        <div className="metric">
          <div className="label">페이지 INP · 현재</div>
          <div className={`value ${latest ? rating(latest.value) : ''}`}>
            {latest ? `${Math.round(latest.value)}ms` : '—'}
          </div>
          <div className="sub">{latest?.attribution.interactionTarget ?? '클릭/타이핑 해보세요'}</div>
        </div>
        <div className="metric">
          <div className="label">관측한 INP 최댓값</div>
          <div className={`value ${worst ? rating(worst.value) : ''}`}>
            {worst ? `${Math.round(worst.value)}ms` : '—'}
          </div>
          <div className="sub">{worst?.attribution.interactionTarget ?? ''}</div>
        </div>
        <div className="metric">
          <div className="label">Input Delay</div>
          <div className="value">{a ? `${Math.round(a.inputDelay)}ms` : '—'}</div>
          <div className="sub">큐 대기</div>
        </div>
        <div className="metric">
          <div className="label">Processing</div>
          <div className="value">{a ? `${Math.round(a.processingDuration)}ms` : '—'}</div>
          <div className="sub">핸들러 실행</div>
        </div>
        <div className="metric">
          <div className="label">Presentation</div>
          <div className="value">{a ? `${Math.round(a.presentationDelay)}ms` : '—'}</div>
          <div className="sub">스타일~페인트</div>
        </div>
      </div>
      <div className="events">
        {history.length === 0 && <div className="row">페이지 INP가 보고되면 여기에 표시됩니다.</div>}
        {history.map((e, i) => (
          <div key={`${e.ts}-${i}`} className="row">
            {new Date(e.ts).toLocaleTimeString()} — {Math.round(e.value)}ms — {e.target}
          </div>
        ))}
      </div>
    </>
  );
}
