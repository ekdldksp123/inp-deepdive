import { flushSync } from 'react-dom';
import { useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';
import { busyWait } from '../lib/workload';
import { yieldToMain } from '../lib/yield';


const PER_ITEM_MS = 10;

function Demo({ kind, total, locked, lock }: { total: number; locked: boolean; lock: (busy: boolean) => void; kind: 'micro' | 'macro' }) {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
  const [elapsed, setElapsed] = useState<number | null>(null);

  async function start() {
    lock(true);
    setRunning(true);
    setProgress(0);
    setElapsed(null);
    const start = performance.now();

    for (let i = 0; i < total; i++) {
      busyWait(PER_ITEM_MS);
      // yield와 React의 DOM 반영은 별개다. 페인트 시점은 브라우저가 정한다.
      if (kind === 'macro') flushSync(() => setProgress(i + 1));
      else setProgress(i + 1);
      if (kind === 'micro') {
        // ❌ 마이크로태스크 — 같은 매크로태스크 안에서만 비워짐
        await Promise.resolve();
      } else {
        // ✅ 매크로태스크 경계 — input event가 끼어들 수 있음
        await yieldToMain();
      }
    }

    setElapsed(Math.round(performance.now() - start));
    lock(false);
    setRunning(false);
  }

  return (
    <>
      <div className="counter-row">
        <button data-experiment={kind === 'macro' ? 'B AFTER' : 'B BEFORE'} onClick={start} disabled={locked}>
          {running ? `처리 중 ${progress}/${total}` : `${total}개 처리 시작`}
        </button>
        <button className="ghost" onClick={() => setCount((c) => c + 1)}>
          처리 중 클릭 ({count})
        </button>
      </div>
      <progress aria-label="진행률" max={total} value={progress} />
      <p className="muted" style={{ marginTop: 8 }}>
        진행: <strong>{progress}/{total}</strong>
        {elapsed !== null && <> &nbsp;|&nbsp; 총 소요: <strong>{elapsed}ms</strong></>}
      </p>
    </>
  );
}

export default function B_YieldStrategies() {
  const [total, setTotal] = useState(30);
  const [locked, lock] = useState(false);
  return (
    <>
      <h2>B. 마이크로태스크 vs 매크로태스크 양보</h2>
      <p className="desc">
        같은 양의 일(10ms × {total})을 두 가지 방식으로 양보합니다. 처리 시작 직후 "처리 중
        클릭" 버튼을 연타해 보세요. BEFORE는 진행이 끝난 뒤에야 클릭이 처리됩니다.
      </p>

      <div className="note">
        <strong>핵심</strong>:
        <code>Promise.resolve()</code>는 같은 매크로태스크의 마이크로태스크 큐로만 들어가서
        새로 들어온 입력 이벤트가 끼어들 수 없습니다. <code>setTimeout(0)</code> /
        <code>scheduler.yield()</code>는 매크로태스크 경계를 만들어 input/render 기회를 줍니다.
      </div>

      <label>반복 횟수 <select disabled={locked} value={total} onChange={e => setTotal(Number(e.target.value))}>
        {[30, 60, 100].map(n => <option key={n} value={n}>{n}회 · 약 {10*n}ms 작업</option>)}
      </select></label>
      <SideBySide key={total}
        before={<Demo total={total} locked={locked} lock={lock} kind="micro" />}
        after={<Demo total={total} locked={locked} lock={lock} kind="macro" />}
        beforeNote="await Promise.resolve() — 마이크로태스크 (양보 안 됨)"
        afterNote={(typeof window.scheduler?.yield === 'function') ? 'scheduler.yield() · 태스크 사이에 양보' : 'setTimeout(0) · 대체 방식으로 양보'}
      />

      <CodeBlock>{`// BEFORE
for (const it of items) {
  busyWait(10);
  await Promise.resolve(); // 마이크로태스크 — 새 input 막음
}

// AFTER
import { yieldToMain } from './lib/yield'; // scheduler.yield 폴리필
for (const it of items) {
  busyWait(10);
  flushSync(() => setProgress(n => n + 1)); // 진행 표시를 DOM에 반영
  await yieldToMain();      // 매크로태스크 경계
}`}</CodeBlock>
    </>
  );
}
