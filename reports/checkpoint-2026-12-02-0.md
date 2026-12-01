# Checkpoint cp-0 (Phase 0 종료)

1. 위치: Phase 0 완료, 시스템 S1_base 만 활성, 구축 완료
2. 메트릭 (reports/eval-phase0-baseline.md): 절대조건 PASS. 3봇 승률 0% → greedy/optimal band 미달 (S1 단독이라 예상된 상태), run_minutes 중앙값 8.2 (목표 20~35), PTR 비보스 중앙값 3.1 (초반 과잉 전력, 보스는 0.86)
3. 변화: 세팅 → core → content → 결정론 → bots → sim → eval → render → 평가기 잠금
4. 발견: S1 은 결정이 없어 random=greedy=optimal. 보스(웨이브 10)에서 전원 막힘
5. 보조 메트릭: 아직 없음
6. AI 결정: Q-1(평가기 잠금), Q-2(cp-0)
7. 다음: Phase 1 S2_agency 투입 (홀드/리스핀, 잭팟 게이지, 이자), flag sys.agency
8. 플레이: npm run dev — 스핀 → 진형 → 전투 흐름 확인
