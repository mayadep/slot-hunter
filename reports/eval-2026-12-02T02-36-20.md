# Eval — 2026-12-02T02-36-20

- 측정: **공식** (scale=1, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 5, fail 6, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS |  |
| hard | crash | 0.000 | <= 0 | PASS |  |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS |  |
| hard | run_minutes_max | 36.810 | <= 45 | PASS |  |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS |  |
| hard | regression_tests | Tests  50 passed (50) | all_pass | PASS |  |
| hard | perf_random_bot_ms_per_run | 5.830 | <= 50 (single thread) | PASS |  |
| target | winrate.random | 0.013 | [0, 0.05] | PASS | n=2000, 95% CI [0.009, 0.020] |
| target | winrate.greedy | 0.382 | [0.2, 0.35] | FAIL | n=2000, 95% CI [0.360, 0.403] |
| target | winrate.optimal | 0.610 | [0.6, 0.8] | PASS | n=300, 95% CI [0.554, 0.663] |
| target | run_minutes_median | 26.280 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS |  |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.182, 대상 웨이브 30개 (greedy) |
| target | skill_winrate_delta | 0.176 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber |
| target | top_build_share | 0.361 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=183, top=archer+blade |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS |  |
| target | dry_streak_p90 | 12.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL |  |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=28315, spread<0.02 비율 0.753 |
| target | decision_spread.dominant | 0.289 | <= 0.7 | PASS | 최빈 최선택: spin |
| pressure | pressure.winrate.optimal | 0.610 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL |  |
| optimize | build_entropy | 2.770 | maximize | n/a | optimal wins |
| optimize | skill_gap | 0.228 | maximize | n/a |  |
| budget | budget.unit_types | 6.000 | <= 24 | PASS |  |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS |  |
| budget | budget.items | 0.000 | <= 40 | PASS |  |
| budget | budget.active_systems | 2.000 | <= 6 | PASS |  |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 2000 | 0.013 | [0.009, 0.020] | 15.41 | 15.48 | 7 |
| greedy | 2000 | 0.382 | [0.360, 0.403] | 25.60 | 24.85 | 12 |
| optimal | 300 | 0.610 | [0.554, 0.663] | 28.47 | 26.28 | 18 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 2000 | 6.08 |
| 2 |  | 2000 | 5.82 |
| 3 |  | 2000 | 5.67 |
| 4 |  | 2000 | 5.37 |
| 5 |  | 2000 | 6.37 |
| 6 |  | 2000 | 6.16 |
| 7 |  | 1999 | 5.84 |
| 8 |  | 1998 | 5.10 |
| 9 |  | 1995 | 4.79 |
| 10 | B | 1993 | 2.63 |
| 11 |  | 1871 | 4.05 |
| 12 |  | 1867 | 3.79 |
| 13 |  | 1860 | 3.58 |
| 14 |  | 1846 | 3.39 |
| 15 |  | 1830 | 3.18 |
| 16 |  | 1815 | 2.93 |
| 17 |  | 1804 | 2.78 |
| 18 |  | 1789 | 2.63 |
| 19 |  | 1767 | 2.49 |
| 20 | B | 1743 | 2.09 |
| 21 |  | 1520 | 2.19 |
| 22 |  | 1507 | 2.07 |
| 23 |  | 1497 | 1.96 |
| 24 |  | 1479 | 1.89 |
| 25 |  | 1464 | 1.79 |
| 26 |  | 1442 | 1.69 |
| 27 |  | 1415 | 1.61 |
| 28 |  | 1379 | 1.55 |
| 29 |  | 1319 | 1.49 |
| 30 | B | 1245 | 1.51 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 1699 | -0.037 |
| blade | 1966 | -0.001 |
| bomber | 1330 | 0.176 |
| cleric | 1730 | 0.043 |
| frost | 1437 | -0.033 |
| shield | 1850 | 0.004 |

## 기타

- build_entropy: 2.770 bits (optimal wins), top build: archer+blade 0.361
- decision_spread: n=28315, median=0.0051, meaningless share=0.753, dominant=spin 0.289
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":2}
