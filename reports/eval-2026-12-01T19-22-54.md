# Eval — 2026-12-01T19-22-54

- 측정: **공식** (scale=1, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 5, fail 6, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS |  |
| hard | crash | 0.000 | <= 0 | PASS |  |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS |  |
| hard | run_minutes_max | 43.030 | <= 45 | PASS |  |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS |  |
| hard | regression_tests | Tests  50 passed (50) | all_pass | PASS |  |
| hard | perf_random_bot_ms_per_run | 6.250 | <= 50 (single thread) | PASS |  |
| target | winrate.random | 0.039 | [0, 0.05] | PASS | n=2000, 95% CI [0.031, 0.048] |
| target | winrate.greedy | 0.241 | [0.2, 0.35] | PASS | n=2000, 95% CI [0.223, 0.260] |
| target | winrate.optimal | 0.260 | [0.6, 0.8] | FAIL | n=300, 95% CI [0.214, 0.312] |
| target | run_minutes_median | 24.630 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS |  |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.079, 대상 웨이브 30개 (greedy) |
| target | skill_winrate_delta | 0.124 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber |
| target | top_build_share | 0.359 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=78, top=blade+cleric |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS |  |
| target | dry_streak_p90 | 11.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL |  |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=18650, spread<0.02 비율 0.801 |
| target | decision_spread.dominant | 0.359 | <= 0.7 | PASS | 최빈 최선택: spin |
| pressure | pressure.winrate.optimal | 0.260 | [0.1, 0.3] (압박 단계에서만 목표) | PASS |  |
| optimize | build_entropy | 2.697 | maximize | n/a | optimal wins |
| optimize | skill_gap | 0.019 | maximize | n/a |  |
| budget | budget.unit_types | 6.000 | <= 24 | PASS |  |
| budget | budget.enemy_behaviors | 5.000 | <= 16 | PASS |  |
| budget | budget.items | 0.000 | <= 40 | PASS |  |
| budget | budget.active_systems | 2.000 | <= 6 | PASS |  |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 2000 | 0.039 | [0.031, 0.048] | 17.89 | 16.75 | 8 |
| greedy | 2000 | 0.241 | [0.223, 0.260] | 22.98 | 24.26 | 11 |
| optimal | 300 | 0.260 | [0.214, 0.312] | 23.04 | 24.63 | 16 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 2000 | 6.08 |
| 2 |  | 2000 | 5.71 |
| 3 |  | 2000 | 5.51 |
| 4 |  | 2000 | 5.19 |
| 5 |  | 2000 | 6.11 |
| 6 |  | 1999 | 5.46 |
| 7 |  | 1995 | 5.24 |
| 8 |  | 1987 | 4.60 |
| 9 |  | 1982 | 4.33 |
| 10 | B | 1975 | 2.51 |
| 11 |  | 1645 | 3.78 |
| 12 |  | 1637 | 3.59 |
| 13 |  | 1622 | 3.41 |
| 14 |  | 1612 | 3.23 |
| 15 |  | 1592 | 3.08 |
| 16 |  | 1578 | 2.84 |
| 17 |  | 1561 | 2.74 |
| 18 |  | 1551 | 2.58 |
| 19 |  | 1543 | 2.46 |
| 20 | B | 1531 | 2.13 |
| 21 |  | 1218 | 2.16 |
| 22 |  | 1213 | 2.04 |
| 23 |  | 1211 | 1.94 |
| 24 |  | 1203 | 1.86 |
| 25 |  | 1194 | 1.78 |
| 26 |  | 1180 | 1.67 |
| 27 |  | 1165 | 1.61 |
| 28 |  | 1134 | 1.53 |
| 29 |  | 1095 | 1.48 |
| 30 | B | 1050 | 1.56 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 1672 | -0.029 |
| blade | 1988 | -0.001 |
| bomber | 1295 | 0.124 |
| cleric | 1699 | 0.033 |
| frost | 1324 | -0.038 |
| shield | 1848 | 0.003 |

## 기타

- build_entropy: 2.697 bits (optimal wins), top build: blade+cleric 0.359
- decision_spread: n=18650, median=0.0049, meaningless share=0.801, dominant=spin 0.359
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":5,"items":0,"activeSystems":2}
