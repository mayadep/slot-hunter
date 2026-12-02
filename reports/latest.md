# Eval — i190

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 7, fail 4, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 36.900 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.620 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.027 | [0, 0.05] | PASS | n=300, 95% CI [0.014, 0.052] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.260 | [0.2, 0.35] | PASS | n=300, 95% CI [0.214, 0.312] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.689 | [0.6, 0.8] | PASS | n=45, 95% CI [0.543, 0.805] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.220 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.988, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.116 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.387 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=31, top=archer+blade / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5040, spread<0.02 비율 0.814 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.246 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.689 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.366 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.429 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.027 | [0.014, 0.052] | 15.80 | 14.76 | 4 |
| greedy | 300 | 0.260 | [0.214, 0.312] | 23.38 | 24.55 | 4 |
| optimal | 45 | 0.689 | [0.543, 0.805] | 28.82 | 26.22 | 3 |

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
| 11 |  | 259 | 3.74 |
| 12 |  | 259 | 3.56 |
| 13 |  | 256 | 3.35 |
| 14 |  | 254 | 3.15 |
| 15 |  | 254 | 2.99 |
| 16 |  | 248 | 2.71 |
| 17 |  | 246 | 2.62 |
| 18 |  | 245 | 2.47 |
| 19 |  | 242 | 2.30 |
| 20 | B | 239 | 1.91 |
| 21 |  | 190 | 2.04 |
| 22 |  | 187 | 1.88 |
| 23 |  | 184 | 1.76 |
| 24 |  | 182 | 1.72 |
| 25 |  | 180 | 1.64 |
| 26 |  | 176 | 1.57 |
| 27 |  | 172 | 1.49 |
| 28 |  | 164 | 1.42 |
| 29 |  | 157 | 1.38 |
| 30 | B | 145 | 1.41 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 254 | -0.036 |
| blade | 285 | -0.004 |
| bomber | 205 | 0.116 |
| cleric | 252 | 0.034 |
| frost | 256 | 0.010 |
| shield | 276 | -0.003 |

## 기타

- build_entropy: 2.366 bits (optimal wins), top build: archer+blade 0.387
- decision_spread: n=5040, median=0.0047, meaningless share=0.814, dominant=spin 0.246
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
