# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (13차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.28 (릴 blank→유닛, 롤백; dry_streak 냉각)
- 열린 HUMAN-QUEUE: 18건 (중요: Q-18 dry 계열 3회 기각, 냉각)

## 메트릭 (공식 #1.25, 시드 20261202)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .013 | [0,.05] | O |
| greedy | .382 | [.2,.35] | X |
| optimal | .610 | [.6,.8] | O (경계) |
| run_minutes_median | 26.3 | [20,35] | O |
| dry_streak p90 | 12 | ≤4 | X |
| decision_spread.meaningless | .0051 | ≥.02 | X |
| top_build_share | .361 | ≤.15 | X |
| skill_winrate_delta | .176 | ±.06 | X |
| power_threat_ratio | 0 | 범위 | X |

## 이번 배치에서 한 일
- #1.27 dry 보정 5연속 시도: 시드 777 optimal .625 이나 4242 .538 → 롤백 (메트릭 표는 #1.25 공식값 그대로)
- 방벽병 효과: optimal .623→.610, greedy .420→.382
- 첫 실행이 10분 타임아웃으로 끊겨 60분 타임아웃으로 재실행 (약 40분 소요)

## 다음 배치가 할 일
- dry 보정을 optimal 상승 변경과 짝으로 재시도, 또는 decision_spread 가설
- 공식 평가는 배치당 1회, 긴 타임아웃 필수

## 플레이
- `npm run dev` — 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
