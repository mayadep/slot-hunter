# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.9 (롤백: holdsPerWave 3). 직전 채택 #1.8 (levelScale 0.55)
- 열린 HUMAN-QUEUE: 8건 (중요: Q-7 levelScale 변경, Q-6 optimal 격차)

## 메트릭 (비공식, 시드 777, flag sys.agency)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random(300) | .053 | [0,.05] | 경계 |
| 승률 greedy(300) | .197 | [.2,.35] | 경계 |
| 승률 optimal(40) | .200 | [.6,.8] | X |
| dry_streak p90 (greedy) | 11 | ≤4 | X |
| decision_spread / top_build_share / skill delta | 미측정 (공식 평가 필요) | | |

## 이번 배치에서 한 일
- #1.8 levelScale 0.5→0.55: greedy .137→.197 (0.6 은 random .083 으로 기각), 도약꾼 테스트 Lv7→Lv1
- #1.9 holdsPerWave 3: optimal .200→.125 악화 → 롤백
- test 50 pass / lint / build 통과 (컨텍스트상 2회 반복에서 배치 종료)

## 다음 배치가 할 일
- optimal 격차(.2 vs 목표 .6): 파라미터가 아니라 홀드/잭팟 결정의 의미와 optimal 봇 품질 진단
- 공식 평가(scale 1) 한 번 실행해 현재 위치 확인

## 플레이
- `npm run dev` (홀드/잭팟 UI 없음, 기본 스핀만 가능)
