# Eval — i198

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **PASS** / target band: pass 6, fail 5, n/a 0

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 35.230 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | Tests  69 passed (69) | all_pass | PASS | 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.800 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.030 | [0, 0.05] | PASS | n=300, 95% CI [0.016, 0.056] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.220 | [0.2, 0.35] | PASS | n=300, 95% CI [0.177, 0.270] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.556 | [0.6, 0.8] | FAIL | n=45, 95% CI [0.412, 0.691] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 25.720 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.067 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 2.464, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.100 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: bomber / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.200 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=25, top=archer+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 3.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.006 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=4973, spread<0.02 비율 0.781 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.253 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.556 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 3.159 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.336 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 300 | 0.030 | [0.016, 0.056] | 16.39 | 15.98 | 4 |
| greedy | 300 | 0.220 | [0.177, 0.270] | 23.33 | 23.96 | 3 |
| optimal | 45 | 0.556 | [0.412, 0.691] | 28.16 | 25.72 | 4 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 300 | 5.01 |
| 2 |  | 300 | 4.45 |
| 3 |  | 300 | 4.20 |
| 4 |  | 300 | 3.91 |
| 5 |  | 300 | 4.62 |
| 6 |  | 300 | 4.44 |
| 7 |  | 300 | 4.14 |
| 8 |  | 300 | 3.83 |
| 9 |  | 298 | 3.55 |
| 10 | B | 298 | 2.00 |
| 11 |  | 258 | 3.08 |
| 12 |  | 257 | 2.99 |
| 13 |  | 253 | 2.87 |
| 14 |  | 253 | 2.60 |
| 15 |  | 250 | 2.46 |
| 16 |  | 249 | 2.32 |
| 17 |  | 248 | 2.21 |
| 18 |  | 245 | 2.03 |
| 19 |  | 242 | 1.97 |
| 20 | B | 239 | 1.61 |
| 21 |  | 191 | 1.72 |
| 22 |  | 189 | 1.62 |
| 23 |  | 188 | 1.53 |
| 24 |  | 187 | 1.46 |
| 25 |  | 185 | 1.41 |
| 26 |  | 181 | 1.31 |
| 27 |  | 169 | 1.26 |
| 28 |  | 161 | 1.17 |
| 29 |  | 153 | 1.17 |
| 30 | B | 140 | 1.20 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 255 | -0.044 |
| blade | 248 | -0.010 |
| bomber | 203 | 0.100 |
| cleric | 253 | 0.037 |
| frost | 287 | -0.000 |
| shield | 278 | 0.007 |

## 기타

- build_entropy: 3.159 bits (optimal wins), top build: archer+cleric 0.200
- decision_spread: n=4973, median=0.0056, meaningless share=0.781, dominant=spin 0.253
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
