# Eval — i1117

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 36.450 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  73 passed (73) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 7.480 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.023 | [0, 0.05] | PASS | n=300, 95% CI [0.011, 0.047] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.250 | [0.2, 0.35] | PASS | n=300, 95% CI [0.204, 0.302] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.667 | [0.6, 0.8] | PASS | n=45, 95% CI [0.521, 0.786] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.340 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.067 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.312, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.110 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.233 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=30, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4983, spread<0.02 비율 0.789 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.257 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.667 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.880 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.417 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.023 | [0.011, 0.047] | 15.69 | 14.93 | 4 |
| greedy | 300 | 0.250 | [0.204, 0.302] | 22.66 | 24.15 | 3 |
| optimal | 45 | 0.667 | [0.521, 0.786] | 28.16 | 26.34 | 4 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 2.60 |
| 2 |  | 300 | 2.63 |
| 3 |  | 300 | 2.72 |
| 4 |  | 300 | 2.70 |
| 5 |  | 300 | 3.31 |
| 6 |  | 300 | 3.58 |
| 7 |  | 298 | 3.41 |
| 8 |  | 295 | 3.20 |
| 9 |  | 294 | 3.04 |
| 10 | B | 291 | 1.94 |
| 11 |  | 246 | 2.83 |
| 12 |  | 245 | 2.69 |
| 13 |  | 244 | 2.64 |
| 14 |  | 240 | 2.47 |
| 15 |  | 240 | 2.31 |
| 16 |  | 239 | 2.28 |
| 17 |  | 238 | 2.18 |
| 18 |  | 235 | 2.01 |
| 19 |  | 232 | 1.95 |
| 20 | B | 229 | 1.66 |
| 21 |  | 179 | 1.77 |
| 22 |  | 178 | 1.66 |
| 23 |  | 177 | 1.58 |
| 24 |  | 176 | 1.52 |
| 25 |  | 170 | 1.46 |
| 26 |  | 166 | 1.40 |
| 27 |  | 162 | 1.35 |
| 28 |  | 159 | 1.24 |
| 29 |  | 150 | 1.24 |
| 30 | B | 140 | 1.28 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.042 |
| blade | 247 | 0.001 |
| bomber | 203 | 0.110 |
| cleric | 253 | 0.035 |
| frost | 287 | -0.006 |
| shield | 278 | 0.002 |

## 기타

- build_entropy: 2.880 bits (optimal wins), top build: archer+blade 0.233
- decision_spread: n=4983, median=0.0054, meaningless share=0.789, dominant=spin 0.257
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
