# Eval — t1o

- 측정: 비공식 (scale=0.15, seed=20261202, flags=(default))
- 절대조건: **FAIL** / target band: pass 2, fail 5, n/a 4

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 32.780 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 3120.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 6.880 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | n/a | [0, 0.05] | n/a | 비공식(축소/옵션) 측정 |
| target | winrate.greedy | n/a | [0.2, 0.35] | n/a | 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.444 | [0.6, 0.8] | FAIL | n=45, 95% CI [0.309, 0.588] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 26.260 | [20, 35] (optimal 봇 전체 런 중앙값) | PASS | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.000 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.338, 대상 웨이브 30개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.149 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | FAIL | 최대 이탈: cleric / 비공식(축소/옵션) 측정 |
| target | top_build_share | 0.400 | <= 0.15 (승리 런 20+ 필요) | FAIL | optimal wins, wins=20, top=blade+cleric / 비공식(축소/옵션) 측정 |
| target | early_death_rate | n/a | <= 0.2 (greedy, 웨이브 1~3) | n/a | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | n/a | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | n/a | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.005 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=5090, spread<0.02 비율 0.739 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.268 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.444 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | 2.622 | maximize | n/a | optimal wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | n/a | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 6.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 6.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| optimal | 45 | 0.444 | [0.309, 0.588] | 28.22 | 26.26 | 14 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 45 | 5.91 |
| 2 |  | 45 | 5.30 |
| 3 |  | 45 | 5.41 |
| 4 |  | 45 | 5.42 |
| 5 |  | 45 | 6.26 |
| 6 |  | 45 | 6.45 |
| 7 |  | 45 | 6.43 |
| 8 |  | 45 | 5.72 |
| 9 |  | 45 | 5.08 |
| 10 | B | 45 | 2.76 |
| 11 |  | 45 | 4.46 |
| 12 |  | 45 | 4.12 |
| 13 |  | 45 | 3.88 |
| 14 |  | 45 | 3.65 |
| 15 |  | 45 | 3.32 |
| 16 |  | 45 | 3.34 |
| 17 |  | 45 | 2.96 |
| 18 |  | 45 | 2.66 |
| 19 |  | 45 | 2.64 |
| 20 | B | 45 | 2.19 |
| 21 |  | 41 | 2.40 |
| 22 |  | 41 | 2.29 |
| 23 |  | 41 | 2.03 |
| 24 |  | 41 | 1.92 |
| 25 |  | 41 | 1.87 |
| 26 |  | 41 | 1.76 |
| 27 |  | 39 | 1.71 |
| 28 |  | 38 | 1.63 |
| 29 |  | 37 | 1.60 |
| 30 | B | 35 | 1.68 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 37 | -0.012 |
| blade | 42 | -0.016 |
| cleric | 32 | 0.149 |
| shield | 41 | 0.043 |

## 기타

- build_entropy: 2.622 bits (optimal wins), top build: blade+cleric 0.400
- decision_spread: n=5090, median=0.0053, meaningless share=0.739, dominant=spin 0.268
- magnitude_max: 3120.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":6,"items":0,"activeSystems":6}
