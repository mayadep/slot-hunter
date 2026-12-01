# Eval — s2-try2

- 측정: 비공식 (scale=0.2, seed=20261202, flags=sys.agency)
- 절대조건: **FAIL** / target band: pass 4, fail 7, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 36.270 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.250 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.022 | [0, 0.05] | PASS | n=400, 95% CI [0.012, 0.042] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.147 | [0.2, 0.35] | FAIL | n=400, 95% CI [0.116, 0.186] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.183 | [0.6, 0.8] | FAIL | n=60, 95% CI [0.106, 0.299] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 24.650 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.023, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.190 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.266 | <= 0.15 (승리 런 20+ 필요) | FAIL | all-bot wins, wins=79, top=blade+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 27.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.010 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=3529, spread<0.02 비율 0.617 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.296 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.183 | [0.1, 0.3] (압박 단계에서만 목표) | PASS | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.994 | maximize | n/a | all-bot wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.036 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 5.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 2.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 400 | 0.022 | [0.012, 0.042] | 16.68 | 17.17 | 7 |
| greedy | 400 | 0.147 | [0.116, 0.186] | 19.94 | 20.32 | 27 |
| optimal | 60 | 0.183 | [0.106, 0.299] | 21.55 | 24.65 | 17 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 400 | 6.13 |
| 2 |  | 400 | 5.69 |
| 3 |  | 400 | 5.49 |
| 4 |  | 400 | 5.09 |
| 5 |  | 400 | 6.16 |
| 6 |  | 400 | 5.37 |
| 7 |  | 395 | 5.25 |
| 8 |  | 394 | 4.68 |
| 9 |  | 392 | 4.31 |
| 10 | B | 391 | 2.47 |
| 11 |  | 299 | 3.75 |
| 12 |  | 298 | 3.52 |
| 13 |  | 295 | 3.24 |
| 14 |  | 287 | 3.17 |
| 15 |  | 285 | 3.02 |
| 16 |  | 278 | 2.77 |
| 17 |  | 275 | 2.66 |
| 18 |  | 266 | 2.46 |
| 19 |  | 266 | 2.36 |
| 20 | B | 265 | 2.00 |
| 21 |  | 168 | 2.09 |
| 22 |  | 168 | 1.96 |
| 23 |  | 167 | 1.87 |
| 24 |  | 164 | 1.82 |
| 25 |  | 161 | 1.68 |
| 26 |  | 160 | 1.60 |
| 27 |  | 154 | 1.50 |
| 28 |  | 142 | 1.48 |
| 29 |  | 131 | 1.36 |
| 30 | B | 117 | 1.43 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 330 | -0.032 |
| blade | 393 | 0.003 |
| bomber | 172 | 0.190 |
| cleric | 324 | 0.028 |
| frost | 222 | 0.010 |
| shield | 374 | 0.002 |

## 기타

- build_entropy: 2.994 bits (all-bot wins), top build: blade+cleric 0.266
- decision_spread: n=3529, median=0.0096, meaningless share=0.617, dominant=spin 0.296
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":5,"items":0,"activeSystems":2}
