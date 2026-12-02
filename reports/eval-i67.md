# Eval — i67

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 6, fail 5, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 34.800 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  67 passed (67) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 7.550 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.053 | [0, 0.05] | FAIL | n=300, 95% CI [0.033, 0.085] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.347 | [0.2, 0.35] | PASS | n=300, 95% CI [0.295, 0.402] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.667 | [0.6, 0.8] | PASS | n=45, 95% CI [0.521, 0.786] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 25.180 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.245, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.122 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.367 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=30, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.004 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4837, spread<0.02 비율 0.826 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.274 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.667 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.696 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.320 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.053 | [0.033, 0.085] | 17.88 | 17.32 | 4 |
| greedy | 300 | 0.347 | [0.295, 0.402] | 25.66 | 24.67 | 3 |
| optimal | 45 | 0.667 | [0.521, 0.786] | 28.29 | 25.18 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 6.08 |
| 2 |  | 300 | 5.72 |
| 3 |  | 300 | 5.62 |
| 4 |  | 300 | 5.29 |
| 5 |  | 300 | 6.33 |
| 6 |  | 300 | 6.11 |
| 7 |  | 300 | 6.06 |
| 8 |  | 300 | 5.20 |
| 9 |  | 300 | 4.83 |
| 10 | B | 300 | 2.72 |
| 11 |  | 281 | 4.16 |
| 12 |  | 281 | 3.98 |
| 13 |  | 279 | 3.77 |
| 14 |  | 276 | 3.47 |
| 15 |  | 275 | 3.25 |
| 16 |  | 273 | 2.95 |
| 17 |  | 269 | 2.81 |
| 18 |  | 267 | 2.65 |
| 19 |  | 264 | 2.43 |
| 20 | B | 261 | 2.05 |
| 21 |  | 230 | 2.14 |
| 22 |  | 227 | 2.00 |
| 23 |  | 226 | 1.88 |
| 24 |  | 223 | 1.84 |
| 25 |  | 222 | 1.73 |
| 26 |  | 218 | 1.66 |
| 27 |  | 214 | 1.58 |
| 28 |  | 211 | 1.51 |
| 29 |  | 204 | 1.46 |
| 30 | B | 194 | 1.49 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 254 | -0.032 |
| blade | 293 | -0.002 |
| bomber | 205 | 0.122 |
| cleric | 253 | 0.041 |
| frost | 232 | -0.002 |
| shield | 277 | -0.007 |

## 기타

- build_entropy: 2.696 bits (optimal wins), top build: archer+blade 0.367
- decision_spread: n=4837, median=0.0042, meaningless share=0.826, dominant=spin 0.274
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
