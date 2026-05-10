import { EXAMPLES, EXAMPLE_KEYS, type ExampleKey } from '../examples';

type Props = {
  active: ExampleKey;
  onChange: (key: ExampleKey) => void;
};

export default function Sidebar({ active, onChange }: Props) {
  return (
    <aside className="nav">
      <h1>INP Deep Dive</h1>
      <p className="subtitle">학습 노트 §1~§5 · 예제 A~I</p>
      <ul>
        {EXAMPLE_KEYS.map((k) => (
          <li key={k}>
            <a
              href={`#${k}`}
              className={k === active ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault();
                onChange(k);
                location.hash = k;
              }}
            >
              <span className="key">{k}</span>
              {EXAMPLES[k].title}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
