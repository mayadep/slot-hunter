# STATUS — 한눈에 보기

> AI가 매 배치 종료 시 덮어쓴다. 사람은 이것만 보면 된다.

- 갱신: 2026-12-02
- Phase: 1 (S2_agency 투입 완료, band 회복 진행 중)
- 마지막 반복: #1.7 (채택: 진형 전부 Lv4+ 면 첫 스핀 생략 허용, dry p90 15→11; #1.6 extraSpins 롤백)
- 열린 HUMAN-QUEUE: 7건 (중요: Q-6 greedy 승률 튜닝 3연속 기각, 구조 변경 필요)

## 메트릭 (비공식 scale 0.2, flag sys.agency)
| 항목 | 현재 | 목표 | 통과 |
|---|---|---|---|
| 승률 random/greedy/optimal | .022 / .137 / .183 | [0,.05] / [.2,.35] / [.6,.8] | random 만 |
| run_minutes 중앙값 | 24.65 | 20~35 | O |
| early_death | 0 | ≤.2 | O |
| dry_streak p90 | 11 (greedy 300런, 비공식) | ≤4 | X |
| decision_spread 중앙값 | .0096 | ≥.02 | X |
| top_build_share / skill delta | .266 / .19 | ≤.15 / ±.06 | X |

## 이번 배치에서 한 일
- #1.6 extraSpins 3→2: dry 무변화 → 롤백
- #1.7 포화(전부 Lv4+) 시 첫 스핀 생략 허용: dry p90 15→11, 승률/평균 웨이브는 노이즈 범위 (빈칸 없음 기준은 승률 악화로 기각)
- test 50 pass / build / lint 통과

## 다음 배치가 할 일
- greedy 승률은 여전히 냉각. 공식 측정(scale 1)으로 현재 위치 확인 후 optimal 승률 / decision_spread 진단
- dry 잔여(11)는 Lv4 미만 진형의 무소득 스핀 — 구조 가설 필요

## 플레이
- `npm run dev` (렌더는 아직 홀드/잭팟 UI 없음. 기본 스핀만 가능)
