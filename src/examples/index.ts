import A from './A_CompositeAnimation';
import B from './B_YieldStrategies';
import D from './D_HeavyHandler';
import E from './E_EventDelegation';
import F from './F_LayoutThrashing';
import G from './G_UseTransition';
import H from './H_UseDeferredValue';
import I from './I_UseMemoMisuse';

export type ExampleKey = 'A' | 'B' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export const EXAMPLES: Record<
  ExampleKey,
  { key: ExampleKey; title: string; Component: () => React.ReactNode }
> = {
  A: { key: 'A', title: 'Composite-only 애니메이션', Component: A },
  B: { key: 'B', title: '마이크로 vs 매크로 양보', Component: B },
  D: { key: 'D', title: '무거운 핸들러 + 양보', Component: D },
  E: { key: 'E', title: '이벤트 위임 vs 핸들러 폭발', Component: E },
  F: { key: 'F', title: '레이아웃 스래싱', Component: F },
  G: { key: 'G', title: 'useTransition 탭 전환', Component: G },
  H: { key: 'H', title: 'useDeferredValue 검색', Component: H },
  I: { key: 'I', title: 'useMemo 남용', Component: I },
};

export const EXAMPLE_KEYS: ExampleKey[] = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'I'];
