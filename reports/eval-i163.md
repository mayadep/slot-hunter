# Eval — i163

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **FAIL** / target band: pass 5, fail 6, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 36.100 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.780 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.013 | [0, 0.05] | PASS | n=300, 95% CI [0.005, 0.034] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.383 | [0.2, 0.35] | FAIL | n=300, 95% CI [0.330, 0.439] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.689 | [0.6, 0.8] | PASS | n=45, 95% CI [0.543, 0.805] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.130 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.292, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.174 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.355 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=31, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 10.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.004 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5108, spread<0.02 비율 0.824 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.254 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.689 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.606 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.306 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.013 | [0.005, 0.034] | 16.79 | 16.49 | 7 |
| greedy | 300 | 0.383 | [0.330, 0.439] | 25.96 | 24.75 | 10 |
| optimal | 45 | 0.689 | [0.543, 0.805] | 28.60 | 26.13 | 13 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 6.08 |
| 2 |  | 300 | 5.72 |
| 3 |  | 300 | 5.62 |
| 4 |  | 300 | 5.29 |
| 5 |  | 300 | 6.31 |
| 6 |  | 300 | 6.10 |
| 7 |  | 300 | 6.00 |
| 8 |  | 300 | 5.19 |
| 9 |  | 300 | 4.80 |
| 10 | B | 300 | 2.70 |
| 11 |  | 283 | 4.16 |
| 12 |  | 282 | 3.93 |
| 13 |  | 280 | 3.71 |
| 14 |  | 277 | 3.50 |
| 15 |  | 277 | 3.29 |
| 16 |  | 275 | 3.01 |
| 17 |  | 270 | 2.90 |
| 18 |  | 269 | 2.74 |
| 19 |  | 267 | 2.52 |
| 20 | B | 263 | 2.13 |
| 21 |  | 234 | 2.26 |
| 22 |  | 231 | 2.09 |
| 23 |  | 230 | 1.95 |
| 24 |  | 230 | 1.93 |
| 25 |  | 228 | 1.84 |
| 26 |  | 225 | 1.73 |
| 27 |  | 222 | 1.66 |
| 28 |  | 217 | 1.56 |
| 29 |  | 213 | 1.52 |
| 30 | B | 199 | 1.54 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 254 | -0.029 |
| blade | 297 | 0.001 |
| bomber | 199 | 0.174 |
| cleric | 250 | 0.041 |
| frost | 216 | -0.031 |
| shield | 277 | -0.008 |

## 기타

- build_entropy: 2.606 bits (optimal wins), top build: archer+blade 0.355
- decision_spread: n=5108, median=0.0042, meaningless share=0.824, dominant=spin 0.254
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
