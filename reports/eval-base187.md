# Eval — base187

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 5, fail 6, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 33.430 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  67 passed (67) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.640 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.030 | [0, 0.05] | PASS | n=300, 95% CI [0.016, 0.056] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.353 | [0.2, 0.35] | FAIL | n=300, 95% CI [0.301, 0.409] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.600 | [0.6, 0.8] | PASS | n=45, 95% CI [0.455, 0.730] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.270 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.065, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.164 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.407 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=27, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 9.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.004 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5179, spread<0.02 비율 0.807 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.258 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.600 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.383 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.247 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.030 | [0.016, 0.056] | 16.21 | 15.58 | 6 |
| greedy | 300 | 0.353 | [0.301, 0.409] | 24.51 | 24.26 | 9 |
| optimal | 45 | 0.600 | [0.455, 0.730] | 28.80 | 26.27 | 11 |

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
| 10 | B | 298 | 2.43 |
| 11 |  | 265 | 3.80 |
| 12 |  | 265 | 3.63 |
| 13 |  | 262 | 3.45 |
| 14 |  | 260 | 3.23 |
| 15 |  | 259 | 3.07 |
| 16 |  | 253 | 2.82 |
| 17 |  | 251 | 2.75 |
| 18 |  | 249 | 2.59 |
| 19 |  | 247 | 2.43 |
| 20 | B | 244 | 2.03 |
| 21 |  | 209 | 2.11 |
| 22 |  | 209 | 1.95 |
| 23 |  | 207 | 1.89 |
| 24 |  | 206 | 1.83 |
| 25 |  | 206 | 1.73 |
| 26 |  | 203 | 1.65 |
| 27 |  | 195 | 1.57 |
| 28 |  | 193 | 1.52 |
| 29 |  | 188 | 1.45 |
| 30 | B | 181 | 1.50 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 253 | -0.029 |
| blade | 294 | 0.007 |
| bomber | 199 | 0.164 |
| cleric | 251 | 0.045 |
| frost | 238 | -0.017 |
| shield | 276 | -0.009 |

## 기타

- build_entropy: 2.383 bits (optimal wins), top build: archer+blade 0.407
- decision_spread: n=5179, median=0.0045, meaningless share=0.807, dominant=spin 0.258
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
