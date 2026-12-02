# Eval — t1

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **FAIL** / target band: pass 3, fail 4, n/a 4

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 38.590 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.960 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.020 | [0, 0.05] | PASS | n=300, 95% CI [0.009, 0.043] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.283 | [0.2, 0.35] | PASS | n=300, 95% CI [0.235, 0.337] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | n/a | [0.6, 0.8] | n/a | 비공식(축소/옵션) 측정 |
| target | run_minutes_median | n/a | [20, 35] (optimal 봇 전체 런 중앙값) | n/a | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.513, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.227 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.253 | <= 0.15 (승리 런 20+ 필요) | FAIL | all-bot wins, wins=91, top=blade+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 9.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | FAIL | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | n/a | 중앙값 >= 0.02 (optimal 결정 시점) | n/a | 선택지 2개 이상인 결정 시점 없음 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | n/a | <= 0.7 | n/a | 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | n/a | [0.1, 0.3] (압박 단계에서만 목표) | n/a | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.115 | maximize | n/a | all-bot wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | n/a | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.020 | [0.009, 0.043] | 16.16 | 16.54 | 6 |
| greedy | 300 | 0.283 | [0.235, 0.337] | 23.50 | 24.27 | 9 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 6.24 |
| 2 |  | 300 | 5.87 |
| 3 |  | 300 | 5.92 |
| 4 |  | 300 | 5.68 |
| 5 |  | 300 | 6.80 |
| 6 |  | 300 | 6.76 |
| 7 |  | 300 | 6.44 |
| 8 |  | 298 | 5.91 |
| 9 |  | 298 | 5.29 |
| 10 | B | 296 | 2.87 |
| 11 |  | 265 | 4.52 |
| 12 |  | 265 | 4.32 |
| 13 |  | 265 | 4.04 |
| 14 |  | 261 | 3.84 |
| 15 |  | 257 | 3.51 |
| 16 |  | 253 | 3.26 |
| 17 |  | 250 | 3.04 |
| 18 |  | 242 | 2.90 |
| 19 |  | 235 | 2.80 |
| 20 | B | 229 | 2.25 |
| 21 |  | 184 | 2.35 |
| 22 |  | 181 | 2.22 |
| 23 |  | 181 | 2.10 |
| 24 |  | 179 | 2.04 |
| 25 |  | 179 | 1.91 |
| 26 |  | 177 | 1.80 |
| 27 |  | 175 | 1.72 |
| 28 |  | 174 | 1.66 |
| 29 |  | 167 | 1.60 |
| 30 | B | 155 | 1.62 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 236 | -0.042 |
| blade | 290 | -0.007 |
| bomber | 139 | 0.227 |
| cleric | 239 | 0.060 |
| frost | 185 | -0.024 |
| shield | 272 | 0.011 |

## 기타

- build_entropy: 3.115 bits (all-bot wins), top build: blade+cleric 0.253
- decision_spread: n=0, median=n/a, meaningless share=n/a, dominant=- n/a
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
