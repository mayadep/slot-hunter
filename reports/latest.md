# Eval — i191

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 37.940 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.790 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.033 | [0, 0.05] | PASS | n=300, 95% CI [0.018, 0.060] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.310 | [0.2, 0.35] | PASS | n=300, 95% CI [0.260, 0.364] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.600 | [0.6, 0.8] | PASS | n=45, 95% CI [0.455, 0.730] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.160 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.832, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.123 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.185 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=27, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4880, spread<0.02 비율 0.799 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.248 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.600 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.320 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.290 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.033 | [0.018, 0.060] | 15.81 | 14.87 | 4 |
| greedy | 300 | 0.310 | [0.260, 0.364] | 24.17 | 24.72 | 3 |
| optimal | 45 | 0.600 | [0.455, 0.730] | 28.04 | 26.16 | 4 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.21 |
| 2 |  | 300 | 4.80 |
| 3 |  | 300 | 4.60 |
| 4 |  | 300 | 4.34 |
| 5 |  | 300 | 5.17 |
| 6 |  | 300 | 4.96 |
| 7 |  | 300 | 4.76 |
| 8 |  | 300 | 4.22 |
| 9 |  | 300 | 4.03 |
| 10 | B | 300 | 2.27 |
| 11 |  | 258 | 3.56 |
| 12 |  | 257 | 3.28 |
| 13 |  | 255 | 3.18 |
| 14 |  | 254 | 2.95 |
| 15 |  | 254 | 2.83 |
| 16 |  | 253 | 2.54 |
| 17 |  | 250 | 2.44 |
| 18 |  | 248 | 2.31 |
| 19 |  | 246 | 2.15 |
| 20 | B | 244 | 1.76 |
| 21 |  | 214 | 1.87 |
| 22 |  | 212 | 1.75 |
| 23 |  | 209 | 1.68 |
| 24 |  | 205 | 1.64 |
| 25 |  | 201 | 1.55 |
| 26 |  | 193 | 1.49 |
| 27 |  | 192 | 1.42 |
| 28 |  | 181 | 1.32 |
| 29 |  | 169 | 1.31 |
| 30 | B | 164 | 1.35 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 253 | -0.045 |
| blade | 269 | -0.001 |
| bomber | 201 | 0.123 |
| cleric | 253 | 0.054 |
| frost | 281 | -0.000 |
| shield | 277 | 0.000 |

## 기타

- build_entropy: 3.320 bits (optimal wins), top build: archer+blade 0.185
- decision_spread: n=4880, median=0.0051, meaningless share=0.799, dominant=spin 0.248
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
