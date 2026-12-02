# Eval — i1107

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 39.770 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  70 passed (70) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.950 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.030 | [0, 0.05] | PASS | n=300, 95% CI [0.016, 0.056] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.220 | [0.2, 0.35] | PASS | n=300, 95% CI [0.177, 0.270] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.644 | [0.6, 0.8] | PASS | n=45, 95% CI [0.498, 0.768] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.800 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.067 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.439, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.105 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.172 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=29, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5151, spread<0.02 비율 0.785 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.249 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.644 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.342 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.424 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.030 | [0.016, 0.056] | 16.29 | 16.17 | 4 |
| greedy | 300 | 0.220 | [0.177, 0.270] | 22.84 | 24.20 | 3 |
| optimal | 45 | 0.644 | [0.498, 0.768] | 28.84 | 26.80 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.01 |
| 2 |  | 300 | 4.47 |
| 3 |  | 300 | 4.24 |
| 4 |  | 300 | 3.95 |
| 5 |  | 300 | 4.49 |
| 6 |  | 300 | 4.53 |
| 7 |  | 300 | 4.23 |
| 8 |  | 300 | 3.70 |
| 9 |  | 300 | 3.48 |
| 10 | B | 298 | 2.00 |
| 11 |  | 252 | 3.09 |
| 12 |  | 251 | 2.98 |
| 13 |  | 248 | 2.88 |
| 14 |  | 247 | 2.67 |
| 15 |  | 242 | 2.44 |
| 16 |  | 241 | 2.36 |
| 17 |  | 239 | 2.28 |
| 18 |  | 237 | 2.04 |
| 19 |  | 233 | 1.95 |
| 20 | B | 231 | 1.67 |
| 21 |  | 185 | 1.73 |
| 22 |  | 182 | 1.65 |
| 23 |  | 178 | 1.54 |
| 24 |  | 178 | 1.51 |
| 25 |  | 172 | 1.44 |
| 26 |  | 170 | 1.37 |
| 27 |  | 165 | 1.32 |
| 28 |  | 157 | 1.21 |
| 29 |  | 147 | 1.20 |
| 30 | B | 133 | 1.25 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.036 |
| blade | 247 | -0.009 |
| bomber | 203 | 0.105 |
| cleric | 253 | 0.033 |
| frost | 287 | -0.004 |
| shield | 278 | 0.010 |

## 기타

- build_entropy: 3.342 bits (optimal wins), top build: archer+blade 0.172
- decision_spread: n=5151, median=0.0053, meaningless share=0.785, dominant=spin 0.249
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
