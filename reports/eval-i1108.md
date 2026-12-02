# Eval — i1108

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 3, fail 4, n/a 4

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 37.220 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  70 passed (70) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.490 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.007 | [0, 0.05] | PASS | n=300, 95% CI [0.002, 0.024] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.160 | [0.2, 0.35] | FAIL | n=300, 95% CI [0.123, 0.206] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | n/a | [0.6, 0.8] | n/a | 비공식(축소/옵션) 측정 |
| target | run_minutes_median | n/a | [20, 35] (optimal 봇 전체 런 중앙값) | n/a | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.067 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.396, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.078 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.160 | <= 0.15 (승리 런 20+ 필요) | FAIL | all-bot wins, wins=50, top=blade+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | n/a | 중앙값 >= 0.02 (optimal 결정 시점) | n/a | 선택지 2개 이상인 결정 시점 없음 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | n/a | <= 0.7 | n/a | 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | n/a | [0.1, 0.3] (압박 단계에서만 목표) | n/a | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.362 | maximize | n/a | all-bot wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | n/a | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.007 | [0.002, 0.024] | 15.23 | 14.81 | 4 |
| greedy | 300 | 0.160 | [0.123, 0.206] | 21.76 | 23.55 | 4 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 4.96 |
| 2 |  | 300 | 4.46 |
| 3 |  | 300 | 4.20 |
| 4 |  | 300 | 3.88 |
| 5 |  | 300 | 4.60 |
| 6 |  | 300 | 4.39 |
| 7 |  | 300 | 4.11 |
| 8 |  | 300 | 3.70 |
| 9 |  | 299 | 3.49 |
| 10 | B | 299 | 1.96 |
| 11 |  | 241 | 3.03 |
| 12 |  | 239 | 2.92 |
| 13 |  | 235 | 2.79 |
| 14 |  | 233 | 2.59 |
| 15 |  | 230 | 2.40 |
| 16 |  | 228 | 2.23 |
| 17 |  | 226 | 2.16 |
| 18 |  | 223 | 1.99 |
| 19 |  | 221 | 1.88 |
| 20 | B | 219 | 1.56 |
| 21 |  | 166 | 1.64 |
| 22 |  | 164 | 1.57 |
| 23 |  | 161 | 1.49 |
| 24 |  | 161 | 1.42 |
| 25 |  | 160 | 1.37 |
| 26 |  | 158 | 1.28 |
| 27 |  | 142 | 1.25 |
| 28 |  | 137 | 1.17 |
| 29 |  | 126 | 1.16 |
| 30 | B | 111 | 1.17 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 254 | -0.014 |
| blade | 245 | -0.001 |
| bomber | 202 | 0.078 |
| cleric | 253 | 0.022 |
| frost | 280 | -0.014 |
| shield | 278 | 0.005 |

## 기타

- build_entropy: 3.362 bits (all-bot wins), top build: blade+cleric 0.160
- decision_spread: n=0, median=n/a, meaningless share=n/a, dominant=- n/a
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
