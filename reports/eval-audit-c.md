# Eval — audit-c

- 측정: 비공식 (scale=0.5, seed=777, flags=(default))
- 절대조건: **FAIL** / target band: pass 4, fail 4, n/a 3

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 13.750 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 1520.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 2.720 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.000 | [0, 0.05] | PASS | n=1000, 95% CI [0.000, 0.004] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.000 | [0.2, 0.35] | FAIL | n=1000, 95% CI [0.000, 0.004] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.000 | [0.6, 0.8] | FAIL | n=150, 95% CI [0.000, 0.025] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 8.370 | [20, 35] (optimal 봇 전체 런 중앙값) | FAIL | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.100 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.084, 대상 웨이브 10개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.000 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | PASS | 최대 이탈: archer / 비공식(축소/옵션) 측정 |
| target | top_build_share | n/a | <= 0.15 (승리 런 20+ 필요) | n/a | all-bot wins, wins=0, top=- / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 2.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | n/a | 중앙값 >= 0.02 (optimal 결정 시점) | n/a | 선택지 2개 이상인 결정 시점 없음 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | n/a | <= 0.7 | n/a | 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.000 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | n/a | maximize | n/a | all-bot wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.000 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 5.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 1.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 1000 | 0.000 | [0.000, 0.004] | 9.01 | 8.24 | 2 |
| greedy | 1000 | 0.000 | [0.000, 0.004] | 9.01 | 8.24 | 2 |
| optimal | 150 | 0.000 | [0.000, 0.025] | 9.05 | 8.37 | 2 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 1000 | 4.47 |
| 2 |  | 1000 | 4.24 |
| 3 |  | 1000 | 3.74 |
| 4 |  | 1000 | 3.08 |
| 5 |  | 1000 | 3.25 |
| 6 |  | 1000 | 2.54 |
| 7 |  | 1000 | 2.18 |
| 8 |  | 998 | 1.75 |
| 9 |  | 995 | 1.55 |
| 10 | B | 967 | 0.85 |
| 11 |  | 17 | 1.13 |
| 12 |  | 16 | 1.04 |
| 13 |  | 12 | 0.96 |
| 14 |  | 3 | 0.80 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 876 | 0.000 |
| blade | 954 | 0.000 |
| bomber | 697 | 0.000 |
| cleric | 850 | 0.000 |
| frost | 801 | 0.000 |
| shield | 936 | 0.000 |

## 기타

- build_entropy: n/a bits (all-bot wins), top build: - n/a
- decision_spread: n=0, median=n/a, meaningless share=n/a, dominant=- n/a
- magnitude_max: 1520.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":5,"items":0,"activeSystems":1}
