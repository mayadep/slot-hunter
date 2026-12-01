# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02
- Phase: 0 완료 (평가기 잠금, cp-0) → 다음 Phase 1 (S2_agency)
- 마지막 반복: #0.7
- 열린 HUMAN-QUEUE: 2건 (중요: Q-1 평가기 자가 잠금, METRICS.md 검토 권장)

## 메트릭 (공식 베이스라인, S1 단독)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 절대조건 전체 | PASS | PASS | O |
| winrate random/greedy/optimal | 0 / 0 / 0 | [0,.05] / [.2,.35] / [.6,.8] | random 만 |
| run_minutes 중앙값 | 8.2 | 20~35 | X |
| PTR 비보스 중앙값 | 3.1 | 0.8~1.25 | X |
| early_death / dry_streak p90 | 0 / 2 | ≤.2 / ≤4 | O |
| skill_gap, build_entropy | n/a | maximize | - |

## 이번 배치에서 한 일
- 미완 평가기 감사 마무리 (픽스처 테스트 추가, 재현성·안정성 확인, METRICS.md)
- 평가기 자가 잠금, cp-0 체크포인트
- test 44 pass / build / lint 통과 확인

## 다음 배치가 할 일
- Phase 1: S2_agency (홀드/리스핀, 잭팟 게이지, 이자) flag sys.agency 로 구현, flag off 해시 동일 테스트 포함

## 플레이
- `npm run dev` : 스핀 → 진형 → 전투 흐름 (순수 운이라 보스에서 대부분 패배)
