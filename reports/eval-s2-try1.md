# Eval — s2-try1

- 측정: 비공식 (scale=0.2, seed=20261202, flags=sys.agency)
- 절대조건: **FAIL** / target band: pass 5, fail 5, n/a 1

## 판정

| 그룹 | 항목 | 값 | 기대 | 판정 | 비고 |
|---|---|---|---|---|---|
| hard | determinism | 0 mismatch / 200 | same seed = same hash | PASS | 비공식(축소/옵션) 측정 |
| hard | crash | 0.000 | <= 0 | PASS | 비공식(축소/옵션) 측정 |
| hard | infinite_loop | 0.000 | <= 0 (waves hitting 2400 ticks) | PASS | 비공식(축소/옵션) 측정 |
| hard | run_minutes_max | 14.770 | <= 45 | PASS | 비공식(축소/옵션) 측정 |
| hard | magnitude_max | 1520.000 | <= 1000000 | PASS | 비공식(축소/옵션) 측정 |
| hard | regression_tests | n/a | all_pass | n/a | --skip-tests: 비공식 측정 / 비공식(축소/옵션) 측정 |
| hard | perf_random_bot_ms_per_run | 2.710 | <= 50 (single thread) | PASS | 비공식(축소/옵션) 측정 |
| target | winrate.random | 0.000 | [0, 0.05] | PASS | n=400, 95% CI [0.000, 0.010] / 비공식(축소/옵션) 측정 |
| target | winrate.greedy | 0.000 | [0.2, 0.35] | FAIL | n=400, 95% CI [0.000, 0.010] / 비공식(축소/옵션) 측정 |
| target | winrate.optimal | 0.000 | [0.6, 0.8] | FAIL | n=60, 95% CI [0.000, 0.060] / 비공식(축소/옵션) 측정 |
| target | run_minutes_median | 7.990 | [20, 35] (optimal 봇 전체 런 중앙값) | FAIL | 비공식(축소/옵션) 측정 |
| target | power_threat_ratio | 0.100 | 웨이브별 중앙값 80% 이상이 [0.8, 1.25] (보스 [0.6, 1]) + 비보스 중앙값이 범위 안 | FAIL | 비보스 중앙값 3.521, 대상 웨이브 10개 (greedy) / 비공식(축소/옵션) 측정 |
| target | skill_winrate_delta | 0.000 | 모든 콘텐츠 [-0.06, 0.06] (greedy, 채택 런 30+) | PASS | 최대 이탈: archer / 비공식(축소/옵션) 측정 |
| target | top_build_share | n/a | <= 0.15 (승리 런 20+ 필요) | n/a | all-bot wins, wins=0, top=- / 비공식(축소/옵션) 측정 |
| target | early_death_rate | 0.000 | <= 0.2 (greedy, 웨이브 1~3) | PASS | 비공식(축소/옵션) 측정 |
| target | dry_streak_p90 | 4.000 | <= 4 (greedy, 런별 최장 무소득 연속 스핀의 p90) | PASS | 비공식(축소/옵션) 측정 |
| target | decision_spread.meaningless | 0.017 | 중앙값 >= 0.02 (optimal 결정 시점) | FAIL | n=1396, spread<0.02 비율 0.555 / 비공식(축소/옵션) 측정 |
| target | decision_spread.dominant | 0.392 | <= 0.7 | PASS | 최빈 최선택: spin / 비공식(축소/옵션) 측정 |
| pressure | pressure.winrate.optimal | 0.000 | [0.1, 0.3] (압박 단계에서만 목표) | FAIL | 비공식(축소/옵션) 측정 |
| optimize | build_entropy | n/a | maximize | n/a | all-bot wins / 비공식(축소/옵션) 측정 |
| optimize | skill_gap | 0.000 | maximize | n/a | 비공식(축소/옵션) 측정 |
| budget | budget.unit_types | 6.000 | <= 24 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.enemy_behaviors | 5.000 | <= 16 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.items | 0.000 | <= 40 | PASS | 비공식(축소/옵션) 측정 |
| budget | budget.active_systems | 2.000 | <= 6 | PASS | 비공식(축소/옵션) 측정 |

## 봇별

| 봇 | 런 | 승률 | 95% CI | 평균 클리어 웨이브 | run_minutes 중앙값 | dry_streak p90 |
|---|---|---|---|---|---|---|
| random | 400 | 0.000 | [0.000, 0.010] | 8.98 | 8.32 | 4 |
| greedy | 400 | 0.000 | [0.000, 0.010] | 9.00 | 8.29 | 4 |
| optimal | 60 | 0.000 | [0.000, 0.060] | 9.40 | 7.99 | 4 |

## power_threat_ratio 곡선 (greedy, 웨이브별 중앙값)

| 웨이브 | 보스 | n | 중앙값 |
|---|---|---|---|
| 1 |  | 400 | 6.06 |
| 2 |  | 400 | 5.18 |
| 3 |  | 400 | 4.24 |
| 4 |  | 400 | 3.52 |
| 5 |  | 400 | 3.62 |
| 6 |  | 400 | 2.89 |
| 7 |  | 400 | 2.44 |
| 8 |  | 400 | 1.95 |
| 9 |  | 398 | 1.71 |
| 10 | B | 386 | 0.92 |
| 11 |  | 7 | 1.37 |
| 12 |  | 6 | 1.04 |
| 13 |  | 2 | 1.17 |

## skill_winrate_delta (greedy)

| 콘텐츠 | 채택 런 | 델타 |
|---|---|---|
| archer | 354 | 0.000 |
| blade | 393 | 0.000 |
| bomber | 219 | 0.000 |
| cleric | 353 | 0.000 |
| frost | 262 | 0.000 |
| shield | 385 | 0.000 |

## 기타

- build_entropy: n/a bits (all-bot wins), top build: - n/a
- decision_spread: n=1396, median=0.0166, meaningless share=0.555, dominant=spin 0.392
- magnitude_max: 1520.0, crashes: 0, infinite_loops: 0
- content: {"unitTypes":6,"enemyBehaviors":5,"items":0,"activeSystems":2}
