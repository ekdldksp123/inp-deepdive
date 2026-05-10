export type Item = { id: number; name: string; category: 'A' | 'B' | 'C' | 'D' };

const CATEGORIES = ['A', 'B', 'C', 'D'] as const;

/** 5,000개 고정 데이터셋 — useDeferredValue / useTransition 데모용 */
export const ITEMS: Item[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i,
  name: `Item ${String(i).padStart(4, '0')}`,
  category: CATEGORIES[i % 4],
}));
