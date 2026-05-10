import { useDeferredValue, useMemo, useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';
import { ITEMS } from '../lib/dataset';

/**
 * 예제 H — useDeferredValue로 검색 리스트 지연
 *
 * BEFORE: 입력 → 5000개 필터 → 렌더. 모두 같은 긴급 업데이트.
 * AFTER:  입력은 즉시, 필터/리스트는 deferred (느려도 입력은 매끄러움)
 */

function expensiveFilter(q: string) {
  const lc = q.toLowerCase();
  const out = ITEMS.filter((it) => it.name.toLowerCase().includes(lc));
  // 인위 부하
  const dummy: number[] = [];
  for (let i = 0; i < 200_000; i++) dummy.push(Math.sqrt(i));
  return out;
}

function BadDemo() {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => expensiveFilter(q), [q]);

  return (
    <>
      <input
        type="search"
        placeholder="검색 — 빠르게 타이핑 해보세요"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <p className="muted" style={{ marginTop: 8 }}>
        결과: {filtered.length.toLocaleString()}건
      </p>
      <div className="item-list" style={{ marginTop: 8 }}>
        {filtered.slice(0, 200).map((it) => (
          <div key={it.id} className="row">
            <span>{it.name}</span>
            <span className="muted">{it.category}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function GoodDemo() {
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q);
  const isStale = deferredQ !== q;

  // useMemo의 deps에 deferredQ를 사용 — 입력 즉시가 아니라 지연된 값으로 필터
  const filtered = useMemo(() => expensiveFilter(deferredQ), [deferredQ]);

  return (
    <>
      <input
        type="search"
        placeholder="검색 — 빠르게 타이핑 해보세요"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <p className="muted" style={{ marginTop: 8 }}>
        결과: {filtered.length.toLocaleString()}건
        {isStale && <em> (업데이트 중…)</em>}
      </p>
      <div
        className="item-list"
        style={{ marginTop: 8, opacity: isStale ? 0.5 : 1, transition: 'opacity 120ms' }}
      >
        {filtered.slice(0, 200).map((it) => (
          <div key={it.id} className="row">
            <span>{it.name}</span>
            <span className="muted">{it.category}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default function H_UseDeferredValue() {
  return (
    <>
      <h2>H. useDeferredValue로 검색 리스트 지연</h2>
      <p className="desc">
        5,000개 데이터셋에 대해 무거운 필터. 빠르게 타이핑하면서 INP 변화를 보세요.
        BEFORE는 글자마다 키 입력 INP가 길어집니다.
      </p>

      <div className="note">
        useTransition은 "내가 setState를 트리거하는 곳"에, useDeferredValue는 "받아온
        값에 대해" 씁니다. 검색 인풋처럼 <em>입력</em>은 긴급하고 <em>리스트 갱신</em>은
        비긴급한 케이스의 표준 패턴.
      </div>

      <SideBySide
        before={<BadDemo />}
        after={<GoodDemo />}
        beforeNote="필터/리스트가 입력과 함께 즉시 갱신 (모두 긴급)"
        afterNote="입력은 즉시, 필터/리스트는 deferred"
      />

      <CodeBlock>{`// BEFORE
const [q, setQ] = useState('');
const filtered = useMemo(() => expensiveFilter(q), [q]);

// AFTER
const [q, setQ] = useState('');
const deferredQ = useDeferredValue(q);
const filtered = useMemo(() => expensiveFilter(deferredQ), [deferredQ]);
const isStale = deferredQ !== q;`}</CodeBlock>
    </>
  );
}
