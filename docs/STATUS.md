# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (19차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.35 (greedy 상한 초과 냉각 등록, 코드 변경 없음)
- 열린 HUMAN-QUEUE: 23건 (중요: Q-23 greedy 냉각, Q-22 저격 계열 기각)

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
- greedy 상한 초과가 3연속 기각(#1.32~34)돼 LOOP.md 6장대로 냉각 등록 (Q-23)
- dry_streak 원인 조사: 교체-only 스핀이 gain=false 로 집계되는 것이 유력 (코드 변경 없음)
- optimal 측정 비용(80런 약 9분) 때문에 코드 반복은 하지 않고 기록만 함

## 다음 배치가 할 일
- analysis/ 에 dry_streak 원인 분해 보조 측정 후 원인 확정되면 1변경 (optimal .633 악화 금지)
- greedy 상한은 냉각 5반복 동안 제외

## 플레이
- `npm run dev` — 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
