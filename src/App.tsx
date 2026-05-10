import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import InpDashboard from './components/InpDashboard';
import { EXAMPLES, EXAMPLE_KEYS, type ExampleKey } from './examples';

function readHash(): ExampleKey {
  const k = location.hash.replace('#', '').toUpperCase();
  return (EXAMPLE_KEYS as string[]).includes(k) ? (k as ExampleKey) : 'A';
}

export default function App() {
  const [active, setActive] = useState<ExampleKey>(() => readHash());

  useEffect(() => {
    const onHash = () => setActive(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const Example = EXAMPLES[active].Component;

  return (
    <div className="app">
      <Sidebar active={active} onChange={setActive} />
      <main className="content">
        <Example />
      </main>
      <InpDashboard />
    </div>
  );
}
