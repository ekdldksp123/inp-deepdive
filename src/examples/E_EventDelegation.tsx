import { useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';

/**
 * 예제 E — 1000개 핸들러 vs 1개 위임 핸들러
 *
 * 1000개 행. 행을 클릭하면 선택됨.
 *  - BEFORE: 행마다 onClick 함수 인스턴스. 부모 리렌더 시 1000개 재생성.
 *  - AFTER:  부모에 1개 onClick. data-id 로 식별.
 *
 * 핸들러 자체가 가벼우면 INP 차이는 작지만, 메모리/GC 부담은 BEFORE가 훨씬 큼.
 * 메모리 패널과 React DevTools "Highlight Updates"로 비교해 보세요.
 */

const ROWS = Array.from({ length: 1000 }, (_, i) => ({
  id: i,
  label: `행 ${String(i).padStart(4, '0')}`,
}));

function BadList() {
  const [selected, setSelected] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  return (
    <>
      <div className="counter-row">
        <button onClick={() => setTick((t) => t + 1)}>부모 리렌더 ({tick})</button>
        <span className="pill">선택: {selected ?? '—'}</span>
      </div>
      <div className="item-list">
        {ROWS.map((row) => (
          <div
            key={row.id}
            className="row"
            // 매 렌더마다 새 함수 인스턴스 생성 → 1000개 GC 압박
            onClick={() => setSelected(row.id)}
            style={selected === row.id ? { background: '#fff3e0' } : undefined}
          >
            <span>{row.label}</span>
            <span className="muted">{tick}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function GoodList() {
  const [selected, setSelected] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  // 부모 한 곳에 핸들러 1개. 이벤트 위임으로 처리.
  function onClickList(e: React.MouseEvent<HTMLDivElement>) {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
    if (!target) return;
    const id = Number(target.dataset.id);
    setSelected(id);
  }

  return (
    <>
      <div className="counter-row">
        <button onClick={() => setTick((t) => t + 1)}>부모 리렌더 ({tick})</button>
        <span className="pill">선택: {selected ?? '—'}</span>
      </div>
      <div className="item-list" onClick={onClickList}>
        {ROWS.map((row) => (
          <div
            key={row.id}
            className="row"
            data-id={row.id}
            style={selected === row.id ? { background: '#e8f5e9' } : undefined}
          >
            <span>{row.label}</span>
            <span className="muted">{tick}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export default function E_EventDelegation() {
  return (
    <>
      <h2>E. 이벤트 위임 vs 행마다 핸들러</h2>
      <p className="desc">
        같은 1000행 리스트입니다. "부모 리렌더"를 여러 번 누르면서 INP / 메모리 변화를
        보세요. BEFORE는 매 렌더마다 1000개의 새 onClick 인스턴스를 만듭니다.
      </p>

      <div className="note">
        Chrome DevTools → Performance → Memory 체크 후 record하면 BEFORE 쪽 GC 빈도가
        높은 것을 확인할 수 있습니다.
      </div>

      <SideBySide
        before={<BadList />}
        after={<GoodList />}
        beforeNote="행마다 onClick. 1000개 함수 재생성"
        afterNote="부모 1개 onClick + data-id 위임"
      />

      <CodeBlock>{`// BEFORE
{rows.map((row) => (
  <div key={row.id} onClick={() => setSelected(row.id)}>...</div>
))}

// AFTER
function onClickList(e) {
  const t = e.target.closest('[data-id]');
  if (t) setSelected(Number(t.dataset.id));
}
<div onClick={onClickList}>
  {rows.map((row) => <div key={row.id} data-id={row.id}>...</div>)}
</div>`}</CodeBlock>
    </>
  );
}
