# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (25차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.42 (levelScale 0.6 롤백: optimal .750 이나 greedy .477/random .050 동반 상승)
- 열린 HUMAN-QUEUE: 28건 (중요: Q-28 levelScale 기각, 아군 축 4연속 무효 → 숙련 전용 레버 필요)

## 메트릭 (공식 #1.31, 시드 20261202 — 코드 변경 없음, 이번 배치 롤백만)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .014 | [0,.05] | O |
| greedy | .394 | [.2,.35] | X |
| optimal | .633 | [.6,.8] | O |
| run_minutes_median | 26.1 | [20,35] | O |
| dry_streak p90 | 12 | ≤4 | X |
| decision_spread.meaningless | .005 | ≥.02 | X |
| top_build_share | .421 | ≤.15 | X |
| skill_winrate_delta | .173 | ±.06 | X |
| power_threat_ratio | 0 | 범위 | X |

## 이번 배치에서 한 일
- #1.37: protectLevel 1→2 시도. greedy .380→.233(밴드 진입), optimal .675→.450(하한 미달) → 롤백
- 압박 계열 변경은 optimal 마진이 얇아 계속 하한을 깸 (측정 비용 때문에 1반복만 수행)
- 코드는 롤백 상태, 문서만 갱신

## 다음 배치가 할 일
- 스핀 수/유닛 성장 축 중 1개로 optimal 마진 확보 (롤백 시 코드 diff 확인 필수)
- greedy 상한은 냉각 기간 동안 제외

## 플레이
- `npm run dev` — 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
