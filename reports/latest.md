# Eval — i202

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 8, fail 3, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 37.580 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.920 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.027 | [0, 0.05] | PASS | n=300, 95% CI [0.014, 0.052] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.210 | [0.2, 0.35] | PASS | n=300, 95% CI [0.168, 0.260] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.600 | [0.6, 0.8] | PASS | n=45, 95% CI [0.455, 0.730] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 25.950 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.587, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.095 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.148 | <= 0.15 (승리 런 20+ 필요) | PASS | optimal wins, wins=27, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.006 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4785, spread<0.02 비율 0.759 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.258 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.600 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.236 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.390 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.027 | [0.014, 0.052] | 15.97 | 15.97 | 4 |
| greedy | 300 | 0.210 | [0.168, 0.260] | 23.17 | 24.36 | 3 |
| optimal | 45 | 0.600 | [0.455, 0.730] | 28.11 | 25.95 | 3 |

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
| 9 |  | 298 | 3.66 |
| 10 | B | 298 | 2.05 |
| 11 |  | 259 | 3.19 |
| 12 |  | 257 | 3.11 |
| 13 |  | 252 | 2.99 |
| 14 |  | 251 | 2.72 |
| 15 |  | 249 | 2.59 |
| 16 |  | 246 | 2.45 |
| 17 |  | 245 | 2.34 |
| 18 |  | 243 | 2.15 |
| 19 |  | 240 | 2.09 |
| 20 | B | 236 | 1.70 |
| 21 |  | 191 | 1.85 |
| 22 |  | 187 | 1.73 |
| 23 |  | 185 | 1.65 |
| 24 |  | 183 | 1.58 |
| 25 |  | 181 | 1.52 |
| 26 |  | 174 | 1.43 |
| 27 |  | 166 | 1.38 |
| 28 |  | 158 | 1.28 |
| 29 |  | 150 | 1.27 |
| 30 | B | 140 | 1.31 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.049 |
| blade | 247 | 0.001 |
| bomber | 203 | 0.095 |
| cleric | 253 | 0.027 |
| frost | 287 | 0.003 |
| shield | 278 | 0.002 |

## 기타

- build_entropy: 3.236 bits (optimal wins), top build: archer+blade 0.148
- decision_spread: n=4785, median=0.0058, meaningless share=0.759, dominant=spin 0.258
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
