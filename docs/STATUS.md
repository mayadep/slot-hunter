# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.12 (진단 ablation, 코드 무변경). 이전 #1.11 (롤백: 첫 스핀 생략 임계 Lv3, random .067 초과). 직전 채택 #1.8 (levelScale 0.55)
- 열린 HUMAN-QUEUE: 9건 (중요: Q-8 optimal 격차 보류 W-1, Q-7 levelScale 변경)

## 메트릭 (비공식, 시드 777, flag sys.agency)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random(300) | .053 | [0,.05] | 경계 |
| 승률 greedy(300) | .197 | [.2,.35] | 경계 |
| 승률 optimal(40) | .200 (보류 W-1) | [.6,.8] | X |
| dry_streak p90 (greedy) | 11 | ≤4 | X |
| decision_spread / top_build_share / skill delta | 미측정 (공식 평가 필요) | | |

## 이번 배치에서 한 일
- #1.12 ablation(greedy 300, 시드 777): 홀드 끔 .220 / 잭팟 끔 .190 / 기준 .197 → 홀드 승률 기여 없음(W-1 원인), 잭팟 노이즈 수준
- (아래는 직전 배치 기록)
- 기준선 재현(시드 777): greedy .197 / random .053 / dry p90 11 (이전 배치와 일치)
- #1.11 첫 스핀 생략 임계 Lv4→Lv3: dry 11→10, greedy .193, random .067(상한 초과) → 롤백
- 파라미터 노브는 계속 무효. 구조적 진단(ablation)이 필요해 배치를 1회 반복 후 종료

## 다음 배치가 할 일
- protectLevel 과 홀드 상호작용 가설 검증 → 홀드가 의미 있는 구조 변경
- greedy/random 경계(.197/.053) 유지하며 dry_streak 진단
- 공식 평가(scale 1) 한 번 실행해 현재 위치 확인

## 플레이
- `npm run dev` (홀드/잭팟 UI 없음, 기본 스핀만 가능)
