# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (35차 배치)
- Phase: 5 (S1~S6 투입 완료 + endless v1, 모두 flag 기본 off 조건부 채택)
- 마지막 반복: #1.56
- 열린 HUMAN-QUEUE: 41건 (중요: Q-41 mode.hard 효과 미확인)
- 메타 단계별(sys.meta) greedy 0/1/2단계 .394/.327/.350, optimal(2단계) .675, random .013

## 메트릭 (공식 #1.31 기준, flag 기본값 = S2 만)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .014 | [0,.05] | O |
| greedy | .394 | [.2,.35] | X (W-2 보류) |
| optimal | .633 | [.6,.8] | O |
| run_minutes_median | 26.1 | [20,35] | O |
| dry_streak p90 | 12 | ≤4 | X |
| top_build_share | .421 | ≤.15 | X |
| skill_winrate_delta | .173 | ±.06 | X |

## 이번 배치에서 한 일
- difficulty_modes v1: mode.hard(홀드 최대 1릴, flag 기본 off), 테스트 67/67
- greedy 100런 .440(기준보다 높음) → 난이도 효과 미확인, 기록
- 작업 트리 깨끗

## 다음 배치가 할 일
- mode.hard 효과 검증/보강 후 LOOP 7장 자율 확장

## 플레이
- `npm run dev` 후 URL 에 `?flags=mode.endless` 를 붙이면 최종 보스 이후 엔드리스를 이어갈 수 있음 (기본 off)
