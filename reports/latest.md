# Eval — i194

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 35.780 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.950 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.040 | [0, 0.05] | PASS | n=300, 95% CI [0.023, 0.069] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.263 | [0.2, 0.35] | PASS | n=300, 95% CI [0.217, 0.316] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.600 | [0.6, 0.8] | PASS | n=45, 95% CI [0.455, 0.730] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 25.910 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.033 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.674, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.113 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.185 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=27, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4956, spread<0.02 비율 0.798 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.263 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.600 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.218 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.337 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.040 | [0.023, 0.069] | 16.06 | 15.80 | 4 |
| greedy | 300 | 0.263 | [0.217, 0.316] | 23.58 | 24.50 | 4 |
| optimal | 45 | 0.600 | [0.455, 0.730] | 28.40 | 25.91 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.12 |
| 2 |  | 300 | 4.66 |
| 3 |  | 300 | 4.41 |
| 4 |  | 300 | 4.16 |
| 5 |  | 300 | 4.96 |
| 6 |  | 300 | 4.87 |
| 7 |  | 300 | 4.60 |
| 8 |  | 300 | 4.09 |
| 9 |  | 298 | 3.91 |
| 10 | B | 298 | 2.16 |
| 11 |  | 260 | 3.38 |
| 12 |  | 259 | 3.16 |
| 13 |  | 259 | 2.99 |
| 14 |  | 259 | 2.86 |
| 15 |  | 258 | 2.67 |
| 16 |  | 252 | 2.46 |
| 17 |  | 250 | 2.34 |
| 18 |  | 249 | 2.20 |
| 19 |  | 245 | 2.06 |
| 20 | B | 240 | 1.69 |
| 21 |  | 192 | 1.83 |
| 22 |  | 191 | 1.70 |
| 23 |  | 187 | 1.60 |
| 24 |  | 185 | 1.55 |
| 25 |  | 182 | 1.47 |
| 26 |  | 179 | 1.38 |
| 27 |  | 175 | 1.33 |
| 28 |  | 169 | 1.27 |
| 29 |  | 159 | 1.23 |
| 30 | B | 150 | 1.27 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 234 | -0.050 |
| blade | 272 | 0.005 |
| bomber | 202 | 0.113 |
| cleric | 253 | 0.041 |
| frost | 285 | -0.007 |
| shield | 278 | -0.015 |

## 기타

- build_entropy: 3.218 bits (optimal wins), top build: archer+blade 0.185
- decision_spread: n=4956, median=0.0050, meaningless share=0.798, dominant=spin 0.263
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
