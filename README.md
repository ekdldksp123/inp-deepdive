# INP Deep Dive

학습 노트 `study-notes-inp-deepdive.md` (Day 1)의 예제 A~I를 실제로 인터랙션해보고 INP를 실시간 측정할 수 있는 Vite + React 19 + TypeScript 프로젝트.

## 실행

```bash
npm install
npm run dev
# http://localhost:5173
```

## 화면 구성

```
┌──────────┬──────────────────────────────────────────────┐
│ Sidebar  │ Example title + description                  │
│ A~I 목록 │ ┌───────────────┬───────────────┐           │
│          │ │   BEFORE      │    AFTER      │           │
│          │ │   (red top)   │   (green top) │           │
│          │ └───────────────┴───────────────┘           │
│          │ [예제 코드 보기]                              │
└──────────┴──────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────┐
│ INP DASHBOARD  [web-vitals | PerformanceObserver] [표시 지우기]│
│ 페이지 INP · 관측한 INP 최댓값 · Input/Processing/Presentation   │
│ 최근 인터랙션 로그 (최대 8건)                              │
└──────────────────────────────────────────────────────────┘
```

- **상단**: 현재 예제. 좌측 BEFORE / 우측 AFTER 동시 비교.
- **하단 대시보드**: 두 가지 측정 방식을 토글로 전환.
  - `web-vitals`: 공식 라이브러리 (Attribution 빌드). INP 정의대로 측정 + 3가지 지연 분해.
  - `PerformanceObserver`: 라이브러리 없이 `event` + `long-animation-frame` 엔트리만으로 직접.

## 예제 매핑

| 예제 | 학습 노트 | 핵심 |
|---|---|---|
| A | §1 / 예제 A | top/left vs transform 애니메이션 — Composite-only |
| B | §2 / 예제 B | `Promise.resolve()` vs `scheduler.yield()` |
| D | §4 / 예제 D | 무거운 핸들러를 스피너 + yield로 분할 |
| E | §4 / 예제 E | 1000개 onClick vs 이벤트 위임 |
| F | §4 / 예제 F | 레이아웃 스래싱 (read/write 인터리빙) |
| G | §5 / 예제 G | `useTransition`으로 탭 전환 |
| H | §5 / 예제 H | `useDeferredValue`로 검색 리스트 지연 |
| I | §5 / 예제 I | `useMemo` 남용 (deps에 새 객체) |

> 예제 C(web-vitals 측정 코드)는 별도 페이지가 아닌 **하단 대시보드 자체**가 살아있는 구현입니다.

## 사용 흐름 (1시간)

1. **A**: 애니메이션 시작 → "여기를 빠르게 클릭" 연타 → 대시보드 INP 비교
2. **B**: BEFORE/AFTER에서 각각 처리 시작 → 즉시 옆 버튼 연타 → BEFORE는 끝나야 반응
3. **D**: BEFORE/AFTER 버튼 한 번씩 클릭 → 작업 중 로딩 표시와 클릭 지연 차이 확인
4. **E**: "부모 리렌더" 여러 번 → 메모리/DevTools에서 함수 인스턴스 차이 확인
5. **F**: 두 컬럼 처리 시간 비교 → DevTools Performance에서 Layout 막대 비교
6. **G**: 탭 빠르게 번갈아 누르기 → 인터럽션 동작 확인
7. **H**: 검색 인풋 빠르게 타이핑 → 입력 매끄러움 비교
8. **I**: 토글 여러 번 → last batch 시간 비교

## 디렉토리 구조

```
inp-deepdive/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles.css
    ├── components/
    │   ├── Sidebar.tsx
    │   ├── SideBySide.tsx
    │   ├── CodeBlock.tsx
    │   ├── InpDashboard.tsx
    │   ├── WebVitalsPanel.tsx
    │   └── PerfObserverPanel.tsx
    ├── lib/
    │   ├── workload.ts         busyWait, heavyCompute, largeJsonRoundtrip
    │   ├── yield.ts            scheduler.yield 폴리필
    │   └── dataset.ts          5000개 mock items
    └── examples/
        ├── index.ts            registry
        ├── A_CompositeAnimation.tsx
        ├── B_YieldStrategies.tsx
        ├── D_HeavyHandler.tsx
        ├── E_EventDelegation.tsx
        ├── F_LayoutThrashing.tsx
        ├── G_UseTransition.tsx
        ├── H_UseDeferredValue.tsx
        └── I_UseMemoMisuse.tsx
```

## 측정 팁

- [B 실험](https://ekdldksp123.github.io/inp-deepdive/#B)과 [D 실험](https://ekdldksp123.github.io/inp-deepdive/#D)에서 PerformanceObserver 탭을 먼저 열고 실행 버튼을 차례로 누르세요. 각 실행 직후 `click` 행의 BEFORE와 AFTER를 비교합니다. 매우 짧은 이벤트는 표시되지 않을 수 있습니다.
- 페이지 INP에는 앞선 느린 상호작용이 남을 수 있습니다. 작업의 총 소요 시간과 개별 이벤트 지연은 각각 다른 값입니다.
- AFTER에서는 진행률을 `flushSync`로 DOM에 반영합니다. 브라우저가 매번 그린다는 보장은 없으며 동기 업데이트 비용도 포함됩니다. 두 실험은 사용자 피드백 비교용입니다.

- **CPU 스로틀링**: Chrome DevTools → Performance → CPU 4× slowdown 켜면 차이가 더 극명하게 보입니다.
- **첫 측정은 노이즈**: 페이지 로드 직후 측정값은 무시하고, 표시 지우기를 누른 뒤 의도한 인터랙션만 비교하세요.
- **Long Animation Frames**: PerformanceObserver 모드에서 `long-animation-frame`은 Chrome 123+ 필요.
- **Scheduler.yield**: Chrome 129+ 정식. 미지원 브라우저는 자동으로 `setTimeout(0)` 폴백.

## 주의

- 학습용 코드입니다. 일부 예제는 의도적으로 무거운 작업을 합니다 (저사양 기기 주의).
- React 19 + Vite 6 환경이 필요합니다 (Node 18.18+).
