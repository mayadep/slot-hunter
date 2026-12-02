# Eval — i205

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 8, fail 3, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 37.040 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.690 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.043 | [0, 0.05] | PASS | n=300, 95% CI [0.025, 0.073] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.203 | [0.2, 0.35] | PASS | n=300, 95% CI [0.162, 0.252] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.667 | [0.6, 0.8] | PASS | n=45, 95% CI [0.521, 0.786] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.270 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.590, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.097 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.133 | <= 0.15 (승리 런 20+ 필요) | PASS | optimal wins, wins=30, top=archer+frost / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.006 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5053, spread<0.02 비율 0.726 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.254 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.667 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.540 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.463 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.043 | [0.025, 0.073] | 16.39 | 15.73 | 4 |
| greedy | 300 | 0.203 | [0.162, 0.252] | 22.75 | 23.52 | 3 |
| optimal | 45 | 0.667 | [0.521, 0.786] | 28.67 | 26.27 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.05 |
| 2 |  | 300 | 4.49 |
| 3 |  | 300 | 4.23 |
| 4 |  | 300 | 3.96 |
| 5 |  | 300 | 4.73 |
| 6 |  | 300 | 4.57 |
| 7 |  | 300 | 4.28 |
| 8 |  | 300 | 3.87 |
| 9 |  | 300 | 3.65 |
| 10 | B | 298 | 2.06 |
| 11 |  | 255 | 3.21 |
| 12 |  | 254 | 3.09 |
| 13 |  | 252 | 2.93 |
| 14 |  | 249 | 2.72 |
| 15 |  | 248 | 2.59 |
| 16 |  | 243 | 2.44 |
| 17 |  | 239 | 2.33 |
| 18 |  | 234 | 2.14 |
| 19 |  | 232 | 2.05 |
| 20 | B | 231 | 1.72 |
| 21 |  | 187 | 1.84 |
| 22 |  | 185 | 1.73 |
| 23 |  | 181 | 1.63 |
| 24 |  | 175 | 1.56 |
| 25 |  | 173 | 1.50 |
| 26 |  | 164 | 1.39 |
| 27 |  | 156 | 1.37 |
| 28 |  | 144 | 1.26 |
| 29 |  | 137 | 1.25 |
| 30 | B | 126 | 1.29 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.046 |
| blade | 248 | -0.002 |
| bomber | 203 | 0.097 |
| cleric | 253 | 0.030 |
| frost | 287 | -0.012 |
| shield | 278 | -0.002 |

## 기타

- build_entropy: 3.540 bits (optimal wins), top build: archer+frost 0.133
- decision_spread: n=5053, median=0.0059, meaningless share=0.726, dominant=spin 0.254
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
