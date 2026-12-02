# Eval — b9-base

- 측정: **공식** (scale=1, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 5, fail 6, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS |  |
| hard | crash | 0.000 | <= 0 | PASS |  |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS |  |
| hard | run_minutes_max | 38.710 | <= 45 | PASS |  |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS |  |
| hard | regression_tests | Tests  50 passed (50) | all_pass | PASS |  |
| hard | perf_random_bot_ms_per_run | 5.790 | <= 50 (single thread) | PASS |  |
| target | winrate.random | 0.019 | [0, 0.05] | PASS | n=2000, 95% CI [0.014, 0.026] |
| target | winrate.greedy | 0.420 | [0.2, 0.35] | FAIL | n=2000, 95% CI [0.399, 0.442] |
| target | winrate.optimal | 0.623 | [0.6, 0.8] | PASS | n=300, 95% CI [0.567, 0.676] |
| target | run_minutes_median | 25.900 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS |  |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.965, 대상 웨이브 30개 (greedy) |
| target | skill_winrate_delta | 0.175 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber |
| target | top_build_share | 0.316 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=187, top=archer+blade |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS |  |
| target | dry_streak_p90 | 12.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL |  |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=28342, spread<0.02 비율 0.801 |
| target | decision_spread.dominant | 0.283 | <= 0.7 | PASS | 최빈 최선택: spin |
| pressure | pressure.winrate.optimal | 0.623 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL |  |
| optimize | build_entropy | 2.899 | maximize | n/a | optimal wins |
| optimize | skill_gap | 0.203 | maximize | n/a |  |
| budget | budget.unit_types | 6.000 | <= 24 | PASS |  |
| budget | budget.enemy_behaviors | 5.000 | <= 16 | PASS |  |
| budget | budget.items | 0.000 | <= 40 | PASS |  |
| budget | budget.active_systems | 2.000 | <= 6 | PASS |  |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 2000 | 0.019 | [0.014, 0.026] | 16.11 | 15.60 | 7 |
| greedy | 2000 | 0.420 | [0.399, 0.442] | 26.24 | 24.72 | 12 |
| optimal | 300 | 0.623 | [0.567, 0.676] | 28.68 | 25.90 | 19 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 2000 | 6.08 |
| 2 |  | 2000 | 5.82 |
| 3 |  | 2000 | 5.67 |
| 4 |  | 2000 | 5.37 |
| 5 |  | 2000 | 6.37 |
| 6 |  | 2000 | 5.75 |
| 7 |  | 1998 | 5.46 |
| 8 |  | 1998 | 4.77 |
| 9 |  | 1995 | 4.47 |
| 10 | B | 1995 | 2.54 |
| 11 |  | 1889 | 3.77 |
| 12 |  | 1886 | 3.54 |
| 13 |  | 1876 | 3.32 |
| 14 |  | 1865 | 3.16 |
| 15 |  | 1853 | 2.97 |
| 16 |  | 1841 | 2.73 |
| 17 |  | 1821 | 2.58 |
| 18 |  | 1805 | 2.46 |
| 19 |  | 1789 | 2.33 |
| 20 | B | 1780 | 1.99 |
| 21 |  | 1561 | 2.03 |
| 22 |  | 1555 | 1.93 |
| 23 |  | 1548 | 1.84 |
| 24 |  | 1539 | 1.76 |
| 25 |  | 1538 | 1.67 |
| 26 |  | 1533 | 1.58 |
| 27 |  | 1528 | 1.51 |
| 28 |  | 1512 | 1.44 |
| 29 |  | 1487 | 1.39 |
| 30 | B | 1445 | 1.46 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 1699 | -0.027 |
| blade | 1967 | -0.002 |
| bomber | 1330 | 0.175 |
| cleric | 1730 | 0.045 |
| frost | 1436 | -0.043 |
| shield | 1850 | 0.004 |

## 기타

- build_entropy: 2.899 bits (optimal wins), top build: archer+blade 0.316
- decision_spread: n=28342, median=0.0049, meaningless share=0.801, dominant=spin 0.283
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":5,"items":0,"activeSystems":2}
