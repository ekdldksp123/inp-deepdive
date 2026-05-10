/**
 * scheduler.yield() 폴리필.
 * 지원되면 우선순위 보존 양보, 아니면 setTimeout(0) 폴백.
 */
type SchedulerWithYield = { yield?: () => Promise<void> };

declare global {
  interface Window {
    scheduler?: SchedulerWithYield;
  }
}

export function yieldToMain(): Promise<void> {
  if (typeof window !== 'undefined' && window.scheduler?.yield) {
    return window.scheduler.yield();
  }
  return new Promise<void>((r) => setTimeout(r, 0));
}

/** 마이크로태스크 양보 — 매크로태스크 사이로 끼어들 수 없음을 보여주기 위해 의도적으로 제공 */
export function microYield(): Promise<void> {
  return Promise.resolve();
}
