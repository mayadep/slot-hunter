# Eval — i199

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 38.360 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  70 passed (70) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 7.180 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.043 | [0, 0.05] | PASS | n=300, 95% CI [0.025, 0.073] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.253 | [0.2, 0.35] | PASS | n=300, 95% CI [0.207, 0.305] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.711 | [0.6, 0.8] | PASS | n=45, 95% CI [0.566, 0.823] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.640 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.033 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.612, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.116 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.188 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=32, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5156, spread<0.02 비율 0.778 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.253 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.711 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.204 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.458 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.043 | [0.025, 0.073] | 16.45 | 15.68 | 4 |
| greedy | 300 | 0.253 | [0.207, 0.305] | 23.64 | 24.49 | 4 |
| optimal | 45 | 0.711 | [0.566, 0.823] | 29.24 | 26.64 | 3 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.01 |
| 2 |  | 300 | 4.47 |
| 3 |  | 300 | 4.24 |
| 4 |  | 300 | 4.06 |
| 5 |  | 300 | 4.73 |
| 6 |  | 300 | 4.59 |
| 7 |  | 300 | 4.23 |
| 8 |  | 300 | 3.90 |
| 9 |  | 298 | 3.66 |
| 10 | B | 298 | 2.05 |
| 11 |  | 261 | 3.23 |
| 12 |  | 259 | 3.11 |
| 13 |  | 256 | 2.97 |
| 14 |  | 253 | 2.72 |
| 15 |  | 251 | 2.61 |
| 16 |  | 250 | 2.42 |
| 17 |  | 249 | 2.28 |
| 18 |  | 248 | 2.15 |
| 19 |  | 245 | 2.07 |
| 20 | B | 243 | 1.69 |
| 21 |  | 196 | 1.82 |
| 22 |  | 194 | 1.73 |
| 23 |  | 192 | 1.63 |
| 24 |  | 191 | 1.55 |
| 25 |  | 190 | 1.50 |
| 26 |  | 185 | 1.41 |
| 27 |  | 178 | 1.37 |
| 28 |  | 168 | 1.28 |
| 29 |  | 162 | 1.24 |
| 30 | B | 150 | 1.30 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.042 |
| blade | 252 | -0.011 |
| bomber | 203 | 0.116 |
| cleric | 253 | 0.039 |
| frost | 287 | -0.002 |
| shield | 278 | 0.002 |

## 기타

- build_entropy: 3.204 bits (optimal wins), top build: archer+blade 0.188
- decision_spread: n=5156, median=0.0055, meaningless share=0.778, dominant=spin 0.253
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
