# Eval — i201

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 38.780 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.530 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.050 | [0, 0.05] | PASS | n=300, 95% CI [0.031, 0.081] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.253 | [0.2, 0.35] | PASS | n=300, 95% CI [0.207, 0.305] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.600 | [0.6, 0.8] | PASS | n=45, 95% CI [0.455, 0.730] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.770 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.033 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.597, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.125 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.185 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=27, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.006 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5137, spread<0.02 비율 0.758 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.227 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.600 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.380 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.347 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.050 | [0.031, 0.081] | 15.62 | 14.28 | 4 |
| greedy | 300 | 0.253 | [0.207, 0.305] | 23.22 | 24.23 | 4 |
| optimal | 45 | 0.600 | [0.455, 0.730] | 28.62 | 26.77 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.01 |
| 2 |  | 300 | 4.52 |
| 3 |  | 300 | 4.20 |
| 4 |  | 300 | 4.13 |
| 5 |  | 300 | 4.71 |
| 6 |  | 300 | 4.58 |
| 7 |  | 300 | 4.30 |
| 8 |  | 300 | 3.88 |
| 9 |  | 300 | 3.68 |
| 10 | B | 300 | 2.08 |
| 11 |  | 254 | 3.22 |
| 12 |  | 252 | 3.14 |
| 13 |  | 250 | 2.96 |
| 14 |  | 248 | 2.82 |
| 15 |  | 246 | 2.60 |
| 16 |  | 242 | 2.47 |
| 17 |  | 239 | 2.38 |
| 18 |  | 235 | 2.20 |
| 19 |  | 233 | 2.09 |
| 20 | B | 231 | 1.69 |
| 21 |  | 190 | 1.83 |
| 22 |  | 190 | 1.72 |
| 23 |  | 187 | 1.63 |
| 24 |  | 185 | 1.54 |
| 25 |  | 182 | 1.48 |
| 26 |  | 178 | 1.39 |
| 27 |  | 170 | 1.37 |
| 28 |  | 166 | 1.27 |
| 29 |  | 159 | 1.24 |
| 30 | B | 152 | 1.28 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.038 |
| blade | 251 | 0.010 |
| bomber | 201 | 0.125 |
| cleric | 253 | 0.031 |
| frost | 285 | -0.001 |
| shield | 278 | 0.009 |

## 기타

- build_entropy: 3.380 bits (optimal wins), top build: archer+blade 0.185
- decision_spread: n=5137, median=0.0056, meaningless share=0.758, dominant=spin 0.227
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
