# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (9차 배치)
- Phase: 1 (S2_agency 투입 완료, target band 대부분 회복)
- 마지막 반복: #1.23 (공식 재측정, 코드 변경 없음). 직전 채택 #1.21 (swap 인접 칸 한정)
- 열린 HUMAN-QUEUE: 13건 (중요: Q-13 W-1 해소, Q-12 greedy 상한 냉각)

## 메트릭 (공식 측정, 시드 20261202, 하드조건 전부 통과)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random(2000) | .019 | [0,.05] | O |
| 승률 greedy(2000) | .420 | [.2,.35] | X |
| 승률 optimal(300) | .623 | [.6,.8] | O |
| run_minutes_median | 25.9 | [20,35] | O |
| dry_streak p90 | 12 | ≤4 | X |
| decision_spread.meaningless | .0049 | ≥.02 | X |
| top_build_share | .316 | ≤.15 | X |
| skill_winrate_delta | .175 | ±.06 | X |
| power_threat_ratio | 0 (신뢰 의심) | 범위 | X |
| pressure.winrate.optimal | .623 | [.1,.3] | X (압박 단계 목표) |

## 이번 배치에서 한 일
- 공식 평가(scale 1) 재측정: target 5 pass / 6 fail, 하드조건 PASS
- optimal .260→.623 으로 밴드 진입 확인 (W-1 해소), greedy .420 은 상한 초과 (Q-12 냉각 중)
- 코드 변경 없음 (optimal 300런 측정이 약 28분 걸려 반복 여력 소진)

## 다음 배치가 할 일
- 압박 단계: 적 행동 패턴 추가로 optimal .623 → [.1,.3] (스탯 상향 금지)
- 또는 dry_streak / decision_spread / top_build_share 구조 가설 1개
- power_threat_ratio=0 신뢰 가능성 확인 (불가하면 WAIVERS 기록)
- 비공식 측정은 시드 777 (optimal 40런), 공식 측정은 배치당 1회

## 플레이
- `npm run dev` (첫 스핀 후 칸 맞바꾸기 가능; 렌더 UI 는 아직 없음)
