# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (49차 배치) — FEEDBACK 정리(flag on 지시 처리됨 이동), 레버 소진 유지, 반복 없음 (#1.86 이후 새 레버 없음, 냉각)
- Phase: 5 (S1~S6 전부 flag 기본 on. mode.endless / mode.hard 는 기본 off 유지)
- 마지막 반복: #1.86 (maxLevel 8: greedy .517 / optimal .867 밴드 이탈)
- 열린 HUMAN-QUEUE: 55건 (가장 중요: Q-55 greedy 상한 추적 중단 / Q-50 dry_streak 만렙 포화)

## 메트릭 (S1~S6 on, 시드 20261202)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .030 (300런) | [0,.05] | O |
| greedy | .353 (300런) | [.2,.35] | 거의 (상한 +.003) |
| optimal | .633 (30런, 공식 평가 미완) | [.6,.8] | O |
| dry_streak p90 / top_build_share | 미갱신 (dry 10 / top ~.3 추정) | 4 / .15 | X |

## 이번 배치에서 한 일
- #1.86 만렙 7→8 롤백 (전력 급상승)
- #1.80 전직 minLevel 5(greedy .373)·3(random .060 이탈), #1.82 이자 상한 2(무효과) 롤백
- #1.83 게이지 4(optimal .533), #1.84 swap 0 진단(greedy .220) 롤백. greedy .353 은 표본 오차 내라 추적 중단(Q-55)
- 테스트 67/67

## 다음 배치가 할 일
- top_build_share / dry_streak: 만렙 초과 싱크(PROPOSALS) 외 레버 탐색, greedy 는 악화 방지만
- mode.endless / mode.hard 는 보류 (자율 확장 모드 진입 금지)

## 플레이
- `npm run dev` — 릴3에서 검사가 줄고 서리술사가 늘어 빌드가 조금 더 다양해짐
