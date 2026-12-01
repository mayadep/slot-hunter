# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (3차 배치)
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.17 (롤백: gaugeMax). 직전 채택 #1.13 (protectLevel 2→1)
- 열린 HUMAN-QUEUE: 10건 (중요: Q-9 protectLevel 변경, Q-8 optimal 격차 보류 W-1)

## 메트릭 (공식 측정, 시드 20261202, 하드조건 전부 통과)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random(2000) | .039 | [0,.05] | O |
| 승률 greedy(2000) | .241 | [.2,.35] | O |
| 승률 optimal(300) | .260 (보류 W-1) | [.6,.8] | X |
| run_minutes_median | 24.63 | [20,35] | O |
| dry_streak p90 | 11 | ≤4 | X |
| decision_spread.meaningless | .0049 | ≥.02 | X |
| top_build_share | .359 | ≤.15 | X |
| skill_winrate_delta | .124 | ±.06 | X |
| power_threat_ratio | 0 | 범위 | X |
| pressure.winrate.optimal | .26 | [.1,.3] | O |

## 이번 배치에서 한 일
- 공식 평가(scale 1) 최초 실행: target 5 pass / 6 fail, 하드조건 PASS
- #1.17 gaugeMax 3→2: optimal .300→.275 (개선 없음) → 롤백
- 파라미터 노브(holds, extraSpins, gauge, protectLevel) 소진 확인

## 다음 배치가 할 일
- decision_spread(.0049) 근본 원인인 "배치 유닛 교체 불가" 구조를 바꾸는 가설 1개 (교체/이동을 결정으로)
- 공식 평가의 power_threat_ratio=0 이 신뢰 가능한지 확인 (신뢰 불가면 WAIVERS 기록)
- 반복 5회 중 1회만 수행했음 (optimal 측정이 느려 시간 소모)

## 플레이
- `npm run dev` (홀드/잭팟 UI 없음, 기본 스핀만 가능)
