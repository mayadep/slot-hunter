# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02 (10차 배치)
- Phase: 1 (S2_agency 투입 완료, 압박 단계 진행 중)
- 마지막 반복: #1.24 (방벽병 적 행동 추가, 채택)
- 열린 HUMAN-QUEUE: 14건 (중요: Q-14 방벽병으로 optimal 이 .6 하한 경계)

## 메트릭 (직전 공식 측정 #1.23 기준 / #1.24 는 비공식 시드 777)
| 항목 | 공식(#1.23) | #1.24 비공식(777) | 목표 | 통과 |
|---|---|---|---|---|
| random | .019 | .023 | [0,.05] | O |
| greedy | .420 | .297 (300) | [.2,.35] | 비공식 O |
| optimal | .623 | .600 (40) | [.6,.8] | 경계 |
| run_minutes_median | 25.9 | - | [20,35] | O |
| dry_streak p90 | 12 | - | ≤4 | X |
| decision_spread.meaningless | .0049 | - | ≥.02 | X |
| top_build_share | .316 | - | ≤.15 | X |
| skill_winrate_delta | .175 | - | ±.06 | X |

## 이번 배치에서 한 일
- HUMAN-FEEDBACK: Q-11 swap 유지 승인 처리
- #1.24: 방벽병(warder) 추가 — greedy 상한 초과 해소(.363→.297), optimal .675→.600
- test 50 / lint / tsc 통과, 커밋 c0a9e22

## 다음 배치가 할 일
- 공식 재측정(scale 1)으로 optimal ≥ .6 확인. 미달 시 방벽량(shieldAmount) 하향 튜닝
- 이후 압박 추가 행동 또는 dry_streak / decision_spread 구조 가설 1개
- 비공식 측정은 시드 777 (optimal 40런 ≈ 4.5분), 공식은 배치당 1회

## 플레이
- `npm run dev` — 5웨이브부터 방벽병(적에게 방벽을 씌움)이 나온다. 먼저 잡는 게 유리
