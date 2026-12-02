# Eval — i187

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 6, fail 5, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 34.260 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 7.120 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.047 | [0, 0.05] | PASS | n=300, 95% CI [0.028, 0.077] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.367 | [0.2, 0.35] | FAIL | n=300, 95% CI [0.314, 0.423] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.644 | [0.6, 0.8] | PASS | n=45, 95% CI [0.498, 0.768] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 25.720 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.992, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.155 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.379 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=29, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.004 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5258, spread<0.02 비율 0.819 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.250 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.644 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.580 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.278 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.047 | [0.028, 0.077] | 17.41 | 16.64 | 4 |
| greedy | 300 | 0.367 | [0.314, 0.423] | 24.68 | 24.36 | 4 |
| optimal | 45 | 0.644 | [0.498, 0.768] | 28.96 | 25.72 | 4 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.65 |
| 2 |  | 300 | 5.21 |
| 3 |  | 300 | 5.05 |
| 4 |  | 300 | 4.62 |
| 5 |  | 300 | 5.53 |
| 6 |  | 300 | 5.45 |
| 7 |  | 300 | 5.19 |
| 8 |  | 299 | 4.54 |
| 9 |  | 299 | 4.33 |
| 10 | B | 298 | 2.42 |
| 11 |  | 265 | 3.77 |
| 12 |  | 265 | 3.57 |
| 13 |  | 262 | 3.38 |
| 14 |  | 261 | 3.16 |
| 15 |  | 261 | 2.99 |
| 16 |  | 255 | 2.73 |
| 17 |  | 253 | 2.63 |
| 18 |  | 252 | 2.48 |
| 19 |  | 249 | 2.31 |
| 20 | B | 247 | 1.91 |
| 21 |  | 213 | 2.07 |
| 22 |  | 212 | 1.90 |
| 23 |  | 209 | 1.81 |
| 24 |  | 208 | 1.74 |
| 25 |  | 208 | 1.66 |
| 26 |  | 206 | 1.58 |
| 27 |  | 201 | 1.51 |
| 28 |  | 194 | 1.44 |
| 29 |  | 192 | 1.39 |
| 30 | B | 186 | 1.43 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 254 | -0.036 |
| blade | 285 | 0.002 |
| bomber | 205 | 0.155 |
| cleric | 252 | 0.042 |
| frost | 256 | -0.007 |
| shield | 276 | -0.015 |

## 기타

- build_entropy: 2.580 bits (optimal wins), top build: archer+blade 0.379
- decision_spread: n=5258, median=0.0044, meaningless share=0.819, dominant=spin 0.250
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
