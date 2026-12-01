# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.16 (롤백: extraSpins). 직전 채택 #1.13 (protectLevel 2→1)
- 열린 HUMAN-QUEUE: 10건 (중요: Q-9 protectLevel 변경, Q-8 optimal 격차 보류 W-1)

## 메트릭 (비공식, 시드 777, flag sys.agency)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random(300) | .023 | [0,.05] | O |
| 승률 greedy(300) | .220 | [.2,.35] | O |
| 승률 optimal(40) | .300 (보류 W-1) | [.6,.8] | X |
| dry_streak p90 (greedy) | 11 | ≤4 | X |
| decision_spread / top_build_share / skill delta | 미측정 (공식 평가 필요) | | |

## 이번 배치에서 한 일
- #1.13 protectLevel 2→1 채택: optimal .20→.30, greedy .197→.220, random .053→.023 (random/greedy 둘 다 밴드 진입)
- #1.14 holdsPerWave 2→3: optimal .25 로 악화 → 롤백
- 테스트 50 pass / lint / build 통과

## 다음 배치가 할 일
- optimal 격차(.3 vs .6): 잭팟 지정/홀드 선택의 결정 영향력 진단 후 구조 변경
- dry_streak p90 11 진단
- 공식 평가(scale 1) 한 번 실행해 현재 위치 확인

## 플레이
- `npm run dev` (홀드/잭팟 UI 없음, 기본 스핀만 가능)

## 배치 추가 (2026-12-02, 2차)
- #1.15 extraSpins 3→2: greedy .203 / dry p90 10 (미미, 롤백). #1.16 extraSpins 3→1: dry p90 7 이나 greedy .160 밴드 이탈 (롤백)
- 진단: dry streak 은 런 후반 포화 구간에 집중 (스핀 수를 줄이면 승률과 맞교환). 코드 무변경
- 다음: 포화 후 스핀 의미 구조 가설 1개 (dry 2회 기각, 1회 더 기각 시 냉각)
