import { useRef, useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';

/**
 * 예제 F — 레이아웃 스래싱 (read → write 반복)
 *
 * 200개 박스의 너비를 10px씩 늘리는 동작.
 *  - BEFORE: 각 박스에 대해 read(offsetWidth) → write(style.width) 반복 → 매번 강제 reflow
 *  - AFTER:  read 모두 → write 모두. Layout 한 번만.
 */

const COUNT = 200;
const ids = Array.from({ length: COUNT }, (_, i) => i);

function Box({ refSet }: { refSet: (el: HTMLDivElement | null) => void }) {
  return (
    <div
      ref={refSet}
      style={{
        display: 'inline-block',
        width: 20,
        height: 12,
        margin: 1,
        background: 'linear-gradient(135deg, #0070f3, #5b9bff)',
        borderRadius: 2,
      }}
    />
  );
}

function BadDemo() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [elapsed, setElapsed] = useState<number | null>(null);

  function onClick() {
    const t0 = performance.now();
    // ❌ read → write → read → write … 매번 강제 reflow
    for (const el of refs.current) {
      if (!el) continue;
      el.style.width = el.offsetWidth + 1 + 'px';
    }
    setElapsed(Math.round(performance.now() - t0));
  }

  return (
    <>
      <button className="danger" onClick={onClick}>너비 +1px (BEFORE)</button>
      <p className="muted" style={{ marginTop: 8 }}>
        소요: <strong>{elapsed ?? '—'}ms</strong>
      </p>
      <div style={{ marginTop: 8 }}>
        {ids.map((i) => (
          <Box key={i} refSet={(el) => { refs.current[i] = el; }} />
        ))}
      </div>
    </>
  );
}

function GoodDemo() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [elapsed, setElapsed] = useState<number | null>(null);

  function onClick() {
    const t0 = performance.now();
    // ✅ 모든 read를 먼저
    const widths = refs.current.map((el) => (el ? el.offsetWidth : 0));
    // ✅ 그 다음 모든 write
    refs.current.forEach((el, i) => {
      if (el) el.style.width = widths[i] + 1 + 'px';
    });
    setElapsed(Math.round(performance.now() - t0));
  }

  return (
    <>
      <button className="success" onClick={onClick}>너비 +1px (AFTER)</button>
      <p className="muted" style={{ marginTop: 8 }}>
        소요: <strong>{elapsed ?? '—'}ms</strong>
      </p>
      <div style={{ marginTop: 8 }}>
        {ids.map((i) => (
          <Box key={i} refSet={(el) => { refs.current[i] = el; }} />
        ))}
      </div>
    </>
  );
}

export default function F_LayoutThrashing() {
  return (
    <>
      <h2>F. 레이아웃 스래싱 (read/write 인터리빙)</h2>
      <p className="desc">
        같은 결과(200개 박스 너비 +1px). 두 컬럼의 처리 시간을 비교해 보세요. BEFORE는
        브라우저가 매 read마다 pending write를 플러시해 강제 reflow를 일으킵니다.
      </p>

      <div className="note">
        실제 INP보다는 처리 시간 자체의 차이가 더 잘 보이는 케이스입니다. DevTools →
        Performance에서 record하면 BEFORE 쪽 Layout 막대가 줄지어 늘어선 모습을 볼 수
        있습니다.
      </div>

      <SideBySide
        before={<BadDemo />}
        after={<GoodDemo />}
        beforeNote="read → write 반복 — 매 step마다 reflow"
        afterNote="read 모두 → write 모두 — Layout 1회"
      />

      <CodeBlock>{`// BEFORE: read와 write 인터리빙 → reflow 200회
for (const el of boxes) {
  el.style.width = el.offsetWidth + 1 + 'px';
}

// AFTER: read 모두 → write 모두
const widths = boxes.map(el => el.offsetWidth);
boxes.forEach((el, i) => {
  el.style.width = widths[i] + 1 + 'px';
});`}</CodeBlock>
    </>
  );
}
