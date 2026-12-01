# eval/METRICS.md — 메트릭 정의와 알려진 한계

정의의 근거는 `docs/LOOP.md` 2장과 target-spec.yaml(spec 디렉터리). 코드는 `eval/metrics.ts`(순수 계산), `eval/judge.ts`(spec 대조), `eval/cli.ts`(실행).

## 측정 방식
- 공식 측정 = scale 1, 고정 시드 세트(기본 20261202), 테스트 포함, 봇 3종, 옵션 없음. 그 외는 "비공식"으로 표시되고 hard 판정에 쓰이지 않는다.
- 봇별 런은 sim CLI(worker_threads)가 만든 RunRecord(schema v1)에서 계산한다.

## 메트릭
| 메트릭 | 정의 | 판정 |
|---|---|---|
| winrate.<bot> | 승리 런 / 전체 런. 95% Wilson 구간 함께 기록 | spec 범위 |
| skill_gap | optimal 승률 − random 승률 | maximize (판정 없음) |
| run_minutes | (전투 틱 / tps + 스핀 페이즈 수 × 페이즈당 초) / 60. 중앙값은 optimal 전체 런 | spec 범위 |
| power_threat_ratio | 웨이브별 (아군 기대 DPS × 위협 시간) / 적 총 HP, 웨이브 index별 중앙값 | 표본 20+ 웨이브의 80% 이상이 범위 안 + 비보스 중앙값이 범위 안 (보스는 [0.6, 1.0]) |
| skill_winrate_delta | 콘텐츠 채택 런 승률 − 전체 승률 (greedy, 채택 런 30+, 전 런 채택은 제외) | 모든 콘텐츠가 범위 안 |
| top_build_share / build_entropy | 승리 런의 빌드 라벨 분포. optimal 승리 20+면 그 기준, 아니면 전 봇 승리 런 기준 | 승리 런 20 미만이면 n/a |
| early_death_rate | greedy 런 중 웨이브 1~3에서 패배한 비율 | spec 상한 |
| dry_streak_p90 | 런별 최장 무소득 연속 스핀 수의 p90 (greedy) | spec 상한 |
| decision_spread | optimal 결정 시점의 선택지 가치 차이 (meaningless: 중앙값 하한, dominant: 상한) | 선택지 2개 이상인 시점이 없으면 n/a |
| hard 항목 | determinism(200 시드 해시 재현), crash, infinite_loop(웨이브 2400틱 도달), run_minutes_max, magnitude_max, regression_tests, perf | 절대조건 |
| budget.* | 콘텐츠 수(유닛/적 행동/아이템/활성 시스템) | 상한 |

## 알려진 한계
- 시스템 1(슬롯 진형)만 있는 Phase 0 에서는 플레이어 결정이 없어 random/greedy/optimal 이 사실상 같은 결과를 낸다. 봇 간 단조성(random ≤ greedy ≤ optimal)은 등호로만 성립한다. 홀드 등 결정 시스템 투입 후에야 skill_gap, decision_spread 가 의미를 가진다.
- 승률 0 이면 build_*, skill_winrate_delta 는 정보가 없다 (n/a 또는 자명한 0).
- power_threat_ratio 는 기대 DPS 근사 값이라 절대 수치보다 웨이브 간 추세를 본다.
- 표본이 작은 웨이브(후반)는 PTR 판정에서 제외된다.

## 자가 감사 기록 (Phase 0, 잠금 전)
- 고정 픽스처 단위 테스트: `eval/__tests__/` (메트릭/판정 전부, PTR·빌드 다양성 포함).
- 재현성: scale 0.25 / seed 20261202 를 두 번 측정(reports/eval-audit-a, -b) → 판정·수치 완전 일치.
- 안정성: scale 0.5 / seed 777 (audit-c) 에서 승률·평균 클리어 웨이브·run_minutes 가 신뢰구간 안에서 일치.
