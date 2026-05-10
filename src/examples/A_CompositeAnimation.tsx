import { useEffect, useRef, useState } from "react";
import SideBySide from "../components/SideBySide";
import CodeBlock from "../components/CodeBlock";

/**
 * 예제 A — Composite-only vs Layout 유발 애니메이션
 *
 * 200개 박스를 매 프레임 움직이는 동안 우측의 카운터 버튼을 눌러보세요.
 *  - BEFORE: top/left 변경 → 매 프레임 Layout + Paint → 클릭이 큐에서 대기 → INP↑
 *  - AFTER:  transform 변경 → Composite-only → 메인 스레드 여유 → INP↓
 */

const COUNT = 200;
const ids = Array.from({ length: COUNT }, (_, i) => i);

function useBouncing(strategy: "top-left" | "transform", running: boolean) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const start = performance.now();
    const stage = 220; // 가용 가로폭

    const tick = (t: number) => {
      const phase = (t - start) / 1000;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const x = (Math.sin(phase + i * 0.05) + 1) * 0.5 * stage;
        const y = (Math.cos(phase + i * 0.07) + 1) * 0.5 * 130;
        if (strategy === "top-left") {
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
        } else {
          el.style.transform = `translate(${x}px, ${y}px)`;
        }
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [strategy, running]);
  return refs;
}

function Stage({
  strategy,
  running,
  bad,
}: {
  strategy: "top-left" | "transform";
  running: boolean;
  bad: boolean;
}) {
  const refs = useBouncing(strategy, running);
  return (
    <div className="anim-stage">
      {ids.map((i) => (
        <div
          key={i}
          className={`anim-box ${bad ? "bad" : ""}`}
          ref={(el) => {
            refs.current[i] = el;
          }}
          style={{ left: 0, top: 0 }}
        />
      ))}
    </div>
  );
}

function Demo({ strategy }: { strategy: "top-left" | "transform" }) {
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);

  return (
    <>
      <div className="counter-row">
        <button onClick={() => setRunning((v) => !v)}>
          {running ? "애니메이션 멈춤" : "애니메이션 시작"}
        </button>
        <button className="ghost" onClick={() => setCount((c) => c + 1)}>
          여기를 빠르게 클릭 ({count})
        </button>
      </div>
      <Stage
        strategy={strategy}
        running={running}
        bad={strategy === "top-left"}
      />
    </>
  );
}

export default function A_CompositeAnimation() {
  return (
    <>
      <h2>A. Composite-only vs Layout 유발 애니메이션</h2>
      <p className="desc">
        같은 200개 박스를 두 가지 방식으로 움직입니다. 애니메이션을 시작한 뒤
        "여기를 빠르게 클릭" 버튼을 연타하며 하단 INP 대시보드를 비교해 보세요.
      </p>

      <div className="note">
        <strong>측정 포인트</strong>: BEFORE 컬럼은 매 프레임 layout/paint를
        유발 → 클릭의 input delay가 늘어남. AFTER는 GPU composite만 → 메인
        스레드가 여유.
      </div>

      <SideBySide
        before={<Demo strategy="top-left" />}
        after={<Demo strategy="transform" />}
        beforeNote="top/left 변경 — Layout + Paint 매 프레임"
        afterNote="transform 변경 — Composite only"
      />

      <CodeBlock>{`// BEFORE: top/left 매 프레임 변경
el.style.left = x + 'px';
el.style.top = y + 'px';

// AFTER: transform 매 프레임 변경
el.style.transform = \`translate(\${x}px, \${y}px)\`;`}</CodeBlock>
    </>
  );
}
