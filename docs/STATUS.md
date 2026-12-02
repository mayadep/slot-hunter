# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (27차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.46 (protectLevel 2 롤백: greedy .233 이지만 optimal .450 이탈)
- 열린 HUMAN-QUEUE: 32건 (중요: Q-32 교체 허용 실험 실패, 파라미터/구조 7연속 무효)

## 메트릭 (공식 #1.31, 시드 20261202 — 코드 변경 없음, 이번 배치 롤백만)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| random | .014 | [0,.05] | O |
| greedy | .394 | [.2,.35] | X |
| optimal | .633 | [.6,.8] | O |
| run_minutes_median | 26.1 | [20,35] | O |
| dry_streak p90 | 12 | ≤4 | X |
| decision_spread.meaningless | .005 | ≥.02 | X |
| top_build_share | .421 | ≤.15 | X |
| skill_winrate_delta | .173 | ±.06 | X |
| power_threat_ratio | 0 | 범위 | X |

## 이번 배치에서 한 일
- #1.46 protectLevel 2 (greedy 밴드 진입했으나 optimal .450 이탈) → 롤백

## 다음 배치가 할 일
- 파라미터 축은 소진. 보드 포화 후 스핀을 의미 있게 만드는 구조 변경 1개 (Q-24)
- greedy 상한/optimal 마진 진단은 냉각 중(5반복)

## 플레이
- `npm run dev` — 5웨이브부터 나오는 방벽병을 먼저 잡아 보기
