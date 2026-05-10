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
          Clear
        </button>
      </div>

      {mode === 'webvitals' ? (
        <WebVitalsPanel resetSignal={resetSignal} />
      ) : (
        <PerfObserverPanel resetSignal={resetSignal} />
      )}
    </div>
  );
}
