/** 정확히 ms만큼 메인 스레드를 점유 (busy-wait) */
export function busyWait(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // burn CPU
  }
}

/** Math 연산을 N번 — 호출 횟수에 비례하는 부하 */
export function heavyCompute(iterations: number): number {
  let result = 0;
  for (let i = 0; i < iterations; i++) {
    result += Math.sqrt(i) * Math.sin(i);
  }
  return result;
}

/** 큰 JSON 직렬화/역직렬화 — 핸들러 안 무거운 동기 작업 시뮬레이션 */
export function largeJsonRoundtrip(size = 10_000): unknown {
  const arr = Array.from({ length: size }, (_, i) => ({
    id: i,
    name: `item-${i}`,
    tags: ['a', 'b', 'c'],
    nested: { value: Math.random() },
  }));
  const json = JSON.stringify(arr);
  return JSON.parse(json);
}
