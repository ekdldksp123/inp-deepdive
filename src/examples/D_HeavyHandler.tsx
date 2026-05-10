import { useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';
import { largeJsonRoundtrip } from '../lib/workload';
import { yieldToMain } from '../lib/yield';

/**
 * 예제 D — 무거운 핸들러: 동기 처리 vs 스피너 + 양보
 *
 * BEFORE: 클릭 → 무거운 동기 작업 → 결과 표시. INP 전체가 작업 시간만큼 길어짐.
 * AFTER:  클릭 → 즉시 스피너 페인트 → 양보 → 작업 → 결과. INP는 첫 페인트까지로 짧아짐.
 */

function BadDemo() {
  const [result, setResult] = useState<string>('—');

  function onClick() {
    // 즉시 무거운 작업 시작
    const t0 = performance.now();
    largeJsonRoundtrip(20_000); // ~150ms 추정
    const data = largeJsonRoundtrip(20_000);
    const t1 = performance.now();
    setResult(`${Math.round(t1 - t0)}ms · 항목 ${(data as unknown[]).length}`);
  }

  return (
    <>
      <button className="danger" onClick={onClick}>
        무거운 작업 실행 (BEFORE)
      </button>
      <p className="muted" style={{ marginTop: 12 }}>결과: <strong>{result}</strong></p>
    </>
  );
}

function GoodDemo() {
  const [result, setResult] = useState<string>('—');
  const [phase, setPhase] = useState<'idle' | 'loading'>('idle');

  async function onClick() {
    setPhase('loading');           // 스피너만 우선 페인트 → INP 짧음
    setResult('—');

    // 첫 페인트 기회를 양보
    await yieldToMain();

    const t0 = performance.now();
    largeJsonRoundtrip(20_000);
    await yieldToMain();           // 중간 양보
    const data = largeJsonRoundtrip(20_000);
    const t1 = performance.now();

    setResult(`${Math.round(t1 - t0)}ms · 항목 ${(data as unknown[]).length}`);
    setPhase('idle');
  }

  return (
    <>
      <button className="success" onClick={onClick} disabled={phase === 'loading'}>
        {phase === 'loading' ? '처리 중…' : '무거운 작업 실행 (AFTER)'}
      </button>
      <p className="muted" style={{ marginTop: 12 }}>결과: <strong>{result}</strong></p>
    </>
  );
}

export default function D_HeavyHandler() {
  return (
    <>
      <h2>D. 무거운 핸들러: 동기 vs 스피너 + 양보</h2>
      <p className="desc">
        동일한 무거운 작업(큰 JSON roundtrip × 2)을 두 가지 방식으로 처리합니다.
        BEFORE는 클릭 INP가 작업 전체 시간만큼 길어집니다. AFTER는 첫 페인트(스피너)까지
        매우 짧고, 무거운 일은 그 뒤에 양보하면서 진행됩니다.
      </p>

      <div className="note">
        하단 대시보드에서 BEFORE/AFTER 클릭 INP 차이를 확인하세요. INP의 정의는
        "입력 → 다음 페인트"이므로 스피너라도 먼저 보여주면 수치가 크게 좋아집니다.
      </div>

      <SideBySide
        before={<BadDemo />}
        after={<GoodDemo />}
        beforeNote="동기 무거운 작업 — INP 길어짐"
        afterNote="스피너 먼저 페인트 → yield → 작업"
      />

      <CodeBlock>{`// BEFORE
function onClick() {
  largeJsonRoundtrip(20_000);
  largeJsonRoundtrip(20_000);
  setResult(...);
}

// AFTER
async function onClick() {
  setPhase('loading');         // 즉시 페인트 가능
  await yieldToMain();         // 첫 페인트 기회
  largeJsonRoundtrip(20_000);
  await yieldToMain();         // 중간 양보
  largeJsonRoundtrip(20_000);
  setResult(...);
  setPhase('idle');
}`}</CodeBlock>
    </>
  );
}
