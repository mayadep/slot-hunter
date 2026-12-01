# Eval — phase0-baseline

- 측정: **공식** (scale=1, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 4, fail 4, n/a 3

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS |  |
| hard | crash | 0.000 | <= 0 | PASS |  |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS |  |
| hard | run_minutes_max | 14.140 | <= 45 | PASS |  |
| hard | magnitude_max | 1520.000 | <= 1000000 | PASS |  |
| hard | regression_tests | Tests  25 passed (25) | all_pass | PASS |  |
| hard | perf_random_bot_ms_per_run | 2.660 | <= 50 (single thread) | PASS |  |
| target | winrate.random | 0.000 | [0, 0.05] | PASS | n=2000, 95% CI [0.000, 0.002] |
| target | winrate.greedy | 0.000 | [0.2, 0.35] | FAIL | n=2000, 95% CI [0.000, 0.002] |
| target | winrate.optimal | 0.000 | [0.6, 0.8] | FAIL | n=300, 95% CI [0.000, 0.013] |
| target | run_minutes_median | 8.190 | [20, 35] (optimal 봇 전체 런 중앙값) | FAIL |  |
| target | power_threat_ratio | 0.100 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.120, 대상 웨이브 10개 (greedy) |
| target | skill_winrate_delta | 0.000 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | PASS | 최대 이탈: archer |
| target | top_build_share | n/a | <= 0.15 (승리 런 20+ 필요) | n/a | all-bot wins, wins=0, top=- |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS |  |
| target | dry_streak_p90 | 2.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS |  |
| target | decision_spread.meaningless | n/a | 중앙값 >= 0.02 (optimal 결정 시점) | n/a | 선택지 2개 이상인 결정 시점 없음 |
| target | decision_spread.dominant | n/a | <= 0.7 | n/a |  |
| pressure | pressure.winrate.optimal | 0.000 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL |  |
| optimize | build_entropy | n/a | maximize | n/a | all-bot wins |
| optimize | skill_gap | 0.000 | maximize | n/a |  |
| budget | budget.unit_types | 6.000 | <= 24 | PASS |  |
| budget | budget.enemy_behaviors | 5.000 | <= 16 | PASS |  |
| budget | budget.items | 0.000 | <= 40 | PASS |  |
| budget | budget.active_systems | 1.000 | <= 6 | PASS |  |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 2000 | 0.000 | [0.000, 0.002] | 8.98 | 8.23 | 2 |
| greedy | 2000 | 0.000 | [0.000, 0.002] | 8.98 | 8.23 | 2 |
| optimal | 300 | 0.000 | [0.000, 0.013] | 8.96 | 8.19 | 2 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 2000 | 4.60 |
| 2 |  | 2000 | 4.36 |
| 3 |  | 2000 | 3.78 |
| 4 |  | 2000 | 3.12 |
| 5 |  | 2000 | 3.15 |
| 6 |  | 2000 | 2.55 |
| 7 |  | 2000 | 2.22 |
| 8 |  | 1999 | 1.77 |
| 9 |  | 1994 | 1.57 |
| 10 | B | 1936 | 0.85 |
| 11 |  | 15 | 1.32 |
| 12 |  | 12 | 1.20 |
| 13 |  | 6 | 1.04 |
| 14 |  | 3 | 1.01 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 1739 | 0.000 |
| blade | 1920 | 0.000 |
| bomber | 1366 | 0.000 |
| cleric | 1705 | 0.000 |
| frost | 1568 | 0.000 |
| shield | 1850 | 0.000 |

## 기타

- build_entropy: n/a bits (all-bot wins), top build: - n/a
- decision_spread: n=0, median=n/a, meaningless share=n/a, dominant=- n/a
- magnitude_max: 1520.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":5,"items":0,"activeSystems":1}
