# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.2
- 열린 HUMAN-QUEUE: 5건 (중요: Q-5 optimal 봇 비용 부분 해결, 300런 ≈ 50분)

## 메트릭 (비공식 scale 0.2, flag sys.agency)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random/greedy/optimal | .022 / .147 / .183 | [0,.05] / [.2,.35] / [.6,.8] | random 만 |
| run_minutes 중앙값 | 24.65 | 20~35 | O |
| early_death | 0 | ≤.2 | O |
| dry_streak p90 | 27 | ≤4 | X |
| decision_spread 중앙값 | .0096 | ≥.02 | X |
| top_build_share / skill delta | .266 / .19 | ≤.15 / ±.06 | X |

## 이번 배치에서 한 일
- S2_agency 구현 (홀드/리스핀, 잭팟 게이지, 이자) + core 훅 3개, flag off 해시 동일 테스트
- 교체 보호(Lv2+)로 승률 0% → greedy 15%, optimal 18%
- optimal 봇 후보 가지치기(#1.2): 런당 115s→70s, 승률 .125@40런
- test 50 pass / build / lint 통과

## 다음 배치가 할 일
- 공식 측정(scale 1), dry_streak 개선, optimal 승률 상향

## 플레이
- `npm run dev` (렌더는 아직 홀드/잭팟 UI 없음. 기본 스핀만 가능)
