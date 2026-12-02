# Eval — i1111

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 6, fail 5, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 35.890 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  72 passed (72) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.630 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.037 | [0, 0.05] | PASS | n=300, 95% CI [0.021, 0.064] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.190 | [0.2, 0.35] | FAIL | n=300, 95% CI [0.150, 0.238] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.422 | [0.6, 0.8] | FAIL | n=45, 95% CI [0.290, 0.567] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.200 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.100 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.421, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.181 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.138 | <= 0.15 (승리 런 20+ 필요) | PASS | all-bot wins, wins=87, top=cleric+frost / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.007 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4867, spread<0.02 비율 0.701 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.268 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.422 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.582 | maximize | n/a | all-bot wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.232 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.037 | [0.021, 0.064] | 15.61 | 15.05 | 4 |
| greedy | 300 | 0.190 | [0.150, 0.238] | 21.46 | 23.20 | 3 |
| optimal | 45 | 0.422 | [0.290, 0.567] | 27.13 | 26.20 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.06 |
| 2 |  | 300 | 4.69 |
| 3 |  | 300 | 4.24 |
| 4 |  | 300 | 4.03 |
| 5 |  | 300 | 4.64 |
| 6 |  | 300 | 4.57 |
| 7 |  | 300 | 4.26 |
| 8 |  | 300 | 3.80 |
| 9 |  | 300 | 3.51 |
| 10 | B | 298 | 1.93 |
| 11 |  | 237 | 3.10 |
| 12 |  | 233 | 2.93 |
| 13 |  | 230 | 2.75 |
| 14 |  | 229 | 2.51 |
| 15 |  | 226 | 2.42 |
| 16 |  | 224 | 2.23 |
| 17 |  | 221 | 2.09 |
| 18 |  | 217 | 1.98 |
| 19 |  | 215 | 1.88 |
| 20 | B | 213 | 1.55 |
| 21 |  | 159 | 1.68 |
| 22 |  | 159 | 1.57 |
| 23 |  | 154 | 1.49 |
| 24 |  | 153 | 1.45 |
| 25 |  | 152 | 1.34 |
| 26 |  | 147 | 1.28 |
| 27 |  | 141 | 1.22 |
| 28 |  | 132 | 1.16 |
| 29 |  | 125 | 1.14 |
| 30 | B | 115 | 1.16 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 247 | -0.032 |
| blade | 205 | -0.049 |
| bomber | 151 | 0.181 |
| cleric | 239 | 0.036 |
| frost | 287 | -0.009 |
| shield | 288 | 0.001 |

## 기타

- build_entropy: 3.582 bits (all-bot wins), top build: cleric+frost 0.138
- decision_spread: n=4867, median=0.0068, meaningless share=0.701, dominant=spin 0.268
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
