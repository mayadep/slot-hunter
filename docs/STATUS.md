# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (31차 배치)
- Phase: 3 (S4_rule_items v1 구현, flag 기본 off, 재설계 소진 → 조건부 채택)
- 마지막 반복: #1.52
- 열린 HUMAN-QUEUE: 37건 (중요: Q-37 S4 조건부 채택, S5 로 진행)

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
- S4 v1 구현: 와일드 칸(core 라인 판정 확장) + 상점/아이템 슬롯 + 행동 변경 아이템, 테스트 57/57
- 재설계 2회(슬롯 1, extra_spin 제거) 모두 greedy 금지선 초과 → 롤백, v1 flag off 조건부 채택
- 작업 트리 깨끗

## 다음 배치가 할 일
- S5_evolution 투입 (일정 레벨 분기, 보스 예고/약점 연동, flag sys.evolution)
- 측정은 sim 봇별 개별 실행

## 플레이
- `npm run dev` 후 URL 에 `?flags=sys.items` 를 붙이면 상점 아이템을 켜 볼 수 있음 (기본 off)
