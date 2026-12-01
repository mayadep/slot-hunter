# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (8차 배치)
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.22 (롤백: 가로한정 swap, optimal .45). 직전 채택 #1.21 ( swap 인접 칸 한정, 시드777 비공식: greedy .363 / optimal .675 / random .033)
- 열린 HUMAN-QUEUE: 12건 (중요: Q-12 greedy 상한 냉각, Q-11, W-1)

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

## 이번 배치에서 한 일 (아래 표는 3차 공식 측정값; #1.18 은 비공식 시드 777: optimal .625 / greedy .423 / random .007)
- 공식 평가(scale 1) 최초 실행: target 5 pass / 6 fail, 하드조건 PASS
- #1.17 gaugeMax 3→2: optimal .300→.275 (개선 없음) → 롤백
- 파라미터 노브(holds, extraSpins, gauge, protectLevel) 소진 확인

## 다음 배치가 할 일
- decision_spread(.0049) 근본 원인인 "배치 유닛 교체 불가" 구조를 바꾸는 가설 1개 (교체/이동을 결정으로)
- 공식 평가의 power_threat_ratio=0 이 신뢰 가능한지 확인 (신뢰 불가면 WAIVERS 기록)
- 공식 평가(scale 1) 재측정 후 W-1 재평가, greedy .423 을 .35 이하로 낮추는 가설 1개 (swap 골드 비용 등)
- greedy .363 을 .35 이하로 내리는 가설 1개 + 공식 측정(scale 1) 재측정 (swap 비용·빈도·인접 노브는 소진)
- optimal 40런이 ~430초라 배치당 1~2회만 수행

## 플레이
- `npm run dev` (첫 스핀 후 칸 맞바꾸기 가능; 렌더 UI 는 아직 없음)

## 8차 배치 요약
- #1.22 가로한정 swap 시도 → optimal .675→.45 롤백, greedy 상한 냉각(Q-12)
- 다음: 공식 평가(scale 1) 재측정 후 W-1 재평가, dry p90 / decision_spread / top_build_share 구조 가설 1개
