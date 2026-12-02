# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (38차 배치) — #1.70 검사 atk 11, #1.71 엘프 결빙 시너지 모두 ROLLBACK. 현재값 random .013 / greedy .383 / optimal ~.70 / 최다 빌드 ~.29~.35 (목표 .15)
- Phase: 5 (S1~S6 전부 flag 기본 on. mode.endless / mode.hard 는 기본 off 유지)
- 마지막 반복: #1.71 (시너지 추가는 전력 인플레이션으로 greedy 악화. 유닛 수치·시너지 추가 레버 냉각. 다음: 전력 중립 설계)
- 열린 HUMAN-QUEUE: 52건 (Q-53 신규; 가장 중요: Q-50 dry_streak 만렙 포화)

## 메트릭 (S1~S6 on, 시드 20261202)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .026 (2000런) | [0,.05] | O |
| greedy | .395 (2000런) | [.2,.35] | X (W-2 보류) |
| optimal | .700 (80런, 공식 eval 미완) | [.6,.8] | O |
| dry_streak p90 / top_build_share / skill_winrate_delta | 미갱신 (공식 eval optimal 시간 초과) | - | ? |

## 이번 배치에서 한 일
- S4 on: 튜닝(extra_spin 제거, 슬롯 1, 가격 3)으로 random .077→.033 (#1.59)
- S5 on (#1.60, greedy .403), S6 meta.2 on (#1.61, 단계 편차 .020). 테스트 67/67
- 공식 `npm run eval` 은 optimal 600초 제한으로 미완 → 다음 배치 과제

## 다음 배치가 할 일
- 전체 eval 재측정 후 top_build_share, dry_streak, greedy 상한 튜닝 (피드백 우선 지표)
- mode.endless / mode.hard 는 S3~S6 안정 후 재검토 (자율 확장 모드 진입 금지)

## 플레이
- `npm run dev` — 이제 시너지/아이템 상점/전직/메타 서약이 모두 기본으로 켜져 있음
