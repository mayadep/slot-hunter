# 체크포인트 cp-1.91 (2026-12-03)

## 1. 현재 위치
- Phase 5, 튜닝 단계. spec 로드맵 S1~S6 flag 기본 on. mode.endless / mode.hard 는 off 유지. ext 시스템 없음 (자율 확장 모드 진입 금지)

## 2. 메트릭 (비공식: scale .15, 시드 20261202, reports/eval-i191.md)
| 항목 | 현재 | 범위 | 통과 |
|---|---|---|---|
| winrate.random (300) | .033 | [0, .05] | O |
| winrate.greedy (300 / 2000) | .310 / .305 | [.2, .35] | O |
| winrate.optimal (45, CI .455~.730) | .600 | [.6, .8] | O (하한) |
| run_minutes_median | 26.2 | [20, 35] | O |
| early_death_rate | 0 | ≤ .2 | O |
| dry_streak_p90 (greedy) | 3 | ≤ 4 | O |
| decision_spread.dominant | .248 | ≤ .7 | O |
| decision_spread.meaningless (중앙값) | .0051 | ≥ .02 | X |
| top_build_share (optimal 27승) | .185 | ≤ .15 | X |
| skill_winrate_delta (최대: bomber) | .123 | ±.06 | X |
| power_threat_ratio | 0 | 80% 이상 범위 내 | X |
| pressure.winrate.optimal | .600 | [.1, .3] (압박 단계만) | 해당 없음 |
| 하드 조건 (결정론/크래시/무한루프/시간/수치/테스트/성능) | 전부 통과 | | O |
| skill_gap / build_entropy | .29 / 3.32 | 개선 방향 | 참고 |

WAIVERS: W-1, W-2 해제.

## 3. 지난 구간 변화
| 반복 | 판정 | 내용 | 주요 변화 |
|---|---|---|---|
| #1.87 | 채택 | 만렙 초과 싱크 (S2 적립, S4 아이템 교환) | dry_streak 9→4 |
| #1.88 | 채택 | 포격수 사각지대 (14 미만 조준 불가) | greedy .367→.280 |
| #1.89 | 롤백 | 서리 방벽 파쇄 | top_build 불변 |
| #1.90 | 롤백 | 인접 검사 쿨다운 대가 | top_build .333→.387 |
| #1.91 | 채택 | 릴2 검사 1칸 → 서리술사 | top_build .333→.185 |

구간 시작(base187) → 끝: greedy .353→.310, optimal .600→.600, top_build .407→.185, dry 9→3, skill_winrate_delta .164→.123, target 통과 5→7.

## 4. 발견한 문제
- 포격수: 채택 런 승률이 전체보다 +.12. 사각지대 후에도 가장 강함
- 결정의 80%가 선택지 간 차이 .02 미만 (대부분 스핀/홀드 선택)
- 정수 교환은 greedy 가 쓰지 않음(즉시 점수 불변). 렌더에는 교환 버튼이 없음
- ablation 은 이번 구간에 돌리지 않음

## 5. 보조 메트릭
analysis/ 의 dry*.ts, summ.ts 만 존재. 이번 구간에 새 측정 없음.

## 6. AI가 대신 내린 결정
- Q-57 만렙 초과 싱크 설계, Q-58 체크포인트 통과 및 W-1/W-2 해제

## 7. 다음 구간 계획
- 먼저 공식 측정 (scale 1). optimal 이 하한 .600 이고 top_build 표본이 27승이라 확인 필요
- 포격수 편차 (skill_winrate_delta), top_build ≤ .15
- PROPOSALS: S5 보스 예고 + 약점 태그 연동 (후보 1건)

## 8. 플레이 가이드 (`npm run dev`)
- 포격수를 전열에 두면 가까운 적을 못 쏘는 것
- 만렙 칸에 같은 심볼이 떨어지면 상단에 "정수" 가 쌓이는 것
- 중열에서 서리술사가 더 자주 나오는 것
