import { useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';
import { busyWait } from '../lib/workload';
import { yieldToMain } from '../lib/yield';

/**
 * 예제 B — Promise 마이크로태스크 vs 매크로태스크 양보
 *
 * 30개 아이템을 각각 10ms 처리. 총 300ms 작업.
 *  - BEFORE: Promise.resolve().then() — 마이크로태스크는 새 input event를 막음
 *  - AFTER:  scheduler.yield() (or setTimeout 0) — 매크로태스크 경계가 생겨 input이 끼어듦
 *
 * 처리 중에 옆 카운터 버튼을 눌러 보세요. INP가 어떻게 다른지 보입니다.
 */

const ITEM_COUNT = 30;
const PER_ITEM_MS = 10;

function Demo({ kind }: { kind: 'micro' | 'macro' }) {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
  const [elapsed, setElapsed] = useState<number | null>(null);

  async function start() {
    setRunning(true);
    setProgress(0);
    setElapsed(null);
    const start = performance.now();

    for (let i = 0; i < ITEM_COUNT; i++) {
      busyWait(PER_ITEM_MS);
      setProgress(i + 1);
      if (kind === 'micro') {
        // ❌ 마이크로태스크 — 같은 매크로태스크 안에서만 비워짐
        await Promise.resolve();
      } else {
        // ✅ 매크로태스크 경계 — input event가 끼어들 수 있음
        await yieldToMain();
      }
    }

    setElapsed(Math.round(performance.now() - start));
    setRunning(false);
  }

  return (
    <>
      <div className="counter-row">
        <button onClick={start} disabled={running}>
          {running ? `처리 중 ${progress}/${ITEM_COUNT}` : `${ITEM_COUNT}개 처리 시작`}
        </button>
        <button className="ghost" onClick={() => setCount((c) => c + 1)}>
          처리 중 클릭 ({count})
        </button>
      </div>
      <p className="muted" style={{ marginTop: 8 }}>
        진행: <strong>{progress}/{ITEM_COUNT}</strong>
        {elapsed !== null && <> &nbsp;|&nbsp; 총 소요: <strong>{elapsed}ms</strong></>}
      </p>
    </>
  );
}

export default function B_YieldStrategies() {
  return (
    <>
      <h2>B. 마이크로태스크 vs 매크로태스크 양보</h2>
      <p className="desc">
        같은 양의 일(10ms × 30)을 두 가지 방식으로 양보합니다. 처리 시작 직후 "처리 중
        클릭" 버튼을 연타해 보세요. BEFORE는 진행이 끝난 뒤에야 클릭이 처리됩니다.
      </p>

      <div className="note">
        <strong>핵심</strong>:
        <code>Promise.resolve()</code>는 같은 매크로태스크의 마이크로태스크 큐로만 들어가서
        새로 들어온 입력 이벤트가 끼어들 수 없습니다. <code>setTimeout(0)</code> /
        <code>scheduler.yield()</code>는 매크로태스크 경계를 만들어 input/render 기회를 줍니다.
      </div>

      <SideBySide
        before={<Demo kind="micro" />}
        after={<Demo kind="macro" />}
        beforeNote="await Promise.resolve() — 마이크로태스크 (양보 안 됨)"
        afterNote="await scheduler.yield() — 매크로태스크 경계 (양보 됨)"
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
  await yieldToMain();      // 매크로태스크 경계
}`}</CodeBlock>
    </>
  );
}
