import { useState } from 'react';
import WebVitalsPanel from './WebVitalsPanel';
import PerfObserverPanel from './PerfObserverPanel';

type Mode = 'webvitals' | 'observer';

export default function InpDashboard() {
  const [mode, setMode] = useState<Mode>('webvitals');
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <div className="dashboard">
      <div className="head">
        <span className="title">INP DASHBOARD</span>
        <div className="switcher">
          <button
            className={mode === 'webvitals' ? 'active' : ''}
            onClick={() => setMode('webvitals')}
          >
            web-vitals
          </button>
          <button
            className={mode === 'observer' ? 'active' : ''}
            onClick={() => setMode('observer')}
          >
            PerformanceObserver
          </button>
        </div>
        <button className="clear" onClick={() => setResetSignal((s) => s + 1)}>
          표시 지우기
        </button>
      </div>

      <div className="metric-help">{mode === 'webvitals'
        ? '페이지 INP에는 앞선 느린 클릭 값이 남을 수 있습니다. BEFORE와 AFTER의 클릭 지연은 PerformanceObserver 탭에서 비교하세요.'
        : '실행 버튼을 누른 뒤 아래 기록에서 click 행을 비교하세요. 짧은 이벤트는 기록되지 않을 수 있습니다.'} 표시를 지워도 페이지 측정은 계속됩니다.</div>
      {mode === 'webvitals' ? (
        <WebVitalsPanel resetSignal={resetSignal} />
      ) : (
        <PerfObserverPanel resetSignal={resetSignal} />
      )}
    </div>
  );
}
