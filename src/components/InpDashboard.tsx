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
        ? '페이지 INP는 방문 중 여러 상호작용을 반영합니다. 매 클릭마다 바뀌지는 않습니다. 개별 이벤트는 PerformanceObserver에서 확인하세요.'
        : '개별 이벤트의 지연 시간입니다. 한 번의 클릭에 여러 이벤트가 포함될 수 있습니다.'} 표시를 지워도 페이지 측정은 계속됩니다.</div>
      {mode === 'webvitals' ? (
        <WebVitalsPanel resetSignal={resetSignal} />
      ) : (
        <PerfObserverPanel resetSignal={resetSignal} />
      )}
    </div>
  );
}
