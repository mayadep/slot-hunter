# Eval — i204

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 4, fail 7, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 37.120 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  70 passed (70) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 7.960 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.093 | [0, 0.05] | FAIL | n=300, 95% CI [0.065, 0.132] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.400 | [0.2, 0.35] | FAIL | n=300, 95% CI [0.346, 0.456] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.844 | [0.6, 0.8] | FAIL | n=45, 95% CI [0.712, 0.923] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 24.780 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.580, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.132 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.237 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=38, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5117, spread<0.02 비율 0.873 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.254 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.844 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.205 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.444 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.093 | [0.065, 0.132] | 20.44 | 20.29 | 4 |
| greedy | 300 | 0.400 | [0.346, 0.456] | 27.38 | 24.23 | 4 |
| optimal | 45 | 0.844 | [0.712, 0.923] | 28.78 | 24.78 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.01 |
| 2 |  | 300 | 4.47 |
| 3 |  | 300 | 4.24 |
| 4 |  | 300 | 3.95 |
| 5 |  | 300 | 4.69 |
| 6 |  | 300 | 4.53 |
| 7 |  | 300 | 4.23 |
| 8 |  | 300 | 3.92 |
| 9 |  | 299 | 3.66 |
| 10 | B | 299 | 2.05 |
| 11 |  | 292 | 3.20 |
| 12 |  | 290 | 3.11 |
| 13 |  | 289 | 2.94 |
| 14 |  | 288 | 2.72 |
| 15 |  | 288 | 2.58 |
| 16 |  | 288 | 2.44 |
| 17 |  | 288 | 2.32 |
| 18 |  | 287 | 2.15 |
| 19 |  | 285 | 2.07 |
| 20 | B | 284 | 1.71 |
| 21 |  | 270 | 1.81 |
| 22 |  | 267 | 1.73 |
| 23 |  | 265 | 1.65 |
| 24 |  | 261 | 1.59 |
| 25 |  | 258 | 1.51 |
| 26 |  | 255 | 1.43 |
| 27 |  | 248 | 1.37 |
| 28 |  | 242 | 1.27 |
| 29 |  | 234 | 1.27 |
| 30 | B | 217 | 1.30 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.024 |
| blade | 249 | -0.014 |
| bomber | 203 | 0.132 |
| cleric | 252 | 0.048 |
| frost | 287 | -0.010 |
| shield | 278 | -0.001 |

## 기타

- build_entropy: 3.205 bits (optimal wins), top build: archer+blade 0.237
- decision_spread: n=5117, median=0.0047, meaningless share=0.873, dominant=spin 0.254
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
