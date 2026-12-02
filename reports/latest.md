# Eval — i163b

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **FAIL** / target band: pass 5, fail 6, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 34.130 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.800 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.017 | [0, 0.05] | PASS | n=300, 95% CI [0.007, 0.038] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.263 | [0.2, 0.35] | PASS | n=300, 95% CI [0.217, 0.316] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.467 | [0.6, 0.8] | FAIL | n=45, 95% CI [0.329, 0.609] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.670 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.578, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.248 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.286 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=21, top=blade+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 9.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.006 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5235, spread<0.02 비율 0.686 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.222 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.467 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.684 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.203 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.017 | [0.007, 0.038] | 16.12 | 16.43 | 7 |
| greedy | 300 | 0.263 | [0.217, 0.316] | 23.74 | 24.20 | 9 |
| optimal | 45 | 0.467 | [0.329, 0.609] | 28.51 | 26.67 | 19 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 6.24 |
| 2 |  | 300 | 6.05 |
| 3 |  | 300 | 6.01 |
| 4 |  | 300 | 5.72 |
| 5 |  | 300 | 6.80 |
| 6 |  | 300 | 6.51 |
| 7 |  | 300 | 6.39 |
| 8 |  | 300 | 5.72 |
| 9 |  | 300 | 5.25 |
| 10 | B | 297 | 2.89 |
| 11 |  | 272 | 4.44 |
| 12 |  | 271 | 4.22 |
| 13 |  | 271 | 4.00 |
| 14 |  | 271 | 3.81 |
| 15 |  | 266 | 3.58 |
| 16 |  | 259 | 3.27 |
| 17 |  | 252 | 3.08 |
| 18 |  | 250 | 2.86 |
| 19 |  | 243 | 2.74 |
| 20 | B | 235 | 2.25 |
| 21 |  | 188 | 2.35 |
| 22 |  | 186 | 2.19 |
| 23 |  | 184 | 2.09 |
| 24 |  | 184 | 1.99 |
| 25 |  | 182 | 1.96 |
| 26 |  | 178 | 1.83 |
| 27 |  | 173 | 1.76 |
| 28 |  | 169 | 1.64 |
| 29 |  | 160 | 1.60 |
| 30 | B | 153 | 1.64 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 249 | -0.022 |
| blade | 295 | 0.001 |
| bomber | 133 | 0.248 |
| cleric | 241 | 0.044 |
| frost | 193 | -0.046 |
| shield | 279 | 0.002 |

## 기타

- build_entropy: 2.684 bits (optimal wins), top build: blade+cleric 0.286
- decision_spread: n=5235, median=0.0065, meaningless share=0.686, dominant=spin 0.222
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
