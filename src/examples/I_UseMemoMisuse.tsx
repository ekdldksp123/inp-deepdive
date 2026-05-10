import { useMemo, useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';

/**
 * 예제 I — useMemo 남용이 오히려 비용을 늘리는 케이스
 *
 * BEFORE: deps에 매 렌더 새 객체를 넣어 useMemo가 항상 재계산. + 비교 비용도 추가.
 * AFTER:  deps는 원시값. 또는 경량 계산이라면 메모이제이션 자체를 빼는 게 빠름.
 *
 * 측정 포인트: "+1" 버튼 1만 번 클릭 — BEFORE 쪽 INP/시간이 더 큼.
 */

const N = 200;

function rowsOf(active: boolean, n: number) {
  return Array.from({ length: n }, (_, i) => ({ id: i, active }));
}

function BadList({ active }: { active: boolean }) {
  // ❌ deps에 매 렌더 새 객체 — useMemo 의미 없음 + 비교 비용만 추가
  const style = useMemo(
    () => ({ color: active ? '#0070f3' : '#999' }),
    [{ marker: active }], // 매 렌더 새 객체
  );

  return (
    <div className="item-list">
      {rowsOf(active, N).map((r) => (
        <div key={r.id} className="row" style={style}>
          <span>row {r.id}</span>
          <span className="muted">{active ? 'on' : 'off'}</span>
        </div>
      ))}
    </div>
  );
}

function GoodList({ active }: { active: boolean }) {
  // ✅ 경량 계산 — useMemo 자체가 손해. 그냥 매번 계산.
  const style = { color: active ? '#0070f3' : '#999' };

  return (
    <div className="item-list">
      {rowsOf(active, N).map((r) => (
        <div key={r.id} className="row" style={style}>
          <span>row {r.id}</span>
          <span className="muted">{active ? 'on' : 'off'}</span>
        </div>
      ))}
    </div>
  );
}

function Demo({ Cmp, label }: { Cmp: (p: { active: boolean }) => React.ReactNode; label: string }) {
  const [active, setActive] = useState(false);
  const [count, setCount] = useState(0);
  const [elapsed, setElapsed] = useState<number | null>(null);

  function bench() {
    const t0 = performance.now();
    for (let i = 0; i < 1000; i++) setCount((c) => c + 1);
    setActive((v) => !v);
    queueMicrotask(() => setElapsed(Math.round(performance.now() - t0)));
  }

  return (
    <>
      <div className="counter-row">
        <button onClick={bench}>{label} 토글 ({count})</button>
        <span className="pill">last batch: {elapsed ?? '—'}ms</span>
      </div>
      <Cmp active={active} />
    </>
  );
}

export default function I_UseMemoMisuse() {
  return (
    <>
      <h2>I. useMemo 남용 (deps에 매 렌더 새 객체)</h2>
      <p className="desc">
        useMemo는 공짜가 아닙니다. deps 비교 + 이전 값 보관 비용이 있고, deps에 매 렌더
        새 객체/배열/함수가 들어가면 의미가 없습니다.
      </p>

      <div className="note">
        토글 버튼을 여러 번 누르며 last batch 처리 시간을 비교해 보세요. BEFORE는 useMemo
        deps의 객체가 매번 새로 만들어져 매 렌더 재계산 + 비교 비용까지 추가됩니다.
      </div>

      <SideBySide
        before={<Demo Cmp={BadList} label="BEFORE" />}
        after={<Demo Cmp={GoodList} label="AFTER" />}
        beforeNote="useMemo deps에 새 객체 — 항상 cache miss"
        afterNote="경량 계산 — useMemo 제거"
      />

      <CodeBlock>{`// BEFORE
const style = useMemo(
  () => ({ color: active ? 'blue' : 'gray' }),
  [{ marker: active }],   // 매 렌더 새 객체 → 항상 deps 변경으로 인식
);

// AFTER
const style = { color: active ? 'blue' : 'gray' };  // 경량 계산은 그냥 매번`}</CodeBlock>
    </>
  );
}
