# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (26차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.44 (gaugeMax 2 롤백: skill_gap .281→.254). #1.43 extraSpins 2 롤백(변화 없음)
- 열린 HUMAN-QUEUE: 30건 (중요: Q-29/Q-30 아군 파라미터 축 6연속 무효 → 구조 변경 필요)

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
- #1.43 extraSpins 3→2: greedy .397, optimal .675 변화 없음 → 롤백
- #1.44 gaugeMax 3→2: greedy .383, optimal .637, skill_gap 악화 → 롤백
- 코드는 롤백 상태(메트릭은 #1.31 공식값 유지). optimal 80런이 7~10분이라 2반복만 수행

## 다음 배치가 할 일
- 파라미터 축은 소진. 보드 포화 후 스핀을 의미 있게 만드는 구조 변경 1개 (Q-24)
- greedy 상한/optimal 마진 진단은 냉각 중(5반복)

## 플레이
- `npm run dev` — 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
