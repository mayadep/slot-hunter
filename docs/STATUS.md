# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (42차 배치) — #1.79 ROLLBACK (엘프 사선 3기: optimal 하한 경계)
- Phase: 5 (S1~S6 전부 flag 기본 on. mode.endless / mode.hard 는 기본 off 유지)
- 마지막 반복: #1.79 (엘프 조건 상향, greedy .347 이나 optimal .600 경계라 롤백)
- 열린 HUMAN-QUEUE: 54건 (가장 중요: Q-50 dry_streak 만렙 포화)

## 메트릭 (S1~S6 on, 시드 20261202)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .030 (300런) | [0,.05] | O |
| greedy | .353 (300런) | [.2,.35] | 거의 (상한 +.003) |
| optimal | .633 (30런, 공식 평가 미완) | [.6,.8] | O |
| dry_streak p90 / top_build_share | 미갱신 (dry 10 / top ~.3 추정) | 4 / .15 | X |

## 이번 배치에서 한 일
- #1.79 엘프 사선 2기→3기: greedy .347 진입, optimal .600 경계 + 테스트 실패 → 롤백
- #1.73 bomber 증가(greedy .497), #1.74 shield 대체(.373), #1.75 frost 추가(.360) 모두 롤백
- 테스트 67/67

## 다음 배치가 할 일
- greedy .35 이하 마지막 미세 조정, top_build_share / dry_streak 튜닝 (전력 중립 설계)
- mode.endless / mode.hard 는 보류 (자율 확장 모드 진입 금지)

## 플레이
- `npm run dev` — 릴3에서 검사가 줄고 서리술사가 늘어 빌드가 조금 더 다양해짐
