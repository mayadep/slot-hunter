# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (33차 배치)
- Phase: 5 (S6_meta v1, flag 기본 off 조건부 채택) — 로드맵 S1~S6 투입 완료
- 마지막 반복: #1.54
- 열린 HUMAN-QUEUE: 39건 (중요: Q-39 S6 조건부 채택)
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
- items on 참고: greedy .437~.473, random .037~.073 (기각)

## 이번 배치에서 한 일
- S5 v1 구현: Lv4 칸 2갈래 전직(행동 + 쿨다운 trade-off), 테스트 59/59
- 튜닝 3회: greedy .497→.383, optimal .625, skill_gap .242(악화) → flag off 조건부 채택
- 작업 트리 깨끗

## 다음 배치가 할 일
- S6_meta 투입 (선택지 해금만, 메타 0/중간/최대 각각 측정, flag sys.meta)

## 플레이
- `npm run dev` 후 URL 에 `?flags=sys.evolution` 를 붙이면 Lv4 유닛 전직을 켜 볼 수 있음 (기본 off)
