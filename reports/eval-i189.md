# Eval — i189

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 38.940 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.580 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.033 | [0, 0.05] | PASS | n=300, 95% CI [0.018, 0.060] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.313 | [0.2, 0.35] | PASS | n=300, 95% CI [0.263, 0.368] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.667 | [0.6, 0.8] | PASS | n=45, 95% CI [0.521, 0.786] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.520 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.992, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.126 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.333 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=30, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5157, spread<0.02 비율 0.825 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.245 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.667 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.708 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.353 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.033 | [0.018, 0.060] | 16.26 | 15.07 | 4 |
| greedy | 300 | 0.313 | [0.263, 0.368] | 24.13 | 24.97 | 4 |
| optimal | 45 | 0.667 | [0.521, 0.786] | 29.29 | 26.52 | 3 |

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
| 11 |  | 263 | 3.75 |
| 12 |  | 263 | 3.56 |
| 13 |  | 260 | 3.37 |
| 14 |  | 258 | 3.16 |
| 15 |  | 258 | 2.99 |
| 16 |  | 254 | 2.72 |
| 17 |  | 250 | 2.63 |
| 18 |  | 250 | 2.47 |
| 19 |  | 245 | 2.31 |
| 20 | B | 243 | 1.91 |
| 21 |  | 202 | 2.05 |
| 22 |  | 199 | 1.89 |
| 23 |  | 196 | 1.79 |
| 24 |  | 195 | 1.72 |
| 25 |  | 195 | 1.64 |
| 26 |  | 192 | 1.58 |
| 27 |  | 188 | 1.49 |
| 28 |  | 185 | 1.42 |
| 29 |  | 179 | 1.38 |
| 30 | B | 173 | 1.41 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 254 | -0.038 |
| blade | 285 | -0.005 |
| bomber | 205 | 0.126 |
| cleric | 252 | 0.044 |
| frost | 256 | 0.007 |
| shield | 276 | -0.005 |

## 기타

- build_entropy: 2.708 bits (optimal wins), top build: archer+blade 0.333
- decision_spread: n=5157, median=0.0046, meaningless share=0.825, dominant=spin 0.245
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
