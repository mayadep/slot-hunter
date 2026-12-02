# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (29차 배치)
- Phase: 1 조건부 채택 → 2 (S3_synergy v1 구현, flag 기본 off, 재설계 2/3 롤백)
- 마지막 반복: #1.48 (엄격 조건 시너지 greedy .417 → 롤백)
- 열린 HUMAN-QUEUE: 34건 (중요: Q-33 Phase 1 조건부 채택, Q-34 synergy v1 기각)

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
- greedy 상한 W-2 보류 + Phase 1 조건부 채택(Q-33)
- S3_synergy v1 구현(UnitEntity.fx 훅, 인간 기절/엘프 관통), 테스트 53/53
- on 측정 결과 greedy 악화 → 기본 off 유지

## 다음 배치가 할 일
- 시너지 재설계 3/3(마지막): 효과 종류 자체를 바꿈(선택 비용형 trade-off). 실패 시 가장 근접한 설계를 조건부 채택하고 S4 로 진행
- 측정은 sim 봇별 개별 실행 (평가기 전체는 10분 초과)

## 플레이
- `npm run dev` — (synergy 는 아직 꺼져 있음) 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
