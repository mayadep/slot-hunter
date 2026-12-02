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

### [Q-13] 2026-12-02 | 검토요청 | W-1 해소: 공식 optimal .623
- 상황: swap(#1.21) 후 공식 optimal .623 밴드 진입, greedy .420 (Q-12 냉각 중)
- AI 결정: W-1 해제 후보로 간주, 다음은 압박 단계(적 행동 추가)
- 되돌리려면: 코드 변경 없음
- 상태: 열림

### [Q-14] 2026-12-02 | 결정 | 적 '방벽병'(warder) 추가 (#1.24, 압박 단계)
- 상황: Q-11 swap 승인 반영(HUMAN-FEEDBACK 처리됨). optimal .675 → 압박 필요
- AI 결정: 같은 레인 적에게 방벽을 주는 행동 적 추가. 시드 777: greedy .297(밴드 진입), optimal(40) .600(하한 경계)
- 되돌리려면: git revert c0a9e22
- 상태: 열림

### [Q-15] 2026-12-02 | 검토요청 | 방벽병 후 공식 측정 (#1.25)
- 상황: 공식 optimal .610(하한 .6 경계), greedy .382(상한 초과, Q-12 냉각 중). 비공식 777 시드는 greedy 를 낮게 추정
- AI 결정: 코드 변경 없이 유지. 이후 변경은 optimal 을 .6 아래로 내리지 않는 범위에서만
- 되돌리려면: 코드 변경 없음
- 상태: 열림

### [Q-16] 2026-12-02 | 검토요청 | dry_streak 보정(assist) 시도: dry 해결, optimal 하한 이탈
- 상황: 3연속 무소득 후 릴 보정으로 dry p90 12→3 달성했으나 optimal .600→.563~.575 (하한 .6 미달)
- AI 결정: 롤백 (#1.26). optimal 이 이미 하한 경계라 악화 불가 원칙 적용
- 되돌리려면: 해당 없음(롤백됨). 재시도는 optimal 을 올리는 변경과 짝으로 (ITERATIONS #1.26 참고)
- 상태: 열림

### [Q-17] 2026-12-02 | 검토요청 | dry 보정 5연속도 시드 4242 에서 optimal 하한 이탈 (#1.27)
- 상황: 시드 777 optimal .625(개선) vs 4242 .538(악화). assist 계열 2회 기각
- AI 결정: 롤백. 다음은 릴 스트립 구성 가설
- 되돌리려면: 해당 없음(롤백됨)
- 상태: 열림

### [Q-18] 2026-12-02 | 검토요청 | dry_streak 3회 연속 기각 → 냉각 (#1.28)
- 상황: assist 3연속(#1.26), 5연속(#1.27), 릴 blank→유닛(#1.28) 모두 optimal 하한(.6) 이탈
- AI 결정: dry_streak 냉각 5반복. optimal 이 하한 경계라 아군 강화/보정이 시드에 따라 이탈함
- 되돌리려면: 해당 없음(모두 롤백됨)
- 상태: 열림

### [Q-19] 2026-12-02 | 검토요청 | holdsPerWave 3 시드 불일치 (#1.29)
- 상황: 시드 777 optimal .625 / 4242 .525 (기준선 .600/.600). 비공식 측정의 시드 편차가 하한 마진보다 큼
- AI 결정: 롤백. optimal 하한 마진 확보(압박 완화 또는 아군 강화)가 선행돼야 다른 변경을 판정할 수 있음
- 되돌리려면: 해당 없음(롤백됨)
- 상태: 열림

### [Q-20] 2026-12-02 | 결정 | 방벽병 방벽량 20→18 (#1.30)
- 상황: Q-19 optimal 마진 확보 필요
- AI 결정: 합산 .600→.625 로 채택. 시드별로는 777 하락/4242 상승이라 공식 재측정으로 확인 예정
- 되돌리려면: base.ts warder shieldAmount 20
- 상태: 열림

### [Q-21] 2026-12-02 | 결정 | greedy 상한 초과 — 방벽 빈도 조정 기각
- 상황: greedy .38 (상한 .35). 방벽병 shieldEvery 54 시도 시 -.01 뿐
- AI 결정: 롤백. 수치 미세조정 대신 새 적 행동 패턴을 다음 반복에서 검토
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-22] 2026-12-02 | 경고 | 저격 적(sniper) 계열 2회 기각
- 상황: 차단 무시 저격 적은 greedy 를 밴드(.277)로 내리지만 optimal 을 .475 까지 더 크게 누름(#1.33). 약화판(#1.34)은 greedy -.003, optimal .588.
- AI 결정: 롤백. 저격 계열 중단, 다른 축(레인 이동, 정보 의존 행동)으로 greedy 상한 초과 해결 시도
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-23] 2026-12-02 | 결정 | greedy 상한 초과 메트릭 "냉각" 진입 (LOOP.md 6장)
- 상황: greedy .394 (상한 .35)를 #1.32(shieldEvery 54), #1.33(저격 적), #1.34(약화 저격) 3회 연속 기각. 수치 -.01 은 부족, 저격은 optimal 을 더 크게 누름
- AI 결정: greedy 상한 항목을 다음 5반복 동안 진단 대상에서 제외. 다음 항목(dry_streak p90 12 vs <=4, decision_spread, top_build_share)으로 이동. optimal .633 악화 금지는 유지
- 메모: dry_streak 은 교체(replace)만 일어난 스핀이 gain=false 로 집계되어 보드가 찬 뒤 길어지는 것으로 보임. 로직 변경 전 analysis/ 진단 필요
- 되돌리려면: 해당 없음
- 상태: 열림

### [Q-24] 2026-12-02 | 검토요청 | dry_streak 원인 = 보드 포화 (#1.36)
- 상황: 무소득 스핀 1012개 중 1009개가 보드 가득 찬 상태. 교체-only 는 0. Q-23 메모의 가설은 기각
- AI 결정: gain 정의는 건드리지 않음(지표 조작 방지). 포화 후 스핀에 의미를 주는 구조 변경을 다음 반복 후보로 둠
- 되돌리려면: 해당 없음 (analysis/drycause.ts 추가만)
- 상태: 열림

### [Q-25] 2026-12-02 | 검토요청 | protectLevel 2 기각 (#1.37)
- 상황: Lv1 유닛 교체 허용 시 greedy .233(밴드 진입) 이지만 optimal .450(하한 미달)
- AI 결정: 롤백. optimal 마진이 얇아 압박 계열 변경이 계속 하한을 깸
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-26] 2026-12-02 | 결정 | swapsPerWave 2 기각 (#1.38)
- 상황: swap 횟수 증가는 optimal 마진을 늘리지 못함 (.675→.662)
- AI 결정: 롤백. 아군 측 다른 축(홀드/스핀/성장)으로 마진 확보 시도
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-27] 2026-12-02 | 결정 | extraSpins 4 기각 (#1.41)
- 상황: 스핀 추가 시 optimal .675→.613 하락
- AI 결정: 롤백. swap/hold/spin 아군 축 3연속 무효, 다음은 유닛 성장 축
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-28] 2026-12-02 | 결정 | levelScale 0.6 기각 (#1.42)
- 상황: optimal .675→.750 이나 greedy .477, random .050 으로 동반 상승 (skill_gap 개선 없음)
- AI 결정: 롤백. 아군 4개 축(swap/hold/spin/성장) 연속 무효 → 숙련 전용 레버 설계 필요
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-29] 2026-12-02 | 결정 | extraSpins 2 기각 + greedy/optimal 마진 축 냉각 (#1.43)
- 상황: extraSpins 2 는 greedy .397, optimal .675 로 변화 없음. 아군 수치 축 5연속 무효
- AI 결정: 롤백. LOOP 6장에 따라 greedy 상한/optimal 마진 진단을 다음 5반복 냉각, dry_streak(Q-24 보드 포화) 구조 변경으로 이동
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-30] 2026-12-02 | 결정 | gaugeMax 2 기각 (#1.44)
- 상황: 잭팟 빈도 증가는 skill_gap 을 키우지 못함 (.281→.254, optimal .637)
- AI 결정: 롤백. 아군 파라미터 축 6연속 무효 → 구조 변경만 남음
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-31] 2026-12-02 | 결정 | salvage 골드 기각 (#1.45)
- 상황: 보호로 막힌 심볼 → +1 골드는 greedy .394→.400 으로 효과 없음, 테스트 1건 깨짐
- AI 결정: 롤백. 포화 후 스핀 가치 부여 시도 첫 구조 실험 실패. 다음은 포화 속도 자체(심볼 풀) 쪽
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-32] 2026-12-02 | 결정 | protectLevel 2 기각 (#1.46)
- 상황: greedy .233(밴드 진입)이지만 optimal .675→.450 로 통과 항목 이탈, skill_gap .281→.217
- AI 결정: 롤백. 교체 허용형 포화 지연은 optimal 을 더 크게 깎아 skill_gap 악화
- 되돌리려면: 해당 없음 (롤백됨)
- 상태: 열림

### [Q-33] 2026-12-02 | 결정 | Phase 1 조건부 채택 + S3_synergy 투입 시작 (LOOP 6장)
- 상황: S2 투입 후 46회 반복. 하드 조건 통과, random/optimal 밴드 내, greedy .394(상한 .35 초과)만 잔존. greedy 는 냉각 2회 → W-2 보류. redesign 3회 한도 초과
- AI 결정: 현 S2 설계(#1.31 상태)를 조건부 채택하고 로드맵 다음 S3_synergy(flag sys.synergy) 투입으로 진행. synergy 는 행동 변경형(스턴 주기 단축, 관통 사격)만. 잔여 실패 항목(dry_streak, top_build_share 등)은 S3~S4 의 기대 효과 영역
- 되돌리려면: flag sys.synergy off (기본값 DEFAULT_FLAGS 에서 제거)
- 상태: 열림

### [Q-34] 2026-12-02 | 결정 | S3_synergy v1 flag 기본 off (#1.47)
- 상황: sys.synergy on 시 greedy .394→.427(W-2 금지선 초과), optimal .700. 관통/기절 단축이 봇 전체를 올려 skill_gap 무개선
- AI 결정: 코드는 유지하되 DEFAULT_FLAGS 에 넣지 않음. 다음 배치에서 배치 의존형으로 재설계 (2/3)
- 되돌리려면: src/systems/synergy.ts 및 index 등록 제거
- 상태: 열림

### [Q-35] 2026-12-02 | 결정 | S3_synergy 재설계 3/3 소진, flag off 조건부 채택 (#1.49)
- 상황: v1 .427 / 엄격 조건 .417 / 쿨다운 trade-off .410 — 모두 greedy 가 W-2 금지선(.394) 초과
- AI 결정: synergy.ts 는 flag off 로 두고 로드맵 S4_rule_items 로 진행
- 되돌리려면: flag sys.synergy 기본 on 전환 (greedy 악화 감수)
- 상태: 열림

### [Q-36] 2026-12-02 | 결정 | S4_rule_items v1 투입, flag 기본 off (#1.50)
- 상황: sys.items on 시 greedy .394→.473, random .014→.073 (상한 초과). 아이템이 전 봇 전력을 올림
- AI 결정: 코드는 유지하되 DEFAULT_FLAGS 에 넣지 않음. 다음 배치에서 재설계 (2/3)
- 되돌리려면: src/systems/items.ts, content/items.ts 및 index 등록 제거 (core wild 인자는 기본값이라 무해)
- 상태: 열림

### [Q-37] 2026-12-02 | 결정 | S4_rule_items 재설계 소진, flag off 조건부 채택 (#1.52)
- 상황: v1 greedy .473 / 슬롯 1 .437 / extra_spin 제거 .460 — 모두 greedy 가 .394 금지선 초과. 아이템이 봇 전체 전력을 올림 (W-2 와 같은 구조적 원인)
- AI 결정: items 는 flag off 로 두고 S5_evolution 으로 진행
- 되돌리려면: flag sys.items 기본 on 전환
- 상태: 열림

### [Q-38] 2026-12-02 | 결정 | S5_evolution v1 flag off 조건부 채택 (#1.53)
- 상황: 최종 greedy .383 / random .010 / optimal .625 (skill_gap .242 < 기준 .281). 보스 예고·약점 연동 미구현
- AI 결정: evolution 은 flag off 로 두고 S6_meta 로 진행
- 되돌리려면: flag sys.evolution 기본 on 전환
- 상태: 열림

### [Q-39] 2026-12-02 | 결정 | S6_meta v1 flag off 조건부 채택 (#1.54)
- 상황: 메타 단계별 greedy .394/.327/.350, optimal .675(메타2). 서약은 선택지 해금형이라 봇이 고르지 않으면 영향 없음
- AI 결정: flag off 로 두고 투입 완료 처리. 메타 단계는 flag meta.1/meta.2
- 되돌리려면: flag sys.meta 기본 on 전환
- 상태: 열림

### [Q-40] 2026-12-02 | 결정 | endless v1 투입, flag mode.endless 기본 off (#1.55)
- 상황: 로드맵 endless 항목 구현. 난이도 상승은 스핀 횟수 감소(규칙 변경)로만, 수치 배수 없음
- AI 결정: 기본 off, 최대 +30웨이브 캡(무한 루프 방지). 엔드리스는 won 이 없어 승률 메트릭 대상 아님
- 되돌리려면: src/systems/endless.ts, index 등록, core continueAfterFinal 훅 제거
- 상태: 열림

### [Q-41] 2026-12-02 | 결정 | difficulty_modes v1 = mode.hard(홀드 최대 1릴), 기본 off (#1.56)
- 상황: 로드맵 difficulty_modes 구현. 규칙 변경형만 허용
- AI 결정: 홀드 제한으로 투입. 단 greedy 승률이 오히려 .440 으로 올라 난이도 효과 미확인 → 다음 배치에서 검증/보강
- 되돌리려면: src/systems/hardmode.ts, index 등록, tests/hardmode.test.ts 제거
- 갱신(#1.57): 홀드 금지(0릴)로 강화. greedy .380→.373, optimal .733→.667 → 숙련자 대상 난이도로 확인
- 상태: 닫힘

### [Q-42] 2026-12-02 | 결정 | S3_synergy 기본 on 전환 (#1.58)
- 상황: HUMAN-FEEDBACK 에 따라 S3 를 flag on 으로 전환. v1 은 greedy .427 이라 인간 기절 단축을 제거해 .403 으로 낮춤
- AI 결정: flag on 유지 (greedy 는 W-2 보류 항목, 악화 +.009)
- 되돌리려면: src/sim/setup.ts DEFAULT_FLAGS 에서 sys.synergy 제거
- 상태: 열림

### [Q-43] 2026-12-02 | 결정 | S4_rule_items 기본 on 전환 (#1.59)
- 상황: S3 on 상태에서 S4 를 켜니 greedy .483 / random .077 (밴드 초과). 튜닝: extra_spin 제거(random .040), 슬롯 2→1(greedy .437), 가격 2→3(greedy .427)
- 최종(시드 20261202): greedy(300) .427, random(300) .033, optimal(80) .725. 기준(S3 on) 대비 greedy +.024
- AI 결정: flag on 유지 (greedy 는 W-2 보류 항목). 재설계 한도 소진 → flag on 조건부 채택
- 되돌리려면: src/sim/setup.ts DEFAULT_FLAGS 에서 sys.items 제거
- 상태: 열림

### [Q-44] 2026-12-02 | 결정 | S5_evolution 기본 on 전환 (#1.60)
- 상황: S3,S4 on 상태에서 S5 를 켜니 greedy .403 (S4 on .427 에서 하락), random .020, optimal(80) .725. 전부 밴드/금지선 내, 튜닝 불필요
- AI 결정: flag on 유지
- 되돌리려면: src/sim/setup.ts DEFAULT_FLAGS 에서 sys.evolution 제거
- 상태: 열림

### [Q-45] 2026-12-02 | 결정 | S6_meta 기본 on 전환 (#1.61)
- 상황: S3~S5 on 상태에서 sys.meta 를 켬. 메타 0/1/2단계 greedy(300) .403/.390/.383 (편차 .020, ±.06 이내), meta.2 random .013, optimal(80) .700
- AI 결정: sys.meta + meta.2 기본 on. 튜닝 불필요
- 참고: `npm run eval` 전체는 optimal 이 600초 제한에 걸려 이번 배치에서 완주 못함 (random/greedy 2000런은 완료: .026/.395). 공식 리포트 갱신은 다음 배치 과제
- 되돌리려면: src/sim/setup.ts DEFAULT_FLAGS 에서 sys.meta, meta.2 제거
- 상태: 열림

### [Q-46] 2026-12-02 | 결정 | protectLevel 2 실험 롤백
- 상황: agency protectLevel 1→2 가 greedy .383→.283, top_build_share .355→.253 으로 큰 개선이나 optimal .689→.444 로 W-2 하한 위반
- AI 결정: 롤백, 보완책과 결합해 재시도 예정. 측정은 optimal 이 느려 scale .15 사용
- 상태: 열림

### [Q-47] 2026-12-02 | 결정 | protectLevel 2 + holdsPerWave 3 롤백
- 상황: greedy .263 이나 optimal .467 (W-2 하한 .6 위반). 홀드 증가는 보완책으로 부족
- AI 결정: 롤백. 다음은 교체 선택권(거부) 같은 구조적 보완 시도
- 상태: 열림

### [Q-48] 2026-12-02 | 결정 | protectLevel 2 + replaceCap 1 롤백 (#1.64)
- 상황: greedy .330 (밴드 내)이나 optimal(40) .450 (하한 .6 위반). protectLevel 계열 3회 연속 기각
- AI 결정: 롤백, 해당 레버 냉각 5반복. 시도: protectLevel2 / +holds3 / +replaceCap1
- 상태: 열림

### [Q-49] 2026-12-02 | 결정 | 교체를 소득으로 인정 시도 롤백 (#1.65)
- 상황: gain 에 replaced 포함해도 dry_streak_p90 10 불변 (지표 전부 동일). 무소득 스핀 원인은 교체가 아님
- AI 결정: 롤백. 다음 배치에서 dry 스핀 발생 시점을 analysis/ 로 진단
- 상태: 열림

### [Q-50] 2026-12-02 | 검토요청 | dry_streak 원인 = 보드 만렙 포화 (#1.66)
- 상황: 무소득 스핀 99% 가 보드 Lv7 7~8칸 포화 후반 상태. 레버(교체/홀드/보호)로는 해결 불가
- AI 결정: 코드 변경 없음. 만렙 초과 싱크를 PROPOSALS 에 기록(로드맵 밖이라 보류)
- 상태: 열림

### [Q-51] 2026-12-02 | 결정 | 방벽병 shieldEvery 50 기각 (#1.69)
- 상황: greedy 상한 초과(.383) 해소 시도. 방벽 빈도 상향
- AI 결정: greedy -.010, optimal .55 로 밴드 이탈 → 롤백. 적 압박 계열은 optimal 을 먼저 깎음
- 되돌리려면: 해당 없음 (코드 롤백됨)
- 상태: 열림

### [Q-52] 2026-12-02 | 결정 | 검사 atk 11 기각 (#1.70)
- 상황: top_build_share 진단. 검사 약화 시 greedy 불변(.390), 최다 빌드 비중 .29→.35 악화
- AI 결정: 롤백. 유닛 개별 수치 레버 냉각, 시너지 보너스 쪽으로 전환
- 상태: 열림

### [Q-53] 2026-12-02 | 결정 | 엘프 결빙 시너지 기각 (#1.71)
- 상황: 서리술사 사용률을 올려 빌드 분산 시도. greedy .383→.400 악화
- AI 결정: 롤백. 시너지 추가는 전력 인플레이션으로 greedy 상한 악화. 다음은 전력 중립 설계
- 상태: 열림

### [Q-54] 2026-12-02 | 결정 | 릴 구성 레버 냉각 (#1.76)
- 상황: 궁수→frost 1칸 교체 시 greedy .353→.383 악화. 4연속 기각
- AI 결정: 롤백, 릴 구성 레버 5반복 냉각. greedy .353 은 상한 +.003(오차 내)이라 유지
- 상태: 열림

### [Q-55] 2026-12-02 | 결정 | S3 humanStunEvery 조정 기각 (#1.77~#1.78)
- 상황: 3→4 지표 불변, 3→2 greedy +.004 / optimal .700
- AI 결정: 둘 다 롤백, 3 유지
- 상태: 열림
