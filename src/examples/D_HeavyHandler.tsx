import { flushSync } from 'react-dom';
import { useState } from 'react';
import SideBySide from '../components/SideBySide';
import CodeBlock from '../components/CodeBlock';
import { largeJsonRoundtrip } from '../lib/workload';
import { yieldToMain } from '../lib/yield';

const SIZE = 10000;
type Mode = 'before' | 'after';

export default function D_HeavyHandler() {
  const [rounds, setRounds] = useState(60);
  const [active, setActive] = useState<Mode | null>(null);
  const [done, setDone] = useState(0);
  const [times, setTimes] = useState<Partial<Record<Mode, number>>>({});

  async function run(mode: Mode) {
    const start = performance.now();
    setActive(mode);
    setDone(0);
    try {
      if (mode === 'after') await yieldToMain();
      for (let i = 1; i <= rounds; i++) {
        largeJsonRoundtrip(SIZE);
        if (mode === 'after') flushSync(() => setDone(i));
        else setDone(i);
        if (mode === 'after' && i < rounds) await yieldToMain();
      }
      const elapsed = Math.round(performance.now() - start);
      setTimes(prev => ({ ...prev, [mode]: elapsed }));
    } finally {
      setActive(null);
    }
  }

  function panel(mode: Mode) {
    const busy = active === mode;
    const elapsed = times[mode];
    return <>
      <button data-experiment={'D ' + mode.toUpperCase()} className={mode === 'before' ? 'danger' : 'success'}
        disabled={active !== null} onClick={() => run(mode)}>
        {busy ? <><span aria-hidden="true" className="inp-spinner" />처리 중…</> :
          '무거운 작업 실행 (' + mode.toUpperCase() + ')'}
      </button>
      <progress aria-label="JSON 진행률" value={busy ? done : elapsed == null ? 0 : rounds} max={rounds} />
      <div role="status">{busy ? `JSON 처리 중 · ${done} / ${rounds}` : elapsed == null ? '실행 대기' :
        '완료 · ' + rounds + '회 · 총 ' + elapsed + 'ms'}</div>
    </>;
  }

  return <>
    <h2>D. 작업이 끝나기 전에 화면이 반응할까요?</h2>
    <p className="desc">각 버튼을 한 번씩 누르고 작업 중에 로딩 표시와 진행 막대가 보이는지 비교하세요.
      양쪽 모두 1만 건씩 JSON을 직렬화하고 다시 읽습니다.</p>
    <label>반복 횟수 <select disabled={active !== null} value={rounds}
      onChange={e => { setRounds(Number(e.target.value)); setTimes({}); }}>
      {[10, 30, 60, 100].map(n => <option key={n} value={n}>{n}회 · 총 {n}만 건</option>)}
    </select></label>
    <SideBySide before={panel('before')} after={panel('after')}
      beforeNote="동기 실행 · 로딩 표시가 보일 틈 없이 완료됩니다"
      afterNote="로딩 설정 → 양보 → 진행률을 DOM에 반영하고 다시 양보" />
    <div className="note">두 방식 모두 로딩 상태를 설정합니다. 총 소요 시간에는 양보와 진행 표시 처리도 포함됩니다. 양보하면 브라우저가 화면을 그릴 기회를 얻지만 즉시 그리거나 더 빨리 끝난다는 보장은 없습니다. 차이가 작으면 반복 횟수를 늘려 보세요.</div>
    <CodeBlock>{`// 두 방식 모두 로딩 상태를 설정합니다.
setActive(mode);
if (mode === 'after') await yieldToMain();
for (let i = 1; i <= rounds; i++) {
  largeJsonRoundtrip(10000);
  if (mode === 'after') flushSync(() => setDone(i));
  else setDone(i);
  if (mode === 'after' && i < rounds) await yieldToMain();
}
setActive(null);`}</CodeBlock>
  </>;
}
