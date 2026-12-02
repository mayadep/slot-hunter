# Eval — i203

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 38.570 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.890 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.023 | [0, 0.05] | PASS | n=300, 95% CI [0.011, 0.047] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.237 | [0.2, 0.35] | PASS | n=300, 95% CI [0.192, 0.288] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.733 | [0.6, 0.8] | PASS | n=45, 95% CI [0.590, 0.840] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.300 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.587, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.108 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.212 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=33, top=blade+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4792, spread<0.02 비율 0.789 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.254 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.733 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.059 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.497 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.023 | [0.011, 0.047] | 16.08 | 15.80 | 4 |
| greedy | 300 | 0.237 | [0.192, 0.288] | 23.09 | 24.36 | 3 |
| optimal | 45 | 0.733 | [0.590, 0.840] | 28.24 | 26.30 | 3 |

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
| 11 |  | 257 | 3.19 |
| 12 |  | 255 | 3.11 |
| 13 |  | 251 | 2.97 |
| 14 |  | 250 | 2.72 |
| 15 |  | 247 | 2.59 |
| 16 |  | 246 | 2.44 |
| 17 |  | 246 | 2.32 |
| 18 |  | 243 | 2.15 |
| 19 |  | 239 | 2.04 |
| 20 | B | 236 | 1.70 |
| 21 |  | 185 | 1.81 |
| 22 |  | 182 | 1.73 |
| 23 |  | 180 | 1.63 |
| 24 |  | 178 | 1.56 |
| 25 |  | 176 | 1.50 |
| 26 |  | 172 | 1.41 |
| 27 |  | 165 | 1.37 |
| 28 |  | 158 | 1.26 |
| 29 |  | 152 | 1.26 |
| 30 | B | 141 | 1.29 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.048 |
| blade | 248 | -0.007 |
| bomber | 203 | 0.108 |
| cleric | 253 | 0.036 |
| frost | 287 | 0.000 |
| shield | 278 | 0.004 |

## 기타

- build_entropy: 3.059 bits (optimal wins), top build: blade+cleric 0.212
- decision_spread: n=4792, median=0.0053, meaningless share=0.789, dominant=spin 0.254
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
