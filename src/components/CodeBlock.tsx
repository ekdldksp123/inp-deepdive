type Props = { title?: string; children: string };

export default function CodeBlock({ title = '예제 코드 보기', children }: Props) {
  return (
    <details className="code-toggle">
      <summary>{title}</summary>
      <pre className="code"><code>{children}</code></pre>
    </details>
  );
}
