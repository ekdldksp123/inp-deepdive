import { useState, useTransition } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';
import { ITEMS } from '../lib/dataset';

/**
 * 예제 G — useTransition으로 무거운 탭 전환 INP 개선
 *
 * BEFORE: 탭 클릭 즉시 5000개 필터링 + 렌더 → 클릭 INP가 매우 김
 * AFTER:  탭 하이라이트는 즉시, 무거운 렌더는 useTransition으로 비긴급 처리
 */

const TABS = ['A', 'B', 'C', 'D'] as const;
type Tab = (typeof TABS)[number];

// 의도적으로 비싼 필터 (정렬 + 문자 조작)
function expensiveFilter(tab: Tab) {
  const out = ITEMS.filter((it) => it.category === tab);
  // 인위적으로 부하 추가
  const dummy: number[] = [];
  for (let i = 0; i < 200_000; i++) dummy.push(Math.sqrt(i));
  return out;
}

function BadDemo() {
  const [tab, setTab] = useState<Tab>('A');
  const list = expensiveFilter(tab); // 매 렌더 즉시 실행 (긴급)

  return (
    <>
      <div className="counter-row">
        {TABS.map((t) => (
          <button
            key={t}
            className={tab === t ? '' : 'ghost'}
            onClick={() => setTab(t)}
          >
            카테고리 {t}
          </button>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 8 }}>탭 전환 시 INP가 길어집니다.</p>
      <div className="item-list" style={{ marginTop: 8 }}>
        {list.slice(0, 200).map((it) => (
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
  const [tab, setTab] = useState<Tab>('A');
  const [pendingTab, setPendingTab] = useState<Tab>('A'); // 긴급 (버튼 하이라이트)
  const [isPending, startTransition] = useTransition();
  const list = expensiveFilter(tab);

  function choose(next: Tab) {
    setPendingTab(next); // 즉시 반영 (긴급)
    startTransition(() => {
      setTab(next);      // 무거운 렌더 (비긴급, 중단 가능)
    });
  }

  return (
    <>
      <div className="counter-row">
        {TABS.map((t) => (
          <button
            key={t}
            className={pendingTab === t ? '' : 'ghost'}
            onClick={() => choose(t)}
          >
            카테고리 {t}
          </button>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 8 }}>
        버튼 하이라이트 즉시, 리스트는 백그라운드에서 갱신
        {isPending && <em> (업데이트 중…)</em>}
      </p>
      <div
        className="item-list"
        style={{ marginTop: 8, opacity: isPending ? 0.5 : 1, transition: 'opacity 120ms' }}
      >
        {list.slice(0, 200).map((it) => (
          <div key={it.id} className="row">
            <span>{it.name}</span>
            <span className="muted">{it.category}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default function G_UseTransition() {
  return (
    <>
      <h2>G. useTransition으로 탭 전환 INP 낮추기</h2>
      <p className="desc">
        같은 무거운 필터링 작업을 두 가지 방식으로 처리합니다. 탭을 빠르게 번갈아
        누르면서 INP를 비교해 보세요.
      </p>

      <div className="note">
        AFTER 컬럼에서 탭을 빠르게 누르면 React가 이전 transition 렌더를 버리고 최신
        탭으로 다시 시작합니다 (interruptible). BEFORE는 모든 클릭이 끝까지 처리됨.
      </div>

      <SideBySide
        before={<BadDemo />}
        after={<GoodDemo />}
        beforeNote="모든 setState가 긴급 — 무거운 렌더가 클릭 INP를 끌어올림"
        afterNote="버튼 하이라이트만 긴급, 리스트는 transition (중단 가능)"
      />

      <CodeBlock>{`// BEFORE
function choose(next) {
  setTab(next); // 모든 setState가 긴급
}

// AFTER
const [isPending, startTransition] = useTransition();

function choose(next) {
  setPendingTab(next);          // 긴급 (버튼 하이라이트)
  startTransition(() => {
    setTab(next);               // 비긴급 (중단 가능)
  });
}`}</CodeBlock>
    </>
  );
}
