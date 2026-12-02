# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (30차 배치)
- Phase: 1 조건부 채택 → 2 (S3_synergy v1 구현, flag 기본 off, 재설계 2/3 롤백)
- 마지막 반복: #1.49 (시너지 trade-off greedy .410 → 롤백, 재설계 3/3 소진 → flag off 조건부 채택)
- 열린 HUMAN-QUEUE: 35건 (중요: Q-35 S3 조건부 채택, S4 로 진행)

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
- synergy on 참고: greedy .427, optimal .700 (기각)

## 이번 배치에서 한 일
- S3 재설계 3/3(쿨다운 trade-off) 측정: greedy .410 → 롤백
- 재설계 소진 → S3 flag off 조건부 채택(Q-35)
- 코드 diff 없음, 문서만 갱신

## 다음 배치가 할 일
- S4_rule_items 투입 시작 (스탯 아이템 30% 이하, 규칙 변경형 우선, flag sys.items)
- 측정은 sim 봇별 개별 실행

## 플레이
- `npm run dev` — (synergy 는 아직 꺼져 있음) 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
