# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (17차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.32 (방벽 빈도 54 시도, 롤백)
- 열린 HUMAN-QUEUE: 21건 (중요: Q-21 greedy 상한 초과, 수치 조정 한계)

## 메트릭 (공식 #1.31, 시드 20261202)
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
- #1.32 방벽 빈도 54 시도: greedy .380→.370 뿐이라 롤백
- 기준선 재확인: greedy .380(300런), optimal .675(80런)
- 수치 미세조정 한계 확인 → 새 적 행동 패턴 필요

## 다음 배치가 할 일
- greedy 만 누르는 새 적 행동 패턴 1개 (optimal 마진 유지, 시드 2개 이상 검증)

## 플레이
- `npm run dev` — 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
