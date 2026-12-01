# HUMAN-QUEUE — AI가 대신 결정한 것 / 나중에 사람이 보면 좋은 것

> AI는 여기 기록하고 멈추지 않고 계속 진행한다.

### [Q-9] 2026-12-02 | 결정 | protectLevel 2→1 (#1.13)
- 상황: 홀드 무의미(#1.12) 진단 후 시도. optimal .200→.300, greedy .220, random .023 (모두 개선). 사실상 배치 유닛 교체 불가 규칙이 됨
- AI 결정: 채택 (DESIGN 의 "슬롯판=진형" 해치지 않음). optimal 은 여전히 목표(.6~.8) 미달, W-1 유지
- 되돌리려면: src/systems/agency.ts protectLevel 2 (커밋 5bc3c76 revert)
- 상태: 열림

### [Q-7] 2026-12-02 | 결정 | 포화 진형에서 첫 스핀 생략 허용 (#1.7)
- 상황: "웨이브마다 최소 1회 스핀 필수" 원칙 때문에 포화 후 무소득 스핀이 강제되어 dry_streak 악화
- AI 결정: sys.agency 켜진 상태에서만, 진형 전부 Lv4+ 이면 스핀 없이 전투 허용. dry p90 15→11, 승률은 노이즈 범위
- 되돌리려면: src/systems/agency.ts legalActions 의 "첫 스핀을 건너뛰고" 블록 삭제 (또는 커밋 revert)
- 상태: 열림
> 사람은 가끔 훑어보고, 뒤집고 싶은 결정이 있으면 `docs/HUMAN-FEEDBACK.md` 에 적으면 된다.
> 형식은 docs/LOOP.md 6장 참고. 처리된 항목은 "상태: 닫힘"으로 바꾼다.

### [Q-1] 2026-12-02 | 결정 | 평가기 자가 잠금 완료
- 상황: Phase 0 완료 기준 충족 (결정론/빌드/테스트/리포트/플레이 화면)
- AI 결정: 자가 감사 후 잠금 파일 생성. METRICS.md 검토 권장 (S1 에서 봇 3종 결과가 동일한 한계 명시)
- 되돌리려면: 잠금 해제는 사람만 (보호 장치)
- 상태: 열림

### [Q-2] 2026-12-02 | 결정 | 체크포인트 cp-0 통과
- 상황: Phase 0 종료 자가 점검 (test 44 pass, build 성공, lint 통과)
- AI 결정: 태그 cp-0 생성, Phase 1 로 진행
- 상태: 열림

### [Q-3] 2026-12-02 | 결정 | S2_agency 투입 + 교체 보호 규칙
- 상황: S2 투입 후에도 승률 0% (교체가 레벨을 지움)
- AI 결정: agency 켜진 상태에서 Lv2+ 유닛은 다른 심볼로 교체되지 않음 (params.protectLevel). 근거: greedy 0→17%, 스탯 변경 없이 구조 변경
- 되돌리려면: AGENCY_PARAMS.protectLevel = Infinity (src/systems/agency.ts) 또는 flag -sys.agency
- 상태: 열림

### [Q-4] 2026-12-02 | 경고 | optimal 봇 측정 비용 과다
- 상황: 홀드 변형(최대 8) + 잭팟 선택지(54)로 optimal 런당 약 115초. scale 1(300런) 공식 측정은 수 시간
- AI 결정: 다음 배치에서 잭팟 선택지 가지치기 / 봇 예산 조정 (평가기는 수정 불가이므로 bots 쪽만)
- 상태: 열림


### [Q-5] 2026-12-02 | 결정 | Q-4 부분 해결: optimal 봇 후보 가지치기
- 상황: optimal 런당 115s → 70s (maxCandidates=8). 300런 공식 측정 ≈ 50분
- AI 결정: 채택 (bots 쪽만 변경, 평가기 무변경). 승률 .125@40런 — 이전 .183 과 노이즈 범위
- 되돌리려면: --bot-params=maxCandidates=999
- 상태: 열림

### [Q-6] 2026-12-02 | 검토요청 | greedy 승률 파라미터 튜닝 3연속 기각
- 상황: holdsPerWave 3 / incomePerWave 4 / gaugeMax 2 모두 greedy 승률 .147 을 못 넘김 (.130/.140/.140)
- AI 결정: greedy 승률 냉각(5반복), 구조적 규칙 변경(포화 오버플로 보상 등)을 다음 후보로
- 되돌리려면: 코드 변경 없음
- 상태: 열림

### [Q-7] 2026-12-02 | 결정 | levelScale 0.5→0.55
- 상황: greedy 승률 냉각(Q-6). 아군 레벨 성장 상향이 유일하게 승률을 움직임 (0.6: greedy .27 / random .083)
- AI 결정: 0.55 채택 (random .053 으로 상한 경계). 도약꾼 테스트 방패병 레벨 7→1
- 되돌리려면: src/content/base.ts levelScale 0.5
- 상태: 열림

### [Q-8] 2026-12-02 | 검토요청 | optimal 승률 격차 (보류 W-1)
- 상황: optimal .200 vs 목표 .6~.8. 봇 예산(depth 6, rollouts 16)·holdsPerWave 3 모두 무효
- AI 결정: 파라미터/봇 예산 노브 중단, 보류. 다음 배치에서 홀드·잭팟 ablation 후 구조 변경
- 되돌리려면: 코드 변경 없음
- 상태: 열림

### [Q-11] 2026-12-02 | 결정 | agency 에 swap(칸 맞바꾸기) 행동 추가 (#1.18)
- 상황: 파라미터 노브 소진, W-1(optimal 격차) 정체
- AI 결정: swapsPerWave=1 채택. optimal .30→.625, greedy .42(밴드 초과). W-1 은 해소 가능성이 있어 공식 재측정 후 재검토
- 되돌리려면: agency.ts swapsPerWave=0 (legalActions 에서 swap 미생성)
- 상태: 열림

### [Q-12] 2026-12-02 | 결정 | greedy 상한(.35) 3회 기각 → 냉각
- 상황: swap 도입 후 greedy .363 (밴드 .2~.35 소폭 초과). swapCost(#1.19), 격웨이브(#1.20), 가로한정(#1.22) 모두 기각 (가로한정은 greedy .333 이나 optimal .45 로 하한 미달)
- AI 결정: greedy 상한 5반복 냉각. 현재 상태(상하좌우 인접, #1.21) 유지. 공식 측정(scale 1)으로 재확인 후 판단
- 되돌리려면: 코드 변경 없음
- 상태: 열림
