# ITERATIONS.md — 반복 로그 (append only)

형식은 docs/LOOP.md 6장 참고.

<!-- #1.6 / #1.7 은 파일 맨 아래에 있음 -->
## #1.6 | Phase 1 | 튜닝 | 롤백
- 진단: dry_streak p90 15 (목표 ≤4)
- 가설: extraSpins 3→2 면 무소득 스핀이 줄어 dry 가 감소한다
- 결과(greedy 300런 시드 777): 승률 .147→.143, dry p90 15→15 (무변화) → 롤백

## #1.7 | Phase 1 | 튜닝(구조) | 채택
- 진단: 웨이브마다 첫 스핀이 필수라 포화 진형에서도 무소득 스핀이 강제됨
- 가설: 진형이 전부 Lv4+ 일 때 첫 스핀을 건너뛰고 전투 가능하게 하면 dry 가 줄고 승률은 유지된다
- 시도: 빈칸 없음 기준 → dry 15→9 이나 승률 .133, 평균 웨이브 18.32 악화 → 기각. 전부 Lv4+ 기준으로 좁힘
- 변경: src/systems/agency.ts legalActions (flag sys.agency 안에서만 fight 추가), analysis/dryp90.ts 추가
- 결과(greedy 300런 시드 777, 비공식): dry p90 15→11, 승률 .147→.137 (노이즈 범위, n=300), 평균 웨이브 20.40→20.29. test 50 pass / lint / build 통과
- 다음: dry 11 은 여전히 목표(4) 밖. 공식 측정(scale 1) 및 optimal 승률 / decision_spread 쪽 진단
<!-- end -->

(이전 기록은 아래)

## #0 | Phase 0 | 세팅 | -
- 상태: 설계 문서와 spec 작성 완료. 하네스 구축 시작 전.
- 다음: Phase 0 (하네스 구축)

## #0.1 | Phase 0 | 세팅 | -
- 결정: 운영 모드를 완전 자율로 전환. 사람 승인 지점 제거 → HUMAN-QUEUE 기록 후 계속 (CLAUDE.md, LOOP.md 6·7장)
- 결정: eval 잠금은 사람 대신 자가 감사 후 `eval/.locked` 로 자가 잠금 (훅 + git pre-commit 이 강제)
- 다음: Phase 0 (하네스 구축) — 프로젝트 세팅부터

## #0.2 | Phase 0 | 구축 | 채택
- 변경: 프로젝트 세팅 (TS strict + noUncheckedIndexedAccess, Vite, PixiJS v8, Vitest, ESLint — core/systems/content 에서 Math.random·Date·Node/Pixi import 금지 룰)

## #0.3 | Phase 0 | 구축 | 채택
- 변경: core — 시드 RNG(mulberry32 스트림), 3x3 슬롯(릴=열, 행=레인, 스택/교체/라인 매치), 시드 기반 웨이브 생성(3막x10, 보스 9/19/29), 틱 오토배틀(유닛 행동 6종, 적 행동 5종), 런 엔진 공개 API(newRun/legalActions/step/observe/cloneForRollout/stateHash), 시스템 훅 인터페이스(GameSystem, flag 기반)
- 결정: 무한 교착 방지 규칙 "연장전" — 1700틱 이후 회복 불가 + 적이 저지를 무시하고 진군 (웨이브 틱 상한 2400 보장)
- 결정: cloneForRollout 은 슬롯/전투 RNG 와 다음 웨이브 이후 구성을 새 시드로 바꿔 봇의 미래 엿보기를 막음

## #0.4 | Phase 0 | 구축 | 채택
- 변경: content/base.ts — 유닛 6종(탱커 방패병 / 근접 검사 / 원거리 궁수·포격수 / 서포터 사제·서리술사, 전부 행동이 다름), 적 4종(졸개 근접, 도약꾼 첫 저지 도약, 침뱉이 사거리 사격+탄약, 파쇄자 인접 레인 파급) + 보스 군주(소환 + 약한 레인으로 이동), 릴 3개(후열/중열/전열 성향 다름)
- 결정: maxLevel 7 (이상적 Lv5 진형도 3막 돌파 불가 측정 → S2 투입 시 target band 도달 여지 확보). S1 단독: 순수 운 진형은 첫 보스(웨이브 10)에서 대부분 패배 (승률 0%, 런당 약 2.5ms)

## #0.5 | Phase 0 | 구축 | 채택
- 변경: tests/determinism.test.ts — 같은 시드 30개 해시 일치, 롤아웃 복제 무변형 + 재현성, 롤아웃은 실제 미래와 다른 시드

## #0.6 | Phase 0 | 구축 | 채택
- 변경: bots 3종, sim 러너(worker_threads, RunRecord v1), eval(메트릭+판정+md/json), render 최소 화면 + 스모크 테스트
- 공식 베이스라인(reports/eval-phase0-baseline): 절대조건 PASS, 3봇 승률 0% (S1 단독 순수 운), 런당 2.6ms, build 성공

## #0.7 | Phase 0 | 평가기 자가 감사 + 잠금 | 채택
- 감사: 픽스처 단위 테스트(PTR·빌드 다양성 추가), 동일 시드 2회 측정 일치(audit-a/b), 시드·규모 변경 시 안정(audit-c), METRICS.md 작성
- 한계 기록: S1 은 플레이어 결정이 없어 3봇 결과가 사실상 동일 → skill_gap/decision_spread 는 S2 이후 의미
- 조치: 잠금 파일 생성 (7e40035). 이후 평가기 수정 금지
- 다음: Phase 1 — S2_agency (홀드/리스핀 + 잭팟 게이지 + 이자), flag sys.agency

## #1.1 | Phase 1 | 투입 | 채택
- 변경: S2_agency (src/systems/agency.ts, flag sys.agency). core 훅 3개 추가: extraSpins / SpinContext.request / SpinContext.protectLevel (flag off 해시 동일 테스트 포함). 웨이브당 스핀 4회(첫 스핀 무료, 이후 비용 1·2·3), 릴 홀드(웨이브당 2회), 소득 3 + 이자(4골드당 1, 상한 3), 잭팟 게이지(무소득 3회 → 칸·유닛 지정)
- 진단: 투입 직후 전 봇 승률 0%, 보스(웨이브 10)에서 전멸. Lv3 풀 진형이면 보스 격파 가능 → 병목은 "교체로 레벨이 사라짐"
- 가설→변경: agency 상태에서 Lv2+ 유닛은 다른 심볼로 교체되지 않음 (protectLevel=2). 골드/홀드 상향만으로는 0%, 이 규칙으로 greedy 0→17%
- 결과(scale 0.2, 비공식): 승률 random 0.022 / greedy 0.147 / optimal 0.183, run_minutes 중앙값 24.65(통과), early_death 0(통과), pressure band 통과. 미달: greedy·optimal 승률, dry_streak_p90 27, skill_winrate_delta 0.19, top_build_share 0.266, decision_spread 0.0096, PTR
- 다음: 공식 측정(scale 1). dry_streak(보호가 만든 무소득 스핀), optimal 봇이 홀드/잭팟을 못 살림 → 결정 의미 부여, optimal 승률 상향

## #1.2 | Phase 1 | 튜닝(봇 비용) | 채택
- 진단: optimal 봇 런당 ~115초 (홀드 변형 + 잭팟 54선택지 전부 롤아웃) → 공식 측정(300런) 불가능 수준 (Q-4)
- 가설: 선택지를 즉시 점수 상위 8개로 가지치기해도 optimal 승률은 유지되고 비용은 크게 준다
- 변경: src/bots/bots.ts — OptimalOptions.maxCandidates(기본 8), prune(): 전투 시작·무홀드 스핀은 유지, 나머지는 즉시 점수 상위만 롤아웃. 게임 규칙/평가기 무변경
- 결과: 런당 ~115s → ~70s (40런, 전체 387s, 300런 ≈ 50분 추정). 승률 .125(40런, n 작아 .183 과 통계적 구분 불가), 평균 도달 웨이브 20.65. test 50 pass, tsc 통과
- 다음: 공식 측정(scale 1), dry_streak(p90 27) 진단 — 보호가 만든 무소득 스핀 완화

## #1.3 | Phase 1 | 튜닝(봇) | 채택
- 진단: dry_streak p90 27 (목표 ≤4). 긴 무소득 구간은 대부분 런 후반(포화된 진형)에서 발생 (analysis/dry2.ts). protectLevel 3 은 dry 27→9 이지만 greedy 승률 .12→.04 로 악화 → 기각
- 가설: greedy 가 동점일 때 스핀(골드 소모)을 고르는 탓에 이득 없는 스핀을 계속한다. 동점이면 전투 시작을 선호하면 dry 가 줄고 승률은 유지된다
- 변경: src/bots/bots.ts greedyChoose 동점 우선순위(fight 먼저). 게임 규칙/평가기 무변경
- 결과(greedy 300런, 시드 777, 비공식): dry_streak p90 27→15, 승률 .120→.147, 평균 웨이브 20.38→20.40. test 50 pass / lint / build 통과
- 다음: 잔여 dry(15)는 최대 레벨 포화 때문 — 포화 이후 스핀에 의미를 주는 구조(오버플로 보상 등)는 규칙 변경이므로 별도 반복. 공식 측정(scale 1)도 아직

## #1.4 | Phase 1 | 튜닝 | 롤백 (3연속 기각 → greedy 승률 냉각)
- 진단: greedy 승률 .147 (목표 .20~.35). 기준선 greedy 300런 시드 777 = .147
- 가설 A: holdsPerWave 2→3 → .130 (기각)
- 가설 B: incomePerWave 3→4 → .140, 평균 웨이브 20.79 (기각, 승률 개선 없음)
- 가설 C: gaugeMax 3→2 → .140, 평균 웨이브 21.00 (기각)
- 결과: 전부 롤백, 코드 무변경. 파라미터 미세조정으로는 greedy 승률이 움직이지 않음 → 구조 변경 필요
- 다음: greedy 승률 5반복 냉각. 구조 가설(포화 오버플로 보상 등) 시도 또는 공식 측정(scale 1)

## #1.5 | Phase 1 | 튜닝(구조) | 롤백
- 진단: greedy 승률 .147 (목표 .20~.35), dry_streak p90 15 (목표 ≤4)
- 가설: 포화(최대 레벨) 중복 적중에 골드 +1 을 주면 포화 후 스핀이 의미를 갖고 승률이 오른다
- 변경(롤백됨): SpinResult.overflow 추가, agency 가 overflow 당 골드 지급
- 결과(greedy 300런 시드 777, 비공식): 승률 .147→.150 (노이즈), 평균 웨이브 20.40→20.57, dry p90 15→18 (악화) → 롤백
- 다음: 골드 보상은 스핀을 부추겨 dry 악화. 스핀 없이 전투로 넘어갈 유인(포화 시 전투 보너스 등) 또는 공식 측정(scale 1)

## #1.8 | Phase 1 | 튜닝(유닛 성장) | 조건부 채택
- 진단: greedy .137 (목표 .20~.35), optimal ~.13~.18 (목표 .6~.8). 적 스탯이 아닌 아군 레벨 성장 곡선(levelScale)이 냉각의 원인이라는 가설. 파라미터 튜닝(#1.4)과 달리 레벨 보호 규칙과 결합되는 노브
- 변경: base.ts levelScale 0.5→0.55 (0.6 도 시도). 도약꾼 테스트는 방패병 Lv7 이 도약 전에 처치해 깨져서 Lv1 로 수정 (테스트 의도 불변)
- 결과(시드 777, 300런, 비공식): levelScale 0.6 → random .083 / greedy .270 / optimal(40런) .325 (random 상한 .05 초과로 기각). 0.55 → random .053 / greedy .197 (기준선 greedy .137). test 50 pass / lint / build 통과
- 판정: greedy 가 크게 개선, random 은 상한 경계(.053) → 조건부 채택
- 다음: optimal 승률(목표 .6~.8) 은 여전히 큰 격차. random 상한 방어 + optimal 상향은 홀드/잭팟의 가치(결정 의미) 쪽 구조 변경 필요

## #1.9 | Phase 1 | 튜닝 | 롤백
- 진단: optimal(40런, 시드 777) @levelScale .55 = .200 (목표 .6~.8). 홀드 가치가 낮다는 가설
- 변경(롤백됨): holdsPerWave 2→3
- 결과: optimal .200→.125 (악화), random .050. 롤백
- 다음: optimal 격차(.2 vs .6)는 파라미터 노브로 움직이지 않음. 봇 롤아웃 품질/결정 의미 진단 필요

## #1.10 | Phase 1 | 튜닝(봇 예산) | 롤백
- 진단: optimal(40런, 시드 777) .200 ≈ greedy .197. 봇 탐색 예산 부족 가설
- 변경(코드 무변경, bot-params): depth 3→6 → .175 / rollouts 8→16 → .200 (avgWaves 21.13)
- 결과: 기준선(.200) 초과 못 함 → 롤백. 병목은 봇 예산이 아니라 게임 구조(결정의 영향력)
- 다음: 홀드/잭팟 ablation(analysis/)으로 결정 영향력 확인 후 구조 변경

## #1.11 | Phase 1 | 튜닝 | 롤백
- 진단: dry_streak p90 11 (목표 ≤4), greedy .197 / random .053 경계
- 가설: 첫 스핀 생략 조건 Lv4+ → Lv3+ 로 낮추면 dry 가 줄고 승률은 유지된다
- 변경(롤백됨): src/systems/agency.ts 포화 임계 4→3
- 결과(시드 777, 300런): dry p90 11→10, greedy .197→.193, random .053→.067 (상한 .05 초과) → 롤백
- 다음: 임계 조정은 효과 미미. 홀드/잭팟 ablation 으로 결정 영향력 진단 필요

## #1.12 | Phase 1 | 진단(ablation) | 롤백(코드 무변경)
- 진단: 결정 영향력 확인용 ablation (greedy 300런, 시드 777, 비공식). 기준선 greedy .197 / dry p90 11
- 가설: 홀드·잭팟이 승률에 기여한다
- 변경(롤백됨): holdsPerWave 2→0 / gaugeMax 3→99(잭팟 끔)
- 결과: 홀드 끔 → .220, dry p90 9 (오히려 개선) / 잭팟 끔 → .190, dry p90 13. 홀드는 승률 기여 없음, 잭팟 ≈ +.007(노이즈)
- 판정: 홀드/잭팟이 결정으로서 무의미 → W-1(optimal 격차)의 원인. 파라미터가 아니라 홀드가 유의미해지는 구조 필요 (protectLevel 이 홀드 가치를 먹을 가능성)
- 다음: protectLevel 2→1 + 홀드 조합 가설(한 변경), 공식 측정(scale 1)

## #1.13 | Phase 1 | 튜닝(구조) | 채택
- 진단: 홀드가 승률에 기여 없음(#1.12). protectLevel 2 가 홀드로 지킬 가치를 먹는다는 가설. optimal .200 / greedy .197 / random .053
- 가설: protectLevel 2→1 이면 레벨 보호가 줄어 홀드·교체 결정이 의미를 갖고 optimal 이 오른다
- 변경: src/systems/agency.ts protectLevel 2→1
- 결과(시드 777, 비공식): greedy .197→.220(밴드 진입), random .053→.023(밴드 내), optimal(40런) .200→.300, dry p90 11 유지. test 50 pass / lint / build 통과
- 다음: optimal 격차(.3 vs .6) 지속 개선 — protectLevel 0(보호 해제) 또는 홀드 가치 구조, dry p90 진단, 공식 측정(scale 1)
- 참고: protectLevel 1 은 사실상 "배치된 유닛은 절대 교체되지 않음"(레벨≥1). protectLevel 0 은 동일 동작이라 무의미

## #1.14 | Phase 1 | 튜닝 | 롤백
- 진단: optimal .300 (목표 .6~.8). 홀드가 이제 의미를 가지므로 홀드 횟수 증가가 효과를 낸다는 가설
- 변경(롤백됨): holdsPerWave 2→3
- 결과(시드 777): greedy .220→.230, random .023→.030, optimal(40런) .300→.250 → optimal 개선 없음, 롤백
- 다음: 홀드 횟수 노브는 무효. 교체 불가 규칙 하에서 결정 영향력(잭팟 지정, 홀드 선택) 진단 / dry p90 11 진단

## #1.15 | Phase 1 | 튜닝 | 롤백
- 진단: dry_streak p90 11 (목표 ≤4). 긴 무소득 구간은 전부 런 후반(포화 후)에 몰림. greedy 는 기대 이득>0 이면 계속 스핀
- 가설: extraSpins 3→2 로 후반 스핀 수를 줄이면 dry p90 이 줄고 승률은 유지된다
- 변경(롤백됨): src/systems/agency.ts extraSpins 3→2
- 결과(시드 777, 300런): greedy .220→.203, dry p90 11→10, random .023→.027. 개선 미미, greedy 밴드 하한 경계 → 롤백
- 다음: extraSpins 1 시도

## #1.16 | Phase 1 | 튜닝 | 롤백
- 진단: #1.15 에서 dry 가 거의 안 움직임
- 가설: extraSpins 3→1 이면 dry p90 이 크게 준다
- 변경(롤백됨): extraSpins 3→1
- 결과: dry p90 11→7 로 줄었으나 greedy .220→.160 (밴드 .20 미만 이탈), avgWaves 21.6→17.7 → 롤백
- 판정: dry 는 스핀 수 노브로는 승률과 맞교환. 원인은 포화 후 불일치 심볼이 보호 유닛 위에서 무효가 되는 구조. dry p90 2회 연속 기각 → 1회 더 기각 시 냉각
- 다음: 포화 후 스핀이 의미를 갖는 구조 가설 1개 (아군 전력 상승이므로 random 상한 .05 확인)

## #1.17 | Phase 1 | 진단+튜닝 | 롤백
- 진단(공식 측정, 시드 20261202): random .039 / greedy .241 / optimal(300) .260 / dry p90 11 / decision_spread.meaningless .0049(목표 ≥.02) / top_build_share .359 / skill delta .124 / power_threat 0. 하드조건 전부 통과
- 가설: gaugeMax 3→2 로 잭팟을 자주 주면 잭팟 지정이 의미 있는 결정이 되어 optimal 이 오른다
- 변경(롤백됨): agency.ts gaugeMax 3→2
- 결과(시드 777): random .023→.017, greedy .220→.233, optimal(40) .300→.275 → optimal 개선 없음, 롤백
- 다음: 파라미터 노브는 소진. protectLevel=1(교체 불가)이 결정 여지를 없앰 — 교체/이동을 결정으로 만드는 구조 변경 필요, 아니면 W-1 유지

## #1.18 | Phase 1 | 튜닝(구조) | 채택
- 진단: 파라미터 노브 소진(#1.10~1.17). protectLevel=1 로 배치 유닛이 교체 불가라 결정 여지 부족, optimal .30 (목표 .6~.8)
- 가설: 웨이브당 1회 칸 맞바꾸기(swap, 첫 스핀 이후)를 결정으로 추가하면 optimal 이 오르고 skill gap 이 커진다
- 변경: src/systems/agency.ts swapsPerWave=1, 'swap' 행동 (agency 시스템 내부, flag sys.agency)
- 결과(시드 777, 비공식): optimal(40) .300→.625(밴드 진입), greedy .220→.423(상한 .35 초과), random .023→.007. test 50 pass / lint / build 통과
- 판정: optimal 밴드 진입 + random 유지, greedy 상한 초과는 다음 반복 대상. 채택
- 다음: greedy .423 을 .35 이하로(단, optimal 유지) — swap 비용(골드) 가설. 공식 측정(scale 1)은 시간상 다음 배치

## #1.19 | Phase 1 | 튜닝 | 롤백
- 진단: swap 채택 후 greedy .423 (상한 .35 초과)
- 가설: swap 에 골드 비용을 붙이면 greedy 가 swap 을 덜 써서 .35 이하로 내려간다
- 변경(롤백됨): agency.ts swapCost 1, 재시도 2
- 결과(시드 777): cost1 greedy .407 / random .010 / optimal(40) .650; cost2 greedy .417. 골드 비용은 greedy 에 영향 거의 없음 → 롤백
- 다음: swap 비용 노브 소진. swap 횟수 제한(격웨이브) 또는 swap 가능 조건(Lv) 가설

## #1.20 | Phase 1 | 튜닝 | 롤백
- 진단: swap 채택 후 greedy .423 (상한 .35 초과)
- 가설: swap 을 격웨이브(짝수 웨이브만)로 제한하면 greedy 가 .35 이하로 내려간다
- 변경(롤백됨): agency.ts swap 가능 조건에 `s.wave % 2 === 0`
- 결과(시드 777, 300런): greedy .423→.433 (개선 없음) → 롤백
- 판정: swap 빈도/비용 노브는 greedy 에 무효 (#1.19~1.20). swap 자체 구조(이동 제약)로 접근 필요
- 다음: swap 을 인접 칸 한정으로 제한 (한 변경)

## #1.21 | Phase 1 | 튜닝(구조) | 채택
- 진단: swap 채택 후 greedy .423 (상한 .35 초과), 빈도/비용 노브 무효(#1.19~1.20)
- 가설: swap 을 상하좌우 인접 칸 한정으로 제한하면 greedy 가 내려가고 optimal 은 유지된다
- 변경: agency.ts swap 후보/검증을 인접 칸(가로·세로)으로 제한
- 결과(시드 777): greedy(300) .423→.363, random(300) .033, optimal(40) .675 (밴드 내). test 50 pass / lint / build 통과
- 판정: greedy 가 상한(.35)에 근접, optimal 밴드 유지 → 채택
- 다음: greedy .363→.35 이하 가설 1개 (공식 측정 scale 1 재측정 포함)

## #1.22 | Phase 1 | 튜닝 | 롤백
- 진단: greedy .363 (상한 .35 초과), optimal .675 (밴드 내)
- 가설: swap 을 가로 인접 칸으로만 제한하면 greedy 가 .35 이하로 내려가고 optimal 은 유지된다
- 변경(롤백됨): agency.ts swap 후보/검증을 가로 인접만 허용
- 결과(시드 777): greedy(300) .363→.333, random .017, optimal(40) .675→.450 (하한 .6 미달) → optimal 악화로 롤백
- 판정: swap 제약 강화는 greedy 와 optimal 을 함께 내림. 인접 제약 노브는 소진. 다음은 optimal 만 활용 가능한 정보/결정(잭팟 지정 등) 쪽 구조 가설

## #1.23 | Phase 1 | 측정 | 채택(기록)
- 진단: swap(인접) 채택 후 공식 측정 미실시
- 가설: 없음 (코드 변경 없음, 기준선 재측정)
- 결과: 하드 PASS, target 5 pass / 6 fail. random .019, greedy .420(상한 초과), optimal .623(밴드 진입, W-1 해소), run_minutes 25.9. 실패: greedy, power_threat_ratio, skill_winrate_delta .175, top_build_share .316, dry_streak p90 12, decision_spread .0049
- 다음: 압박 단계(적 행동 추가) 또는 dry_streak/decision_spread 구조 가설 1개

## #1.24 | Phase 1 | 압박 | 채택
- 진단: 압박 단계 — optimal .675(시드 777) > pressure [.1,.3], greedy .363 (상한 .35 초과)
- 가설: 같은 레인 아군에게 방벽(피해 흡수)을 주는 적 행동을 추가하면 optimal 승률이 내려가고 스탯 배수는 건드리지 않는다
- 변경: 적 '방벽병'(warder, minWave 5, cost 2) + EnemyEntity.shield + damageEnemy 흡수 (core/battle.ts, types.ts, content/base.ts)
- 결과(시드 777): random .033→.023, greedy(300) .363→.297 (밴드 진입), optimal(40) .675→.600 (밴드 하한 경계). test 50 pass / lint / tsc 통과
- 판정: greedy 밴드 진입 + optimal 압박 방향 + random 유지 → 채택. optimal 이 .6 하한에 닿아 더 내리면 target 이탈
- 다음: 공식 재측정(다음 배치) 후 optimal 이 .6 아래면 튜닝(방벽량 하향), 아니면 압박 추가 행동 검토

## #1.25 | Phase 1 | 측정 | 채택(기록)
- 진단: 방벽병(#1.24) 후 공식 측정 미실시
- 가설: 없음 (코드 변경 없음, 기준선 재측정)
- 결과: 하드 PASS, target 5 pass / 6 fail. random .013, greedy .382(상한 초과), optimal .610(하한 경계, 통과), run_minutes 26.3. 실패: greedy, power_threat_ratio, skill_winrate_delta .176, top_build_share .361, dry_streak p90 12, decision_spread .0051
- 판정: optimal 이 하한(.6)에 .01 차라 아군 약화/압박 강화 변경은 위험. 비공식 777 시드의 greedy(.297)는 공식(.382)보다 낮게 나옴(시드 편향)
- 다음: dry_streak / decision_spread 구조 가설 1개 (optimal 을 .6 밑으로 내리지 않는 변경만)

## #1.26 | Phase 1 | 튜닝(구조) | 롤백
- 진단: dry_streak p90 12 (목표 ≤4). 무소득 연속은 후반 포화 보드에서 매칭 실패가 이어질 때 발생
- 가설: 무소득 스핀 3연속이면 다음 스핀에서 굴린 릴 하나를 진형 유닛과 일치하는 스톱으로 보정(결정론, RNG 소비 불변)하면 dry_streak p90 이 ≤4 로 내려간다
- 변경(롤백됨): core/slot.ts assistStops + SpinContext.assist + agency.ts assistAfterDry=3 / dry 카운터
- 결과: greedy(300, 777) dry p90 12→3 (목표 달성), greedy .297→.280, random .013. optimal 시드 777(40) .600→.575, 시드 4242(80) 기준선 .600→.563 → 하한 .6 미달. test/lint 통과
- 판정: 기존 통과 항목(optimal 밴드) 악화 → 롤백
- 다음: 보정 강도를 낮추거나(5연속) optimal 을 올리는 별도 변경과 한 쌍으로 시도

## #1.27 | Phase 1 | 튜닝(구조) | 롤백
- 진단: dry_streak p90 12 (목표 ≤4), optimal 이 하한 경계
- 가설: 무소득 5연속 후 릴 보정(#1.26 의 3연속보다 약하게)이면 dry 가 줄고 optimal 하한은 유지된다
- 변경(롤백됨): slot.ts assistStops + agency.ts assistAfterDry=5
- 결과: greedy(300,777) .297→.290, optimal(40,777) .600→.625, 그러나 optimal(80,4242) .600→.538 (하한 미달). 시드 간 불일치
- 판정: 기존 통과 항목(optimal 밴드) 악화 → 롤백. assist 계열 2회 기각(#1.26, #1.27)
- 다음: 릴 스트립 구성(blank 비율) 가설 또는 decision_spread 가설

## #1.28 | Phase 1 | 튜닝(구조) | 롤백
- 진단: dry_streak p90 12 (목표 ≤4), assist 계열 2회 기각(#1.26~1.27)
- 가설: 릴0 스트립의 blank 1칸을 유닛(shield)으로 바꾸면 무소득이 줄어 dry 가 내려간다
- 변경(롤백됨): content/base.ts reels[0] blank→shield 1칸
- 결과(시드 777): greedy(300) .297→.323, optimal(40) .600→.550 (하한 .6 미달) → 롤백
- 판정: optimal 밴드 악화 → 롤백. dry 계열 3회 연속 기각 → dry_streak 냉각(5반복 진단 제외)
- 다음: decision_spread 가설 또는 optimal 을 올리는 별도 변경

## #1.29 | Phase 1 | 튜닝(구조) | 롤백
- 진단: decision_spread 중앙값 .005 (목표 ≥.02), optimal 이 하한 경계. 홀드가 더 중요한 결정이 되면 spread 와 optimal 이 함께 오를 것이라 판단
- 가설: holdsPerWave 2→3 이면 optimal 승률과 결정 간 차이가 커진다
- 변경(롤백됨): systems/agency.ts holdsPerWave 3 (+ tests/agency.test.ts 가 AGENCY_PARAMS 참조하도록)
- 결과: 시드 777 optimal(40) .600→.625, greedy(300) .297→.340(밴드 내, 상한 근접). 시드 4242 optimal(80) .600→.525 (하한 .6 미달)
- 판정: 시드 간 불일치, 4242 에서 밴드 이탈 → 롤백. 비공식 측정의 시드 편차가 하한 마진보다 큼
- 다음: 시드 2개 이상 일치할 때만 채택. 압박 완화(방벽량 하향 등)로 optimal 마진 확보 검토

## #1.30 | Phase 1 | 튜닝(수치 -10%) | 채택
- 진단: optimal 이 하한(.6) 경계(Q-19), 시드 편차가 마진보다 큼
- 가설: 방벽병 shieldAmount 20→18(-10%, 허용 범위)이면 optimal 마진이 늘고 greedy 는 밴드 안에 머문다
- 변경: content/base.ts warder shieldAmount 18
- 결과: optimal 777(40) .600→.575, 4242(80) .600→.650, 합산(120) .600→.625. greedy 777(300) .297→.303. test/lint 통과
- 판정: 합산 개선 + 다른 항목 유지 → 채택 (시드 간 부호는 갈림, 공식 재측정 필요)
- 다음: 공식 재측정은 다음 배치 1회. 이후 decision_spread 가설

## #1.31 | Phase 1 | 측정 | 채택(유지)
- 진단: #1.30 방벽량 18 의 공식 재측정(시드 20261202, scale 1)
- 결과: random .014 O / greedy .394 X(상한 .35 초과) / optimal .633 O / run_minutes_median 26.09 O. 하드 조건 전부 통과. 나머지 실패 항목은 #1.25 와 유사(dry p90 12, spread .005, top_build .421, skill_delta .173)
- 판정: #1.30 유지. greedy 가 상한을 넘어 다음은 greedy 만 누르는 행동/정보 조정(스탯 상향 금지)
- 다음: greedy 상한 초과 가설(초보 대리가 무시하는 적 행동 압박), optimal 마진(.633) 악화 금지

## #1.32 | Phase 1 | 압박 | 롤백
- 진단: greedy .380(공식 시드 300런, 상한 .35 초과), optimal .675(80런)
- 가설: 방벽병 shieldEvery 60→54(-10%)면 방벽 빈도가 올라 greedy 가 밴드 쪽으로 내려간다
- 변경(롤백됨): content/base.ts warder shieldEvery 54
- 결과: greedy 20261202(300) .380→.370, 777(300) .303→.293. 효과 -.01 로 상한(.35)에 못 미침. optimal 은 측정 비용(80런 약 8분) 대비 이득 없어 생략
- 판정: 효과 미미 + optimal 마진 악화 위험 → 롤백
- 다음: 수치 미세조정은 한계. greedy 가 못 다루는 새 적 행동(후열 저격, 레인 이동 등)을 PROPOSALS 에 올리고 로드맵 순서 확인

## #1.33 | Phase 1 | 압박(새 적 행동) | 롤백
- 진단: greedy .380(공식 시드 300런, 상한 .35 초과), 수치 미세조정 한계(#1.32)
- 가설: 차단 무시 저격 적(sniper: 사거리 40, 같은 레인 최저 체력 유닛 사격)을 추가하면 greedy 가 밴드로 내려간다
- 변경(롤백됨): types.ts 'sniper' / battle.ts sniperShoot / content sniper(hp28 atk7 cd45 minWave6 cost2)
- 결과: greedy 20261202(300) .380→.277, 777(300) .303→.227 (밴드 진입). 그러나 optimal 20261202(80) .675→.475 (하한 .6 미달)
- 판정: optimal 밴드 이탈 → 롤백. 방향은 맞고 강도 과다 (optimal -.20, greedy -.10)
- 다음: 더 약한 sniper (atk 4, minWave 8) 로 재시도

## #1.34 | Phase 1 | 압박(새 적 행동) | 롤백
- 진단: #1.33 sniper 는 optimal 을 greedy 보다 2배 더 누름 (강도 과다)
- 가설: sniper 를 atk 4, minWave 8 로 약화하면 optimal .6 이상을 유지하면서 greedy 가 내려간다
- 변경(롤백됨): sniper atk 7→4, minWave 6→8
- 결과: greedy 20261202(300) .380→.377 (효과 거의 없음), optimal(80) .675→.588 (하한 미달)
- 판정: greedy 는 안 내려가고 optimal 만 하한 아래 → 롤백. 저격은 optimal 만 누르는 방향으로 판단, 이 계열 2회 기각
- 다음: 후열 저격 계열은 중단. greedy 만 누를 다른 축(예: 홀드/정보 의존 행동, 레인 이동) 탐색. 측정 비용(optimal 80런 약 9분)이 커서 배치당 반복 수 제한

## #1.35 | Phase 1 | 막힘 처리 | 기록만
- 진단: greedy 상한 초과 3연속 기각(#1.32~34) → LOOP.md 6장에 따라 냉각 등록(Q-23)
- 변경: 없음 (코드 변경 없음). dry_streak 은 gain 정의/보드 포화 진단이 먼저 필요
- 다음: analysis/ 에 dry_streak 원인 분해(교체-only 스핀 비율, 보드 포화 시점) 보조 측정 후 1변경

## #1.36 | Phase 1 | 진단(보조 측정) | 기록만
- 진단: dry_streak p90 12 (목표 ≤4). #1.35 가설 "교체-only 스핀이 gain=false 로 집계"를 검증
- 변경: analysis/drycause.ts 추가 (게임 코드 무변경). greedy 40런, 시드 20261202
- 결과: 총 스핀 2305 중 gain 1293, 무소득 1012. 그중 교체-only 0, 완전 무변화 1012 (이 중 1009 가 보드 가득 찬 상태)
- 판정: 가설 기각. 원인은 gain 정의가 아니라 보드 포화 — 칸이 다 차면 같은 유닛이 안 겹치는 스핀은 아무 변화가 없음. gain 정의 변경(지표 눈속임)은 하지 않음
- 다음: 포화 후 스핀에 의미를 주는 구조 변경 1개. optimal .633 악화 금지, 측정 비용(80런 약 9분) 때문에 다음 배치에서 진행

## #1.37 | Phase 1 | 튜닝(구조) | 롤백
- 진단: 보드 포화 후 스핀이 무의미(#1.36)
- 가설: protectLevel 1→2 (Lv1 유닛 교체 가능)면 포화 후 스핀이 결정이 되고 greedy 상한 초과도 해소된다
- 변경(롤백됨): systems/agency.ts protectLevel 2
- 결과: greedy 20261202(300) .380→.233 (밴드 진입), optimal 20261202(80) .675→.450 (하한 .6 미달)
- 판정: optimal 밴드 이탈 → 롤백
- 다음: optimal 마진 확보(아군 측 구조 변경) 후 재시도

## #1.38 | Phase 1 | 튜닝(구조) | 롤백
- 진단: optimal 마진이 얇아 압박 계열 변경이 하한(.6)을 깸 (#1.37)
- 가설: swapsPerWave 1→2 면 재배치 결정이 늘어 optimal 승률이 오른다
- 변경(롤백됨): systems/agency.ts swapsPerWave 2
- 결과: optimal 20261202(80) .675→.662 (오히려 하락, 노이즈 범위). greedy 는 생략
- 판정: 개선 없음 → 롤백
- 다음: swap 횟수 축은 효과 없음. 다른 아군 측 축(홀드 수, 스핀 수, 유닛 성장) 중 1개. 측정 비용(80런 약 11분) 때문에 배치당 반복 수 제한

## #1.39 | Phase 1 | 튜닝(구조) | 롤백
- 진단: optimal 마진 확보용 아군 측 축 탐색 (#1.38 후속)
- 가설: holdsPerWave 2→3 이면 홀드 결정이 늘어 optimal 승률이 오른다
- 변경(롤백됨): systems/agency.ts holdsPerWave 3
- 결과: optimal 20261202(80) .675→.675 (동일), avgWaves 28.38→29.07
- 판정: 승률 개선 없음 → 롤백. 아군 축(swap 횟수, 홀드 수) 2연속 무효
- 다음: 스핀 수/유닛 성장 축 1개. 측정 비용 때문에 이번 배치는 1반복만 수행

## #1.40 | Phase 1 | 정합성 수정 | 채택
- 진단: #1.39 "ROLLBACK" 커밋(ff8b3f1)에 holdsPerWave 3 이 코드로 같이 커밋되어, 문서는 롤백인데 코드는 3 이었음 (롤백 누락)
- 변경: systems/agency.ts holdsPerWave 3→2 (실제 롤백). 테스트 50/50 통과
- 판정: 코드를 기록된 공식 상태(#1.31 기준)로 복구. 메트릭 영향 없음(공식 수치는 holds 2 기준)
- 다음: 롤백 시 `git restore` 로 코드가 실제로 되돌아갔는지 커밋 전 diff 확인. 스핀 수/유닛 성장 축은 측정 비용(80런 약 10분) 때문에 다음 배치

## #1.41 | Phase 1 | 튜닝(구조) | 롤백
- 진단: optimal 마진 확보용 아군 축 탐색 (#1.38~39 후속, 스핀 수 축)
- 가설: extraSpins 3→4 면 optimal 승률이 오른다
- 변경(롤백됨): systems/agency.ts extraSpins 4
- 결과: optimal 20261202(80) .675→.613 (악화), avgWaves 28.26
- 판정: 개선 없음(오히려 하락) → 롤백. 아군 축 3연속 무효(swap/hold/spin)
- 다음: 유닛 성장 축 1개 (측정 비용 약 9분/80런 → 배치당 1~2반복)

## #1.42 | Phase 1 | 튜닝(유닛 성장) | 롤백
- 진단: optimal 마진 확보용 유닛 성장 축 (#1.41 후속)
- 가설: levelScale 0.55→0.60 (+9%, ±10% 이내) 이면 optimal 승률이 오른다
- 변경(롤백됨): content/base.ts levelScale 0.6
- 결과: optimal 20261202(80) .675→.750, 그러나 greedy(300) .394→.477 (상한에서 더 멀어짐), random(300) .014→.050 (상한 경계, 악화)
- 판정: 통과 항목(random) 악화 + greedy 악화 → 롤백. 전 봇 일괄 상승이라 skill_gap 개선 없음
- 다음: 전체 버프는 봇 구분 없이 오름. 숙련 결정의 가치를 키우는 구조 변경 필요. 측정 비용 큼(optimal 80런 약 8.5분)

## #1.43 | Phase 1 | 튜닝(구조) | 롤백
- 진단: 아군 축 탐색 (#1.41 반대 방향)
- 가설: extraSpins 3→2 면 스핀 결정의 가치가 커져 optimal 마진이 늘고 greedy 는 내려간다
- 변경(롤백됨): systems/agency.ts extraSpins 2
- 결과: greedy 20261202(300) .394→.397, optimal 20261202(80) .675→.675 (avgWaves 28.56). 변화 없음
- 판정: 개선 없음 → 롤백 (코드 diff 비어 있음 확인)
- 다음: 아군 수치 축 5연속 무효(swap/hold/spin 3↑·2↓/성장). 같은 문제 3회 연속 기각 → 해당 메트릭(optimal 마진/greedy 상한) 냉각. 다음 배치는 다른 우선순위 항목(dry_streak 보드 포화 후 스핀 의미, Q-24)을 구조 변경으로 시도

## #1.44 | Phase 1 | 튜닝(구조) | 롤백
- 진단: dry_streak(Q-24 보드 포화) — 무소득 스핀에 의미를 주는 쪽으로 이동 (#1.43 냉각 결정)
- 가설: gaugeMax 3→2 면 잭팟이 더 자주 터져 포화 후 스핀에 가치가 생기고 숙련 선택이 늘어 skill_gap 이 커진다
- 변경(롤백됨): systems/agency.ts gaugeMax 2
- 결과: random(300) .014→.007, greedy(300) .394→.383, optimal(80) .675→.637. skill_gap .281→.254 (악화)
- 판정: skill_gap 악화, optimal 하락 → 롤백 (코드 diff 비어 있음 확인)
- 다음: 파라미터 축은 모두 무효. 구조 변경(보드 포화 후 스핀 대체 행동)이 필요하나 측정 비용(optimal 80런 9~10분) 때문에 다음 배치로

## #1.45 | Phase 1 | 튜닝(구조) | 롤백
- 진단: dry_streak(Q-24 보드 포화) — 보호로 막힌 심볼이 아무 가치가 없음
- 가설: 막힌 심볼 1개당 +1골드(salvage)면 포화 후 스핀이 경제적 의미를 갖고 dry_streak/skill_gap 이 개선된다
- 변경(롤백됨): core SpinResult.absorbed 추가, agency salvageGold 1
- 결과: greedy 20261202(300) .394→.400 (변화 없음), 단위 테스트 1건 실패(결과 변경에 따른 기대값). optimal 은 이득 없어 생략
- 판정: 개선 없음 → 롤백 (git status 깨끗함 확인)
- 다음: 골드 경제 축도 무효. 포화 자체를 늦추는 구조(예: 유닛 레벨 상한/슬롯 심볼 풀 구성) 검토. 측정 비용 때문에 이번 배치는 1반복만 수행

## #1.46 | Phase 1 | 튜닝(구조) | 롤백
- 진단: dry_streak/greedy 상한 — 보드 포화로 스핀이 무의미 (Q-24)
- 가설: protectLevel 1→2 면 Lv1 칸이 교체 가능해져 포화가 늦어지고 greedy 가 상한 쪽으로 내려간다
- 변경(롤백됨): systems/agency.ts protectLevel 2
- 결과: random(300) .014→.007, greedy(300) .394→.233 (밴드 진입), optimal(80) .675→.450 (밴드 .6 아래로 이탈), skill_gap .281→.217 (악화)
- 판정: 통과 중이던 optimal 악화 + skill_gap 악화 → 롤백 (git status 깨끗함)
- 다음: 포화 지연은 봇 전체를 깎지만 optimal 이 더 크게 깎임. 이 축(교체 허용)은 기각. 다음 배치에서 다른 구조 검토

## #1.47 | Phase 1→2 | 막힘 처리 + 투입(S3_synergy v1) | 조건부 채택(flag 기본 off)
- 진단: S2 redesign 3회 한도 초과, greedy 냉각 2회 → W-2 보류 등록, Q-33 으로 Phase 1 조건부 채택 후 로드맵 다음 S3 진행
- 변경: core UnitEntity.fx 훅(stunEvery/pierce) 추가, systems/synergy.ts (인간 인접 방패병 기절 주기 3→2, 같은 줄 엘프 2기 궁수 관통). 테스트 53/53 (flag off 해시 동일 포함)
- 결과(sys.synergy on, 시드 20261202): greedy(300) .394→.427, optimal(80) .675→.700. 평가기 전체 실행은 10분 제한에 걸려 중단되어 미측정
- 판정: greedy 가 W-2 악화 금지선(.394)을 넘음 + skill_gap 개선 없음 → 기본 flag on 기각. 코드는 flag off 로 유지 (off 시 결과 동일, 로드맵 S3 기반)
- 다음: 시너지를 greedy 가 못 쓰고 optimal 만 쓰는 배치 의존형(라인 전체 조건 등)으로 재설계 (redesign 2/3). 측정은 sim 봇별 개별 실행

## #1.48 | Phase 2 | 투입(S3 재설계 2/3) | 롤백
- 진단: v1 은 greedy 를 올림(.427). 우연히 맞기 어려운 엄격 조건이면 greedy 이득이 줄 것이라는 가설
- 변경(롤백됨): 기절 단축은 인접 인간 2기 이상, 관통은 좌우 인접 엘프 필요
- 결과: greedy(300) .394→.417 (v1 .427 보다 소폭 낮을 뿐 금지선 초과). optimal 은 greedy 실패로 생략
- 판정: W-2 악화 금지선 위반 → 롤백 (v1 코드 flag off 유지)
- 다음: 두 효과 모두 greedy 에도 이득 → 효과 종류가 문제. 아군 이득이 아닌 '선택 비용형' 시너지(예: 유닛 간 trade-off) 또는 통과 항목이 아닌 build_entropy 중심 평가로 전환 검토

## #1.49 | Phase 2 | 투입(S3 재설계 3/3) | 롤백 → v1 조건부 채택(flag off)
- 진단: 두 효과 모두 greedy 에도 이득. 선택 비용형(trade-off) 가설: 시너지 효과를 받는 유닛은 쿨다운 +1
- 변경(롤백됨): core battle guard/shoot 쿨다운에 fx.cdAdd 추가, synergy cdPenalty 1
- 결과: greedy(300, sys.synergy on) .394→.410 (W-2 금지선 초과). optimal 은 생략
- 판정: 롤백 (작업 트리 깨끗). 재설계 3/3 소진 → LOOP 6장에 따라 synergy 는 flag off 로 조건부 채택하고 S4 로 진행
- 다음: S4_rule_items 투입 시작

## #1.50 | Phase 3 | 투입(S4_rule_items v1) | 조건부(flag 기본 off)
- 진단: 로드맵 다음 시스템 S4. 규칙 변경형 아이템(와일드 칸, 여분 스핀)과 행동 변경형(관통 사격, 압박 방패), 상점 + 슬롯 2개 제한, 스탯 아이템 0%
- 변경: core 라인 판정에 wild 칸 지원(SpinContext.wild, findLines/applySpin 선택 인자, 기본 동작 불변), content/items.ts, systems/items.ts(buy 행동, 코인 자체 보유), 테스트 4건 추가 (57/57, flag off 해시 동일 포함)
- 결과(sys.items on, 시드 20261202, 300런): greedy .394→.473, random .014→.073 (상한 .05 초과). optimal 은 greedy 악화로 생략
- 판정: 기본 flag on 기각 (greedy/random 밴드 악화). 코드는 flag off 유지
- 다음: 아이템 효과가 전 봇 전력을 올림. 효과를 선택 의존형으로 재설계(redesign 2/3): 아이템 가격 인상/단일 슬롯 또는 정체성 간 trade-off 아이템

## #1.51 | Phase 3 | 투입(S4 재설계 2/3) | 롤백
- 가설: 아이템 슬롯 2→1 이면 전력 상승이 줄고 선택 비용이 생긴다
- 결과(300런, sys.items): greedy .473→.437, random .073→.037 (random 밴드 진입, greedy 는 금지선 .394 초과)
- 판정: greedy 악화 금지선 위반 → 롤백

## #1.52 | Phase 3 | 투입(S4 재설계 3/3) | 롤백 → v1 조건부 채택(flag off)
- 가설: 전 봇 공통 이득인 extra_spin 제거 시 greedy 이득이 줄어든다
- 결과(300런, sys.items, 슬롯 2): greedy .460, random .040
- 판정: greedy 금지선 초과 → 롤백. 재설계 3/3 소진 → LOOP 6장에 따라 v1 을 flag off 로 조건부 채택하고 S5 로 진행
- 다음: S5_evolution 투입 (flag sys.evolution)

## #1.53 | Phase 4 | 투입(S5_evolution v1 + 튜닝 3회) | 조건부 채택(flag off)
- 변경: systems/evolution.ts (Lv4 칸 2갈래 전직 행동 evolve, 분기별 fx: stunEvery/pierce/cdAdd trade-off), core battle 쿨다운에 fx.cdAdd 반영(기본 불변), 테스트 2건 (59/59, flag off 해시 동일 포함)
- 측정(sys.evolution on, 시드 20261202): minLevel3 greedy .497 → minLevel4 .483 → 무료 버프 축소 .417 → 강화 분기 쿨다운 비용 증가 .383 (최종)
- 최종: greedy(300) .383, random(300) .010, optimal(80) .625 → skill_gap .242 (기준 .281 보다 악화)
- 판정: greedy 는 금지선 내이나 skill_gap 악화 → 기본 on 기각. flag off 조건부 채택. 보스 예고/약점 연동은 미구현(PROPOSALS)
- 다음: S6_meta 투입

## #1.54 | Phase 5 | 투입(S6_meta v1) | 조건부 채택(flag off)
- 변경: systems/meta.ts (flag sys.meta, 메타 단계는 flag meta.1/meta.2). 해금은 시작 서약 선택지뿐: guard_vow(L1), archer_vow(L2), 행동 변경 + 쿨다운 +8 trade-off, 스탯 상승 없음. 테스트 3건 추가, evolution 테스트 기대값(cdAdd 12) 정정 → 62/62
- 측정(시드 20261202): 메타0 greedy .394 / 메타1 greedy .327 / 메타2 greedy .350, random .013, optimal(80) .675
- 판정: greedy 단계 편차 최대 .067(±.06 경계), optimal 불변 → 기본 on 보류, flag off 조건부 채택. 로드맵 S1~S6 투입 완료
- 다음: difficulty_modes/endless 또는 LOOP 7장 자율 확장

## #1.55 | Phase 5 | 투입(endless v1) | 채택(flag mode.endless, 기본 off)
- 변경: core 훅 continueAfterFinal + spinLimit 하한 1, systems/endless.ts (최종 보스 후 이어가기, 3웨이브마다 스핀 -1 = 규칙 변경형, 수치 배수 없음, 최대 +30웨이브). 테스트 3건 (65/65, flag off 해시 동일 포함)
- 측정(greedy 100런, 시드 20261202, mode.endless): 승리 판정 없음(엔드리스), 평균 도달 웨이브 27.58, 크래시 0
- 판정: 공식 메트릭 영향 없음(기본 off) → 채택. difficulty_modes 는 다음 배치
- 다음: difficulty_modes (심볼 금지/홀드 제한/적 신규 행동 중 규칙 변경형)

## #1.56 | Phase 5 | 투입(difficulty_modes v1) | 채택(flag mode.hard, 기본 off)
- 변경: systems/hardmode.ts (홀드는 한 스핀에 최대 1릴 = 규칙 변경형, 수치 배수 없음), 테스트 2건 (67/67, flag off 해시 동일 포함)
- 측정(greedy 100런, 시드 20261202, mode.hard): win .440 (기준 .394 보다 높음 — 봇이 다중 홀드를 거의 쓰지 않거나 sim 의 flag 병합 방식 영향 가능, 미확인)
- 판정: 기본 off 라 공식 메트릭 영향 없음 → 채택. 난이도 효과 검증은 미완 (고난이도로서 기능 못 할 수 있음)
- 다음: mode.hard 효과 검증/강화 (적 신규 행동형 규칙 검토), 이후 LOOP 7장 자율 확장

## #1.57 | Phase 5 | 튜닝 | 채택(flag mode.hard, 기본 off)
- 진단: mode.hard(홀드 최대 1릴)가 greedy 에 효과 없음(.380→.373, 300런)
- 가설: 홀드를 아예 금지하면 홀드 활용 능력(숙련도)에 비례해 난이도가 오른다
- 변경: systems/hardmode.ts HARD_MAX_HOLD_REELS 1→0 (규칙 변경형, 수치 배수 없음), 테스트 갱신 (67/67)
- 결과(시드 20261202): greedy(300) .380→.373, optimal(60) .733→.667. 숙련자 대상 난이도로 작동
- 다음: LOOP 7장 자율 확장 (PROPOSALS 후보 선정 → roadmap-ext)

## #1.58 | Phase 5 | S3_synergy flag on (피드백 반영) | 조건부 채택(flag on)
- 변경: DEFAULT_FLAGS 에 sys.synergy 켬. 인간 결속 기절 주기 2→3(실질 제거), 엘프 관통만 유지. 테스트 기대값 갱신 (67/67)
- 측정(시드 20261202): greedy(300) .394→.403 (v1 on 은 .427), random(300) .030, optimal(80) .700
- 판정: greedy 는 W-2 보류 항목이라 +.009 허용으로 보고 on 유지. 재설계 한도 소진 → flag on 조건부 채택
- 다음: S4_rule_items 를 켜고(S3 on 상태) 측정/튜닝, 이후 S5, S6

## #1.59 | Phase 5 | S4_rule_items flag on (피드백 반영) | 조건부 채택(flag on)
- 변경: DEFAULT_FLAGS 에 sys.items 켬. extra_spin 제거, 아이템 슬롯 1, 가격 3. 테스트 코인 세팅 보정 (67/67)
- 측정(시드 20261202): on 직후 greedy .483/random .077 → 최종 greedy(300) .427, random(300) .033, optimal(80) .725
- 판정: random/optimal 밴드 내, greedy 는 W-2 보류 항목이라 +.024 허용. flag on 조건부 채택
- 다음: S5_evolution 을 켜고(S3,S4 on 상태) 측정/튜닝, 이후 S6

## #1.60 | Phase 5 | S5_evolution flag on (피드백 반영) | 채택(flag on)
- 변경: DEFAULT_FLAGS 에 sys.evolution 켬 (코드 변경 없음, 67/67)
- 측정(시드 20261202, S3/S4 on): greedy(300) .427→.403, random(300) .020, optimal(80) .725
- 판정: 악화 항목 없음, greedy 하락 → 채택
- 다음: S6_meta 를 켜고(S3~S5 on 상태) 측정/튜닝

## #1.61 | Phase 5 | S6_meta flag on (피드백 반영) | 채택(flag on)
- 변경: DEFAULT_FLAGS 에 sys.meta, meta.2 켬 (코드 변경 없음, 67/67)
- 측정(시드 20261202, S3~S5 on): 메타0/1/2 greedy(300) .403/.390/.383, random(300) .013, optimal(80, meta.2) .700
- 판정: 단계 편차 .020 으로 이전(.067)보다 개선, 밴드 내 → 채택. S3~S6 전부 flag on 완료
- 다음: 전체 eval 재측정(optimal 시간 초과 대응), greedy 상한(.35)/top_build_share/dry_streak 튜닝

## #1.62 | Phase 5 | 튜닝 | ROLLBACK
- 진단(scale .15, 시드 20261202, S1~S6 on): greedy .383(X), top_build_share .355(X), dry_streak_p90 10(X), optimal .689, random .013
- 가설: agency protectLevel 1→2 (Lv1 유닛 교체 허용) 이면 greedy 가 내려가고 빌드 쏠림이 줄어든다
- 결과: greedy .383→.283(밴드 내), top_build .355→.253, dry_streak 10→9, random .020 이나 optimal .689→.444 (W-2 하한 .6 위반)
- 판정: optimal 밴드 이탈 → 롤백. 교체 허용은 greedy/빌드 쏠림에 유효하나 optimal 보호 보완과 결합 필요
- 다음: protectLevel 2 에 optimal 이 덜 깎이는 보완 1개 시도

## #1.63 | Phase 5 | 튜닝 | ROLLBACK
- 진단: #1.62 후속. protectLevel 2 는 greedy/빌드 쏠림에 유효하나 optimal 이 깎임
- 가설: protectLevel 2 + holdsPerWave 2→3 이면 optimal 이 보호됨
- 결과(scale .15, 시드 20261202): random .017, greedy .263(밴드 내), optimal .467(하한 .6 위반), top_build .286, dry_p90 9
- 판정: optimal 밴드 이탈 → 롤백. 홀드 증가는 optimal 보호에 효과 거의 없음(.444→.467)
- 다음: Lv1 교체 시 optimal 손실 원인 진단, 홀드 외 구조적 보완(교체 거부 선택권 등)

## #1.64 | Phase 5 | 튜닝 | ROLLBACK
- 진단: #1.63 후속. protectLevel 2 에서 optimal 이 .44~.47 로 깎임
- 가설: protectLevel 2 + 스핀당 교체 칸 상한 1 이면 optimal 이 보호되면서 greedy 는 내려간다
- 결과(시드 20261202): random(300) .033, greedy(300) .330(밴드 내), optimal(40) .450(하한 .6 위반)
- 판정: optimal 밴드 이탈 → 롤백. 교체 칸 수를 줄여도 optimal 손실이 거의 안 줄어듦. protectLevel 계열 3연속 기각 → 냉각
- 다음: 교체 허용 레버 대신 다른 레버(적 행동 압박 등)로 greedy 상한/빌드 쏠림 접근

## #1.65 | Phase 5 | 튜닝 | ROLLBACK
- 진단: dry_streak_p90 10 (목표 4), greedy .383, top_build .355. protectLevel 계열 냉각 중이라 다른 레버로 dry_streak 접근
- 가설: 교체(replaced)도 스핀 "소득"으로 치면 무소득 연속 스핀이 줄어든다 (slot.ts gain 정의)
- 결과(scale .15, 시드 20261202): 전 지표 기준선과 동일 (random .013 / greedy .383 / optimal .689 / top_build .355 / dry_p90 10)
- 판정: 효과 없음 → 롤백. 무소득 스핀은 교체 부재가 아니라 진형 포화(Lv 상한)나 빈 심볼 때문으로 추정 (Lv1 보호 하에서 교체가 거의 없음)
- 다음: dry 스핀이 발생하는 웨이브/진형 상태를 analysis/ 로 진단한 뒤 레버 선택

## #1.66 | Phase 5 | 진단 (코드 변경 없음) | 기록
- 진단(analysis/drylv.ts, greedy 40런, 시드 20261202): 무소득 스핀 758 중 751 이 보드 가득. 그 보드는 거의 항상 Lv7(maxLevel) 7~8칸 + 저레벨 1~2칸, 주로 후반 웨이브
- 결론: dry_streak 은 "보드 만렙 포화" = 성장 종료 상태. 교체/홀드/protectLevel 레버로는 못 줄임 (#1.62~#1.65 와 일치). 줄이려면 만렙 이후 스핀 소득(초과 성장 싱크) 구조 변경 필요
- 조치: 로드맵 밖이라 PROPOSALS 에만 기록. gain 정의 조작 금지(Q-24)

## #1.67 | Phase 5 | 튜닝 | ROLLBACK
- 진단: dry_streak_p90 10 (목표 4) = 만렙 포화(#1.66). greedy .383, top_build .355
- 가설: 만렙 칸에 같은 유닛이 또 나오면(초과 성장) 골드 +1(스핀당 1)로 환산하고 소득으로 인정하면 dry 와 greedy 가 내려간다
- 결과(scale .15, 시드 20261202): greedy .383→.347(밴드 내), dry_p90 10→3(통과), optimal .689→.667, top_build .355→.367, 단 random(1000런) .031→.079 로 밴드(.05) 이탈
- 판정: random 악화 → 롤백. 골드 보상은 랜덤봇에게도 스핀 자원이 됨. 초과 성장 싱크 자체는 dry/greedy 에 매우 유효
- 다음: 보상을 골드 대신 홀드 +1 로 변형

## #1.68 | Phase 5 | 튜닝 | ROLLBACK
- 진단: #1.67 후속. 골드 보상이 random 을 올림(.079)
- 가설: 초과 성장 보상을 홀드+1 / 맞바꾸기+1 로 바꾸면 random 이 밴드 안에 남는다
- 결과(random 1000런, 시드 20261202): 기준 .031 / 홀드+1 .059 / 맞바꾸기+1 .061 / 보상 없이 overflow 를 gain 으로만 인정 .075
- 판정: 전부 random 밴드(.05) 이탈 → 롤백. 보상이 아니라 overflow 를 gain 으로 인정하는 것 자체가 random 을 올림 (jackpot 게이지 리셋과의 결합 추정, 미검증)
- 다음: jackpot 게이지와 gain 정의 결합을 analysis/ 로 진단. 이 레버 2회 연속 기각

## #1.69 | Phase 5 | 튜닝 | ROLLBACK
- 진단: greedy .383 (상한 .35 초과). 오버플로우/gain 레버는 #1.67~#1.68 2연속 기각 + gain 정의 조작은 Q-24 로 금지 → 냉각. 적 행동 파라미터 레버로 전환
- 가설: 방벽병 shieldEvery 60→50 (방어막 빈도 상향) 이면 greedy 가 내려가고 optimal 은 유지된다
- 결과(시드 20261202): random(300) .013, greedy(300) .383→.373 (효과 미미), optimal(40) .550 (하한 .6 이탈)
- 판정: optimal 밴드 이탈 + greedy 이득 미미 → 롤백. 적 압박 증가는 greedy 보다 optimal 을 더 깎음
- 다음: top_build_share 진단. optimal 측정이 1회 5~6분이라 배치당 1~2회가 현실적

## #1.70 | Phase 5 | 튜닝 | ROLLBACK
- 진단(optimal 30런, 시드 20261202): 승리 21런 중 blade 포함 16, 최다 빌드 archer+blade 6 (.29). 유닛 6종이라 2종 조합 편중
- 가설: 검사 atk 12→11 이면 빌드 쏠림과 greedy 가 내려간다
- 결과: random(300) .017, greedy(300) .383→.390, optimal(30) .667, 최다 빌드 blade+cleric 7/20 (.35, 악화)
- 판정: 효과 없음 → 롤백. 개별 유닛 약화로는 쏠림이 안 풀림
- 다음: 유닛 수치 레버 냉각. 빌드 다양성은 S3 시너지 보너스 조정으로 접근

## #1.71 | Phase 5 | 튜닝 | ROLLBACK
- 진단: #1.70 후속. 서리술사(엘프)가 승리 빌드에 거의 안 나옴(21승 중 1)
- 가설: S3 에 엘프 결빙 시너지 추가(같은 가로줄에 다른 엘프가 있으면 서리 감속 0.6→0.4) 이면 빌드가 분산되고 greedy 가 내려간다
- 결과(시드 20261202): random(300) .013, greedy(300) .383→.400 (악화). optimal 은 greedy 악화로 생략
- 판정: 상한(.35) 이탈 방향으로 악화 → 롤백. 시너지 추가는 전체 전력을 올려 greedy 를 키움. 빌드 분산과 전력 상한은 동시 해결 필요
- 다음: 전력을 올리지 않는 대안(시너지 대가 부여, 예: 같은 태그 중복 페널티) 검토

## #1.72 | Phase 5 | 튜닝 | ADOPT
- 진단: greedy .383 (상한 .35 초과), 최다 빌드가 blade 포함 쏠림. 검사는 릴 총 8칸으로 최다 빈도
- 가설: 릴3 의 blade 1칸을 frost 로 바꾸면(전력 중립 — 유닛 수치/시너지 불변) 검사 편중이 줄고 greedy 가 내려간다
- 결과(시드 20261202): random(300) .030(통과), greedy(300) .383→.353 (상한 .35 근접), optimal(30) .633 (밴드 내)
- 판정: 목표 개선 + 다른 항목 유지 → 채택. 테스트 67/67
- 다음: 릴 구성 레버 추가 조정(검사 1칸 더 감소 또는 방패병) 로 greedy ≤ .35, top_build 재측정

## #1.73 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 릴2 blade 1칸을 bomber 로 바꾸면 검사 편중이 더 줄고 greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random(300) .040, greedy(300) .353→.497 (대폭 악화)
- 판정: 롤백. 포격수는 고전력 심볼이라 빈도 증가가 곧 전력 인플레이션. 대체 심볼은 저전력(frost/cleric/shield)만 후보

## #1.74 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 릴2 blade 1칸을 shield 로 바꾸면 greedy 가 더 내려간다 (저전력 대체)
- 결과(시드 20261202): random(300) .040, greedy(300) .353→.373 (악화)
- 판정: 롤백. 릴 구성 레버는 #1.72 한 칸이 효과 대부분. 검사 감소 추가는 효과 없음

## #1.75 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 릴3 blade 1칸을 추가로 frost 로 바꾸면 greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random(300) .033, greedy(300) .353→.360 (미세 악화)
- 판정: 롤백. 릴 구성 레버는 #1.72 채택분이 국소 최적. 다음: 전력 중립 시너지 대가 설계 또는 top_build 측정

## #1.76 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 릴 궁수 1칸을 frost 로 바꾸면(저전력 대체) greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random(300) .037, greedy(300) .353→.383 (악화)
- 판정: 롤백. 릴 구성 레버 4연속 기각(#1.73~#1.76) → 냉각. greedy .353 은 상한 +.003 으로 표본 오차 내
- 다음: 릴 레버 5반복 냉각. top_build/dry_streak 는 로드맵 밖 싱크 외 레버 없음

## #1.77 | Phase 5 | 튜닝 | ROLLBACK
- 가설: S3 humanStunEvery 3→4 면 greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random .030, greedy .353 (불변). 롤백

## #1.78 | Phase 5 | 튜닝 | ROLLBACK
- 가설: humanStunEvery 3→2 로 변화 확인
- 결과: random .030, greedy .357 (미세 악화), optimal(30) .700. 롤백
- 다음: 기절 주기 레버 영향 미미. top_build/dry_streak 는 만렙 싱크(PROPOSALS) 외 레버 부족

## #1.79 | Phase 5 | 튜닝 | ROLLBACK
- 가설: S3 엘프 사선 조건 2기→3기 이상으로 올리면(전력 하향) greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random .030, greedy(300) .353→.347 (밴드 진입), optimal(30) .633→.600 (하한 경계), 시너지 테스트 1건 실패(2기 픽스처)
- 판정: optimal 이 하한에 걸려 기존 통과 항목 악화 위험 + 테스트 수정 필요 → 애매하므로 롤백
- 다음: optimal 을 덜 깎는 레버 후보. top_build/dry_streak 은 만렙 싱크(PROPOSALS) 외 레버 없음

## #1.80 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 전직 minLevel 4→5(전력 하향)면 greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random .033, greedy .353→.373 (악화), optimal(30) .700. 롤백

## #1.81 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 전직 minLevel 4→3 (반대 방향 확인)
- 결과: random .060 (밴드 이탈), greedy .357, optimal .767. 롤백. 전직 레벨 레버는 양방향 기각

## #1.82 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 이자 상한 3→2 로 경제를 조이면 greedy 하향
- 결과: random .030, greedy .353, optimal .633 (전부 불변 = 영향 없음). 롤백

## #1.83 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 잭팟 게이지 3→4 (보너스 빈도 하향) 로 greedy 하향
- 결과: random .023, greedy .363 (악화), optimal .533 (밴드 이탈). 롤백

## #1.84 | Phase 5 | 튜닝 | ROLLBACK
- 가설: swapsPerWave 1→0 (진단용)
- 결과: greedy .220, optimal .167. swap 은 승률 핵심 레버 (Q-11 정식 기능 재확인). 롤백
- 판정: greedy .353 은 상한 +.003 (표본 오차 SE≈.028 내). greedy 레버 12회 연속 기각 → 냉각, 악화만 막고 목표로는 쫓지 않음

## #1.85 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 궁수 쿨다운 18→20 (top_build archer+blade 편중 완화, 전력 하향)이면 greedy 가 .35 이하로 내려간다
- 결과(시드 20261202): random .030, greedy(300) .353→.370 (악화), optimal(30) .733. 롤백
- 판정: 유닛 스탯 레버도 방향 불일치. greedy 레버 13회 연속 기각. 같은 레버 소진 상태라 이번 배치는 여기서 종료

## #1.86 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 만렙 7→8 로 보드 포화를 늦추면 dry_streak 이 줄어든다
- 결과(시드 20261202): random .047, greedy(300) .353→.517, optimal(30) .633→.867. 전력 급상승으로 밴드 대폭 이탈. 롤백
- 판정: 만렙 레버는 전력과 분리 불가. 만렙 초과 싱크(PROPOSALS)만 남음. 이번 배치 종료

## #1.87 | Phase 5 | 튜닝 | ADOPT
- 진단: dry_streak p90 9 (목표 ≤4). 원인은 보드 만렙 포화 후 무소득 스핀 (#1.66). 사람이 만렙 초과 싱크를 승인 (HUMAN-FEEDBACK 2026-12-03)
- 가설: 만렙 칸에 같은 심볼이 다시 떨어지면 정수를 적립하고 S4 아이템 교환에 쓰게 하면 dry_streak p90 이 4 이하가 되고 승률 밴드는 유지된다
- 변경: core 에 overflow 집계 + 공유 자원 essence (싱크를 켠 시스템이 없으면 필드 자체가 없음), S2 가 적립(상한 12), S4 는 슬롯이 찼을 때 정수 6 으로 보유 아이템 ↔ 진열품 교환(exchange), HUD 에 정수 표시. 테스트 2건 추가
- 결과(시드 20261202, scale .15): dry_streak_p90 9→4 (통과 전환), top_build_share .407→.379, random(300) .030→.047, greedy(300) .353→.367, optimal(45) .600→.644. greedy 2000런 전후 비교 .385→.375 (300런의 +.014 는 표본 오차). 하드 조건 통과, 테스트 69/69
- 판정: 목표 메트릭 통과 전환 + 통과 항목 유지 → 채택
- 다음: top_build_share (.379). 정수 교환은 greedy 가 쓰지 않음(즉시 점수 불변)

## #1.88 | Phase 5 | 튜닝 | ADOPT
- 진단: greedy .367 (상한 .35 초과), skill_winrate_delta .155 (포격수 채택 승률이 전체보다 크게 높음), top_build_share .379. 수치 레버 13회 연속 기각 → 구조 레버로 전환 (HUMAN-FEEDBACK 2026-12-03)
- 가설: 포격수에 사각지대(x 거리 14 미만 조준 불가)를 주면 배치 조건이 생겨 greedy 가 .35 이하로 내려가고 포격수 편차가 준다
- 변경: bombard 행동에 minRange (src/core/battle.ts), 포격수 params.minRange 14 (src/content/base.ts). 스탯 불변
- 결과(시드 20261202, scale .15): greedy(300) .367→.280 (통과), greedy(2000) .375→.306, optimal(45) .644→.600 (통과, 하한), random .047→.027, skill_winrate_delta .155→.115, top_build_share .379→.333, dry_streak 4 유지. target pass 6→7. 테스트 69/69
- 판정: 목표 3개 개선 + 통과 항목 유지 → 채택
- 다음: optimal 이 하한이라 아군 전력을 더 깎는 변경은 금지. top_build / 포격수 편차

## #1.89 | Phase 5 | 튜닝 | ROLLBACK
- 진단: top_build_share .333 (archer+blade 쏠림). 서리술사는 승리 빌드 상위에 거의 없음. #1.88 로 greedy 전력 여유 확보
- 가설: 서리술사 냉기가 방벽을 깨게(shatter) 하면 서리 빌드가 늘어 top_build_share 가 내려간다
- 결과(시드 20261202, scale .15): top_build .333→.333 (불변), skill_winrate_delta .115→.126 (악화), greedy .280→.313, optimal .600→.667, random .027→.033
- 판정: 목표 메트릭 불변 → 롤백. 방벽 파쇄는 전체 전력만 올리고 빌드 구성은 거의 안 바꿈

## #1.90 | Phase 5 | 튜닝 | ROLLBACK
- 진단: top_build_share .333, 상위 승리 빌드 둘(archer+blade, blade+cleric)이 모두 검사 포함
- 가설: 베기 유닛이 서로 인접하면 쿨다운 +4(난전 대가)면 검사 몰빵이 줄어 top_build_share 가 내려간다
- 결과(시드 20261202, scale .15): top_build .333→.387 (악화), greedy .280→.260, optimal .600→.689, skill_winrate_delta .115→.116
- 판정: 목표 메트릭 악화 → 롤백. 인접 대가는 swap 으로 피할 수 있어 검사 총 레벨(빌드 시그니처)은 안 줄어듦

## #1.91 | Phase 5 | 튜닝 | ADOPT
- 진단: top_build_share .333. 상위 빌드가 모두 검사 포함, 행동 대가(#1.90)로는 검사 총 레벨이 안 줄어듦. 릴 레버 냉각(#1.76 후 5반복) 해제, #1.88 로 전력 구도도 바뀜
- 가설: 릴2(중열)의 검사 1칸을 서리술사로 바꾸면 검사 편중이 줄어 top_build_share 가 내려간다
- 변경: src/content/base.ts 릴2 strip blade→frost 1칸
- 결과(시드 20261202, scale .15): top_build .333→.185, greedy 2000런 최다 빌드 .242→.166, dry_streak_p90 4→3, greedy(300) .280→.310 (밴드 내, 2000런 .306→.305), optimal(45) .600→.600, random .027→.033, skill_winrate_delta .115→.123 (원래 미통과, 소폭 악화). 하드 조건 통과, 테스트 69/69, 빌드/린트 통과
- 판정: 목표 메트릭 대폭 개선 + 통과 항목 유지 → 채택. 다만 optimal 승리 27런 기준이라 top_build 는 공식 측정 필요
- 다음: 다음 배치 처음에 공식 측정(scale 1). top_build ≤ .15, 포격수 편차(skill_winrate_delta)

## 측정 | Phase 5 | #1.91 상태 전체 규모 재측정 (코드 변경 없음)
- 방법: 전체 측정은 40분이 넘어 포그라운드 제한(10분)에 안 들어감. analysis/optchunk.ts 로 같은 고정 시드 세트를 60런씩 5조각으로 돌리고 analysis/fulljudge.ts 로 평가기의 계산 함수를 호출해 판정 (결정론/성능 검사는 생략, 테스트는 따로 69/69)
- 결과(scale 1, 시드 20261202): random(2000) .038, greedy(2000) .305, optimal(300) .637 [.581,.689], run_minutes 26.1 (최대 40.7), dry_streak_p90 3, early_death 0, top_build_share .209 (191승, archer+blade), skill_winrate_delta .130 (bomber), decision_spread 중앙값 .0051, power_threat_ratio 0
- 판정: 승률 3종 전부 목표 범위 안. 미통과 4: top_build, skill_winrate_delta, decision_spread, power_threat

## #1.92 | Phase 5 | 튜닝 | ROLLBACK
- 진단: skill_winrate_delta .130 (bomber, 전체 규모). 기준 greedy(2000) .305, optimal(300) .637
- 가설: 포격수 범위 반경 12→11 이면 포격수 편차가 ±.06 쪽으로 내려간다
- 결과(시드 20261202): greedy(2000) bomber delta .130→.083, greedy .305→.208 (하한 .2 직전), optimal(45) .600→.556 (밴드 이탈)
- 판정: 통과 항목 악화 → 롤백. 포격수 너프는 전체 전력과 분리가 안 됨
- 다음: 너프 대신 포격수 접근성(릴 분포)으로 편차를 줄여본다

## #1.93 | Phase 5 | 튜닝 | ROLLBACK
- 가설: 릴1(후열)의 궁수 1칸을 포격수로 바꾸면 포격수 보유율이 올라 편차가 ±.06 쪽으로 내려간다
- 결과(시드 20261202): greedy(2000) .305→.370 (상한 .35 이탈), bomber delta .130→.110 (소폭), greedy 최다 승리 빌드 .166→.204
- 판정: 통과 항목 이탈 + 목표 개선 미미 → 롤백 (greedy 에서 이탈이 확정돼 optimal 은 생략)
- 다음: 포격수 편차는 전력과 묶여 있음. top_build 로 전환

## #1.94 | Phase 5 | 튜닝 | ROLLBACK
- 진단: top_build_share .209 (전체 규모), 최다 승리 빌드 archer+blade
- 가설: 릴1(후열)의 궁수 1칸을 서리술사로 바꾸면 archer+blade 편중이 줄어 top_build_share 가 내려간다
- 결과(시드 20261202, scale .15): top_build .185→.185 (불변), greedy(300) .310→.263 (2000런 .286, 최다 빌드 .166→.204 blade+cleric), optimal(45) .600→.600, dry_streak_p90 3→4, skill_winrate_delta .123→.113
- 판정: 목표 메트릭 불변, greedy 쪽 편중은 악화 → 롤백
- 다음: 편중의 공통 축은 검사. 전열 검사 칸을 본다

## #1.95 | Phase 5 | 튜닝 | ADOPT
- 진단: top_build_share .209 (전체 규모) / .185 (scale .15). 상위 승리 빌드에 검사가 반복
- 가설: 릴3(전열)의 검사 1칸을 서리술사로 바꾸면 검사 편중이 줄어 top_build_share 가 내려간다
- 변경: src/content/base.ts 릴3 strip blade→frost 1칸
- 결과(시드 20261202, scale .15): top_build .185→.161, greedy(300) .310→.233 (2000런 .305→.286, 최다 빌드 .166→.169), optimal(45) .600→.689, random .033→.027, skill_winrate_delta .123→.107, skill_gap .29→.456, dry_streak_p90 3→3. 하드 조건 통과, 테스트 69/69, 빌드/린트 통과
- 판정: 목표 메트릭 개선 + 통과 항목 유지 (optimal 이 하한에서 벗어남) → 채택. top_build 는 아직 .15 위, 45런 표본이라 전체 규모 확인 필요
- 다음: 전체 규모 재측정, greedy 하한(.2) 여유 확인

## 측정 | Phase 5 | #1.95 상태 전체 규모 재측정 (코드 변경 없음)
- 방법: 앞 측정과 동일 (optimal 60런 x 5조각, random/greedy 2000, 시드 20261202). 결정론/성능/테스트는 eval-i195(scale .15)에서 통과 확인
- 결과(#1.91 → #1.95): random .038→.050 (상한 .05 에 정확히 걸림), greedy .305→.286, optimal .637→.677 [.622,.727], top_build_share .209→.138 (통과 전환, 203승), skill_gap .332→.390, build_entropy 3.57→3.69, dry_streak_p90 3→4, skill_winrate_delta .130→.126 (bomber), decision_spread 중앙값 .0051, run_minutes 26.0 (최대 40.5)
- 판정: #1.95 채택 확정. 미통과 3: skill_winrate_delta, decision_spread, power_threat_ratio
- 다음: random 과 dry_streak 이 경계라 둘을 올리는 변경은 금지. 포격수 편차는 전력과 분리되는 구조 레버 필요

## #1.96 | Phase 5 | 튜닝 | ROLLBACK
- 진단: skill_winrate_delta .107 (bomber, scale .15). 단순 너프(#1.92)는 전력과 분리가 안 됨
- 가설: 포격 피해를 직격 1.4배 / 파편 0.8배로 분배하면 떼 정리력이 줄어 포격수 편차가 ±.06 쪽으로 내려간다
- 결과(시드 20261202, scale .15): skill_winrate_delta .107→.127 (악화), greedy .233→.277, random .027→.043, optimal .689→.689, top_build .161→.161. 하드 PASS
- 판정: 목표 메트릭 악화 → 롤백. 포격수 편차 3회 연속 기각(#1.92, #1.93, #1.96) → 5반복 냉각 (Q-60)

## #1.97 | Phase 5 | 튜닝 | ROLLBACK
- 진단: decision_spread 중앙값 .005 (목표 ≥.02). #1.95 전체 규모 optimal 결정 33635건 분해(analysis/spread.ts): 웨이브 1~15 는 p90 도 대부분 .014 안팎, 보스 직전 3웨이브만 p90 .50
- 가설: 전투에서 쓰러진 유닛이 스택 1을 잃게(부상) 하면 매 웨이브 진형 선택의 결과가 남아 decision_spread 중앙값이 올라간다
- 결과(시드 20261202, scale .15): decision_spread 중앙값 .0052→.0053 (사실상 불변), optimal .689→.600 (하한), greedy(300) .233→.223 (2000런 .286→.263), random .027→.020, top_build .161→.148, skill_winrate_delta .107→.102. 하드 PASS, 테스트 69/69
- 판정: 목표 메트릭 불변 + optimal 하한 → 롤백. top_build 는 전체 규모에서 이미 통과(.138)라 채택 근거로 안 씀
- 다음: 중앙값은 대부분의 웨이브가 무난히 이겨지는 한 롤아웃 잡음 수준에 머문다. power_threat_ratio 로 전환

## #1.98 | Phase 5 | 튜닝 | ROLLBACK
- 진단: power_threat_ratio 비보스 중앙값 2.588 (목표 [.8,1.25]). 위협 시간(스폰 구간)이 비율의 분자
- 가설: 후반 스폰 간격을 압축(spawnWindowPerWave 10→8)하면 위협 시간이 줄어 power_threat 비율이 내려간다
- 결과(시드 20261202, scale .15): 비보스 중앙값 2.588→2.464, 통과 웨이브 비율 0→.067, optimal .689→.556 (밴드 이탈), greedy .233→.220, top_build .161→.200, skill_winrate_delta .107→.100. 하드 PASS
- 판정: 통과 항목 이탈 → 롤백. 목표까지 필요한 감소폭(약 -1.3)에 비해 승률 비용이 너무 큼

## #1.99 | Phase 5 | 콘텐츠 | ROLLBACK
- 진단: top_build_share .161 (scale .15, 최다 승리 빌드 archer+cleric 계열 편중). S4 행동 아이템이 사격/방패에만 있음
- 가설: 사제 회복을 두 레인까지 넓히는 S4 아이템(야전 의무)을 추가하면 배치 선택지가 늘어 top_build_share 가 내려간다
- 결과(시드 20261202, scale .15): top_build .161→.188 (악화), skill_winrate_delta .107→.116, random .027→.043, greedy .233→.253, optimal .689→.711, dry_streak_p90 3→4, decision_spread .0052→.0055. 하드 PASS, 테스트 70/70
- 판정: 목표 메트릭 악화 + random/dry_streak 이 경계로 접근 → 롤백. 사제를 강화하면 사제 포함 빌드가 더 쏠림
- 다음: decision_spread 쪽. S5 의 순수 벌칙 분기(heavy, siege)에 행동 대가의 보상을 주는 구조 가설

## #1.100 | Phase 5 | 튜닝 | ROLLBACK
- 진단: top_build_share .161 (scale .15). S5 의 siege 분기가 순수 벌칙(cdAdd 10)이라 선택지 구실을 못 함
- 가설: siege 에 포격 반경 +5 를 보상으로 주면 전직 선택이 갈려 top_build_share 가 내려간다
- 결과(시드 20261202, scale .15): top_build .161→.161, optimal .689→.689, greedy .233→.233, skill_winrate_delta .107→.107, decision_spread .0052→.0051, random .027→.043. 하드 PASS
- 판정: 목표 메트릭 불변 → 롤백. greedy 는 전직을 안 쓰고 optimal 결과도 거의 안 바뀜 (분기 fx 는 지표에 안 잡히는 레버)
- 다음: S2 홀드 흐름에 기회비용을 주는 구조 가설 (decision_spread)

## #1.101 | Phase 5 | 튜닝 | ROLLBACK
- 진단: decision_spread 중앙값 .0052. 홀드는 웨이브마다 초기화돼 지금 쓰지 않을 이유가 없음
- 가설: 안 쓴 홀드를 상한 4까지 이월하면 홀드에 기회비용이 생겨 decision_spread 중앙값이 올라간다
- 결과(시드 20261202, scale .15): decision_spread 중앙값 .0052→.0056 (사실상 불변), optimal .689→.600 (하한), random .027→.050 (상한), greedy .233→.253, top_build .161→.185, skill_winrate_delta .107→.125, dry_streak_p90 3→4. 하드 PASS
- 판정: 목표 메트릭 불변 + 통과 항목들이 경계로 밀림 → 롤백
- 다음: 포격수 편차 냉각(#1.97~#1.101) 해제. 배치 조건 구조 레버로 시도

## #1.102 | Phase 5 | 튜닝 | ROLLBACK
- 진단: skill_winrate_delta .107 (scale .15) / .126 (전체 규모, bomber)
- 가설: 포격수가 자기 레인에서 1칸 이내만 조준하게(가운데 줄이라야 전 레인) 하면 배치 조건이 생겨 포격수 편차가 줄어든다
- 결과(시드 20261202, scale .15): skill_winrate_delta .107→.095, top_build .161→.148 (통과 전환), greedy .233→.210, optimal .689→.600, random .027→.027, dry 3→3. 하드 PASS, 테스트 69/69, 빌드/린트 통과
- 확인(전체 규모, random/greedy 2000 + optimal 60x5): random .050→.039, greedy .286→.265, optimal .677→.650, skill_winrate_delta .126→.116, top_build .138→.159 (통과→실패), dry 4→4, decision_spread .0054
- 판정: 축소 측정의 top_build 개선은 표본 오차였고 전체 규모에서 통과 항목이 악화 → 롤백
- 다음: 축소 측정의 top_build(승리 30런 안팎)는 판정 근거로 약함. 포격수 개전 장전 시간 가설

## #1.103 | Phase 5 | 튜닝 | ROLLBACK
- 진단: skill_winrate_delta .107 (scale .15, bomber)
- 가설: 포격수가 개전 후 120틱 장전해야 첫 발을 쏘면 초반 떼 정리 의존이 줄어 포격수 편차가 내려간다
- 결과(시드 20261202, scale .15): skill_winrate_delta .107→.108 (불변), top_build .161→.212 (악화), greedy .233→.237, optimal .689→.733, random .027→.023, dry 3→3, decision_spread .0053. 하드 PASS, 테스트 69/69
- 판정: 목표 메트릭 불변 → 롤백
- 다음: 이번 배치 5회 전부 롤백. 포격수 편차는 너프 계열이 모두 안 통함(#1.92, #1.96, #1.102, #1.103). 다음 기각이면 두 번째 냉각 → WAIVERS 보류 검토

## #1.104 | Phase 5 | 튜닝 | ROLLBACK
- 진단: skill_winrate_delta .107 (scale .15) / .126 (전체 규모, bomber). 포격수만 레인 밖을 때릴 수 있음
- 가설: 궁수가 자기 레인에 표적이 없을 때 인접 레인을 지원 사격하면 포격수의 고유 역할이 줄어 포격수 편차가 내려간다
- 결과(시드 20261202, scale .15): random .027→.093, greedy .233→.400, optimal .689→.844 (셋 다 밴드 이탈), skill_winrate_delta .107→.132, top_build .161→.237. 하드 PASS, 테스트 70/70
- 판정: 목표 메트릭 악화 + 통과 항목 이탈 → 롤백
- 후속: 냉각 뒤에도 3연속 기각(#1.102~#1.104) = 두 번째 냉각 → W-3 보류 등록. 근거 측정(analysis/survivor.ts, greedy 2000): bomber delta 전체 .126, 도달 웨이브 20+ .085, 25+ .072 — picks 가 최종 진형이라 생존 편향이 섞임

## #1.105 | Phase 5 | 압박 | ROLLBACK
- 진단: decision_spread 중앙값 .0052 (목표 ≥.02). 적 레인이 균등 무작위라 어디를 보강해도 결과가 비슷함
- 가설: 웨이브마다 집중 레인을 정해 적의 35% 를 그쪽으로 몰면 배치 선택의 결과가 갈려 decision_spread 중앙값이 올라간다
- 결과(시드 20261202, scale .15): decision_spread 중앙값 .0052→.0059 (목표 대비 무의미한 변화), optimal .689→.667, greedy .233→.203 (하한 직전), random .027→.043, top_build .161→.133, skill_winrate_delta .107→.097, dry 3→3. 하드 PASS, 테스트 69/69
- 판정: 목표 메트릭 사실상 불변 + 승률 2종이 경계로 접근 → 롤백. decision_spread 3회 연속 기각(#1.97, #1.101, #1.105) → 냉각 1회차 (Q-64)
- 다음: 집중 레인은 top_build 개선 레버로는 가능성 있음 (전체 규모에서 top_build 는 이미 통과라 지금은 안 씀). 렌더의 정수 교환 UI 공백(Q-57)

## #1.106 | Phase 5 | 폴리시 | 채택
- 진단: 브라우저 화면이 스핀/전투만 지원. S2 홀드·맞바꾸기·잭팟, S4 구매·정수 교환(Q-57), S5 전직, S6 서약을 사람이 쓸 수 없음
- 가설: core 의 legalActions 를 그대로 보여주는 패널을 붙이면 규칙 변경 없이 로드맵 시스템을 플레이할 수 있다
- 변경: src/render/panel.ts 신설, controller.ts (홀드/칸 선택/perform), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 70/70, 빌드/린트 통과. 실제 화면 배치는 눈으로 확인 못 함
- 판정: 채택
- 다음: decision_spread 냉각 중, skill_winrate_delta 보류(W-3). 남은 진단 대상은 power_threat_ratio

## #1.107 | Phase 5 | 튜닝 | ROLLBACK
- 진단: power_threat_ratio 비보스 중앙값 2.584 (목표 [.8,1.25]), 후반 웨이브 28·29 는 1.26~1.27 로 범위 바로 위
- 가설: 웨이브 예산 증가폭을 미세조정(budgetPerWave 2.2→2.3)하면 후반 웨이브가 범위 안으로 들어와 통과 웨이브 비율이 오른다
- 결과(시드 20261202, scale .15): 통과 웨이브 비율 .000→.067 (28·29 진입), 비보스 중앙값 2.584→2.439, optimal .689→.644, greedy .233→.220 (하한 근접), random .027→.030, top_build .161→.172, skill_winrate_delta .107→.105, dry 3→3. 하드 PASS, 테스트 70/70
- 판정: 통과 기준(80%)에 크게 못 미치는데 greedy·optimal 여유를 깎음 → 롤백
- 다음: power_threat 의 분자(아군 DPS) 쪽 레버 확인

## #1.108 | Phase 5 | 튜닝 | ROLLBACK
- 진단: power_threat_ratio 의 분자는 아군 기대 DPS. 레벨 배율이 후반 DPS 를 키움
- 가설: 아군 레벨 배율을 미세조정(levelScale 0.55→0.50)하면 아군 DPS 가 줄어 통과 웨이브 비율이 오른다
- 결과(시드 20261202, scale .15, random+greedy 선별 측정): 통과 웨이브 비율 .000→.067, greedy .233→.160 (밴드 이탈), random .027→.007, skill_winrate_delta .107→.078, top_build .161→.160, dry 3→4. 하드 PASS, 테스트 70/70
- 판정: 통과 항목 이탈 → optimal 측정 없이 롤백
- 후속: power_threat 3회 연속 기각(#1.98, #1.107, #1.108) → 냉각 1회차 (Q-67). 비보스 중앙값을 1.25 이하로 내리려면 약 -52% 가 필요한데 미세조정 폭의 변경은 승률 하한에 먼저 닿음

## #1.109 | Phase 5 | 폴리시 | 채택
- 진단: 상점 버튼이 아이템 이름만 보여줘 가격(코인/정수)과 효과를 알 수 없음 (정보 전달 공백)
- 가설: 구매/교환 버튼에 비용과 효과 한 줄을 붙이면 규칙 변경 없이 아이템 선택을 판단할 수 있다
- 변경: src/render/panel.ts (itemText, 두 줄 라벨), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 71/71, 빌드/린트 통과. 화면은 눈으로 확인 못 함 (Q-68)
- 판정: 채택
- 다음: 칸을 골랐을 때 유닛 행동 설명이 없음

## #1.110 | Phase 5 | 폴리시 | 채택
- 진단: 화면에 유닛 이름과 레벨만 있어 각 유닛이 전투에서 뭘 하는지 알 수 없음 (포격 사각지대, 궁수 레인 제약 등)
- 가설: 칸을 고르면 그 유닛의 행동 한 줄을 보여주면 규칙 변경 없이 배치 판단 근거가 생긴다
- 변경: src/render/panel.ts (unitText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 72/72, 빌드/린트 통과. 화면은 눈으로 확인 못 함 (Q-68)
- 판정: 채택
- 다음: decision_spread 냉각(#1.106~#1.110) 해제. 구조 가설 1개

## #1.111 | Phase 5 | 튜닝 | ROLLBACK
- 진단: decision_spread 중앙값 .0052. protectLevel 1 이라 배치된 유닛은 교체되지 않아 스핀/홀드의 위험이 작음
- 가설: 교체 보호를 Lv2 이상(protectLevel 1→2)으로 올리면 홀드로 지킬 이유가 생겨 decision_spread 중앙값이 올라간다
- 결과(시드 20261202, scale .15): decision_spread 중앙값 .0052→.0068 (목표 .02 에 미달), optimal .689→.422, greedy .233→.190 (둘 다 밴드 이탈), skill_winrate_delta .107→.181, random .027→.037, top_build .161→.138. 하드 PASS, 테스트 72/72
- 판정: 통과 항목 이탈 → 롤백 (#1.46 때와 같은 방향)
- 다음: decision_spread 2차 구간 1/3 기각. power_threat 는 #1.113 까지 냉각

## #1.112 | Phase 5 | 튜닝 | ROLLBACK

- 진단: Q-69. 수호 서약의 기절 주기가 기본값(3타)과 같아 공격만 느려지는 함정 선택지

- 가설: 수호 서약을 2타마다 기절(cdAdd 8 유지, 기절 간격 60틱→56틱)로 바꾸면 실제 trade-off 가 되고 통과 항목은 유지된다

- 결과(시드 20261202): scale .15 random .027→.033, greedy .233→.250, optimal .689→.667, top_build .161→.167, skill_winrate_delta .107→.115, dry 3→3. 하드 PASS, 테스트 73/73

- 확인(전체 규모 2000런): random .050→.052 (상한 이탈), greedy .286→.292

- 판정: 통과 항목(random)이 범위를 벗어남 → 롤백. optimal 전체 규모는 측정하지 않음

- 다음: random 상한에 여유가 없어 서약 강화는 불가. decision_spread 를 데이터로 다시 진단

## #1.113 | Phase 5 | 폴리시 | 채택

- 진단: 서약/전직 버튼이 '3타마다 기절'처럼 이득으로 읽힘. 수호 서약(기절 3초→4.2초)과 요새(3초→3.2초)는 기본보다 기절이 드묾 (Q-69, 정보 전달 공백)

- 가설: 효과를 기본값 대비 초 단위 간격으로 보여주면 규칙 변경 없이 손해인 선택이 드러난다

- 변경: src/render/panel.ts (fxText 를 기본값 비교 문구로, 서약/전직 두 줄 라벨), tests/render/smoke.test.ts

- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 73/73, 빌드/린트 통과. 화면은 눈으로 확인 못 함

- 판정: 채택

- 다음: 수호 서약은 아이템(압박 방패)/전직의 기절 주기까지 덮어씀 (HUMAN-QUEUE). decision_spread 구조 가설

## #1.114 | Phase 5 | 압박 | ROLLBACK

- 진단: decision_spread 중앙값 .0054 (목표 ≥.02). 누수는 라이프만 깎고 진형에는 남지 않음

- 가설: 돌파당한 레인의 최전열 Lv2+ 유닛이 레벨 1 을 잃게(약탈) 하면 배치 결과가 다음 웨이브까지 남아 decision_spread 중앙값이 올라간다

- 결과(시드 20261202, scale .15): decision_spread 중앙값 .0054→.0056 (불변), top_build .161→.233, greedy .233→.223, random .027→.023, optimal .689→.667, skill_winrate_delta .107→.097, dry 3→3. 전체 규모 random .050→.043, greedy .286→.277. 하드 PASS, 테스트 73/73

- 판정: 목표 메트릭 불변 + top_build 악화 → 롤백

- 다음: decision_spread 2차 구간 2/3 기각. 중앙값은 대부분의 결정(웨이브 1~20)이 .005 부근이라 단일 규칙으로 안 움직임

## #1.115 | Phase 5 | 압박 | ROLLBACK

- 진단: decision_spread 중앙값 .0054. 웨이브 1~5 의 결정은 90퍼센타일도 .017 이하라 초반 선택에 걸린 것이 없음

- 가설: 침뱉이(원거리) 등장을 웨이브 5에서 2로 앞당기면 초반 배치의 결과가 갈려 decision_spread 중앙값이 올라간다

- 결과(시드 20261202, scale .15): decision_spread 중앙값 .0054→.0053 (불변), optimal .689→.622, greedy .233→.233, random .027→.027, top_build .161→.250, skill_winrate_delta .107→.107, dry 3→3. 전체 규모 random .050→.050, greedy .286→.286. 하드 PASS

- 판정: 목표 메트릭 불변 + top_build 악화, optimal 여유 감소 → 롤백

- 후속: decision_spread 2차 구간 3/3 기각(#1.111, #1.114, #1.115) = 두 번째 냉각 → W-4 보류 등록

## #1.116 | Phase 5 | 튜닝 | ROLLBACK

- 진단: 수호 서약의 stunEvery 3 이 압박 방패(아이템)/요새(전직)의 2타 기절을 덮어써 그 선택을 무효로 만듦

- 가설: 서약 적용 시 더 짧은 기절 주기를 유지하면 아이템/전직 선택이 살아나고 통과 항목은 유지된다

- 결과(시드 20261202, 전체 규모 2000런): random .050→.051 (상한 이탈), greedy .286→.289. 테스트 74/74

- 판정: 통과 항목(random)이 범위를 벗어남 → 롤백. 차이는 약 2런이라 효과 크기로는 의미가 작지만 규칙대로 처리. optimal 은 측정하지 않음

- 다음: random 이 상한 .050 에 걸려 있어 아군에게 조금이라도 유리한 수정은 통과 못 함. random 을 내리는 변경(#1.114 약탈은 .043)이 먼저 필요

## #1.117 | Phase 5 | 튜닝 | ROLLBACK
- 진단: power_threat_ratio 비보스 중앙값 2.58 (목표 [.8,1.25]). 웨이브 1~9 가 3.7~5.0 으로 가장 크게 벗어남
- 가설: 웨이브 예산을 초반에 싣고 후반 총량은 유지(budgetBase 6→12, budgetPerWave 2.2→2.0)하면 초반 비율이 내려가고 승률은 유지된다
- 결과(시드 20261202, 전체 규모 random/greedy 2000, optimal 300): power_threat 통과 비율 .033→.067, 비보스 중앙값 2.58→2.33 (웨이브1 5.01→2.60), random .050→.046, greedy .286→.267, optimal .677→.703, early_death 0→.001, dry 4→4, top_build .138→.194 (통과→실패, archer+blade), skill_winrate_delta .126→.120
- 판정: 통과 항목(top_build) 이탈 → 롤백
- 다음: power_threat 2차 구간 1/3 기각. 초반 적 총량을 두 배로 해도 승률은 거의 안 움직임. 위협 시간 쪽 가설

## #1.118 | Phase 5 | 튜닝 | ROLLBACK
- 진단: power_threat_ratio 의 분자에 위협 시간(스폰 구간 + 평균 주파)이 들어감. 초반 웨이브는 적이 10초에 걸쳐 흩어져 나옴
- 가설: 스폰 구간을 초반만 압축하고 후반은 유지(spawnWindowBase 200→100, perWave 10→13.4)하면 초반 비율이 내려가고 승률은 유지된다
- 결과(시드 20261202, 전체 규모 random/greedy 2000): power_threat 통과 비율 .033→.067, 비보스 중앙값 2.58→2.36 (웨이브1 5.01→4.09), random .050→.051 (상한 이탈), greedy .286→.285, dry 4→4, skill_winrate_delta .126→.127
- 판정: 통과 항목(random) 이탈 → optimal 측정 없이 롤백
- 다음: power_threat 2차 구간 2/3 기각. 범위 바로 위에 있는 후반 웨이브(24~30)를 적 체력 성장률 미세조정으로

## #1.119 | Phase 5 | 튜닝 | ROLLBACK
- 진단: power_threat_ratio 는 후반 웨이브 24~30 이 1.27~1.54 로 범위 바로 위
- 가설: 적 체력 성장률을 +10% 미세조정(hpGrowthPerWave 0.10→0.11)하면 후반 웨이브가 범위 안으로 들어온다
- 결과(시드 20261202, 전체 규모 random/greedy 2000, optimal 300): power_threat 통과 비율 .033→.100 (28·29·30 진입), 비보스 중앙값 2.58→2.44, random .050→.035, greedy .286→.229, optimal .677→.593 (하한 .6 이탈), top_build .138→.118, skill_winrate_delta .126→.105, dry 4→4. 테스트 73/73
- 판정: 통과 항목(optimal) 이탈 → 롤백 (300런 중 178승, 하한에 2승 모자람)
- 후속: power_threat 3회 연속 기각(#1.117~#1.119) = 두 번째 냉각 → W-5 보류 등록
- 다음: 보류가 아닌 미통과 항목 없음. optimize 방향(빌드 다양성, skill_gap)과 정보 전달

## #1.120 | Phase 5 | 폴리시 | 채택
- 진단: 상단에 다음 웨이브 적이 이름과 수로만 보여 도약/원거리/방벽/파급을 알 수 없음 (정보 전달 공백). 보류가 아닌 미통과 항목은 없음
- 가설: 준비 단계에 다음 웨이브 적의 행동 한 줄을 보여주면 규칙 변경 없이 배치 판단 근거가 생긴다
- 변경: src/render/panel.ts (enemyText), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 74/74, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 부수 수정: #1.117 에서 커밋한 analysis/ptr.ts·builds.ts 의 타입 import 오류로 #1.117~#1.119 커밋 상태는 `npm run build` 의 타입 검사가 실패함. 별도 커밋으로 고침
- 판정: 채택
- 다음: 방벽병이 졸개와 같은 색이라 전투에서 구분이 안 됨

## #1.121 | Phase 5 | 폴리시 | 채택
- 진단: 방벽병이 졸개와 같은 색·모양이고, 방벽이 걸린 적이 화면에 드러나지 않음
- 가설: 방벽병에 고유 색을 주고 방벽이 남은 적에 테두리를 그리면 규칙 변경 없이 방벽 압박이 읽힌다
- 변경: src/render/viewmodel.ts (ring), theme.ts, main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 75/75, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 보류 3건(W-3~W-5) 외 미통과 없음. optimize 방향 구조 가설 또는 정보 전달

## #1.122 | Phase 5 | 정리 | 채택
- 진단: Q-69. 인간 결속의 기절 주기(3)가 방패병 기본값(3)과 같아 아무 효과가 없는 규칙이 남아 있음 (tie_breaker: rule_count)
- 가설: 인간 결속 규칙을 지워도 결과는 완전히 같고 규칙 수만 하나 준다
- 변경: src/systems/synergy.ts (humanStunEvery, 인접 판정 삭제), tests/synergy.test.ts, analysis/same.ts (기록 비교)
- 결과(시드 20261202): random 2000런, greedy 2000런의 런 기록이 실행 시간을 빼고 변경 전과 전부 동일 (다른 런 0). random .050, greedy .286. optimal 은 전체 규모 재측정 안 함 (덮어쓰던 값이 기본값과 같아 동작 동일). 테스트 75/75, 빌드/린트 통과
- 판정: 채택 (메트릭 동일 + 더 단순)
- 다음: 서약/아이템/전직이 실제로 어떻게 합쳐지는지 화면에 안 보임

## #1.123 | Phase 5 | 폴리시 | 채택
- 진단: 시너지(엘프 관통), 아이템, 전직, 서약이 합쳐진 실제 효과가 보드에 안 보임. 서약이 압박 방패의 2타 기절을 덮는 것(Q-72)도 드러나지 않음
- 가설: 준비 단계 칸마다 합쳐진 효과를 보여주면 규칙 변경 없이 진형 선택의 근거가 생긴다
- 변경: src/render/controller.ts (previewFx: 복제한 런에서 core 로 전투를 만들어 fx 를 읽음), panel.ts (effectText), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 미리보기가 런 상태 해시를 바꾸지 않는 것 테스트. 테스트 76/76, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 다음 웨이브 적이 어느 레인으로 오는지 알 수 없어 맞바꾸기 근거가 약함

## #1.124 | Phase 5 | 폴리시 | 채택
- 진단: 다음 웨이브 적의 종류와 수만 보이고 레인은 안 보여, 홀드/맞바꾸기로 어느 줄을 보강할지 근거가 없음. 웨이브 구성은 런 시드+웨이브로 정해져 예고 가능한 정보
- 가설: 레인별 첫 등장 적을 준비 화면에 보여주면 규칙 변경 없이 배치 결정에 근거가 생긴다
- 변경: src/core/game.ts (Observation.nextWave.lanes), src/render/panel.ts (laneText), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과(시드 20261202): random 2000런, greedy 2000런의 런 기록이 실행 시간을 빼고 변경 전과 전부 동일. 소환/레인 이동은 예고에 포함하지 않음. 테스트 77/77, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택. 사람 플레이의 정보가 늘어나는 변경이라 HUMAN-QUEUE 에 결정 기록
- 다음: 전투 화면에서 서리술사의 감속이 안 보임

## #1.125 | Phase 5 | 폴리시 | 채택
- 진단: 서리술사의 감속이 전투 화면에 안 보여 그 유닛이 무슨 일을 하는지 알 수 없음
- 가설: 감속 중인 적에 밑줄을 그으면 규칙 변경 없이 냉기 행동이 읽힌다
- 변경: src/render/viewmodel.ts (under), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 77/77, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 스핀 비용, 잭팟 게이지 한도, 정수 상한이 화면에 없음

## #1.126 | Phase 5 | 폴리시 | 채택
- 진단: 다음 스핀 비용, 잭팟 게이지 한도, 정수 상한이 화면에 없어 더 돌릴지, 정수를 언제 쓸지 판단하기 어려움
- 가설: 상태 줄과 상단 정수 표시에 비용과 한도를 같이 쓰면 규칙 변경 없이 경제 결정의 근거가 생긴다
- 변경: src/render/panel.ts (statusLines, essenceText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 77/77, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 새로 넣은 화면 문구(칸 효과, 레인 예고, 상태 줄)의 겹침 확인. 다음 체크포인트는 #1.131

## #1.127 | Phase 5 | 폴리시 | 채택
- 진단: 보스(군주)의 레인 이동이 순간이동인데 화면 알림이 없어 압박의 원인을 놓침
- 가설: 레인 이동 이벤트를 새 레인 위 문구로 띄우면 규칙 변경 없이 보스 행동이 읽힌다
- 변경: src/render/viewmodel.ts (eventPopup: 이벤트→문구를 main 에서 옮기고 lane 추가), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 78/78, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 사제의 회복이 화면에 숫자로 안 보임

## #1.128 | Phase 5 | 폴리시 | 채택
- 진단: heal 이벤트가 화면에 안 그려져 사제가 무슨 일을 하는지 체력바 변화로만 알 수 있음
- 가설: 회복량을 회복받은 유닛 위에 +수치로 띄우면 규칙 변경 없이 사제 행동이 읽힌다
- 변경: src/render/viewmodel.ts (eventPopup heal), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 79/79, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 도약꾼이 아직 도약을 남겨 뒀는지 화면에서 구분이 안 됨

## #1.129 | Phase 5 | 폴리시 | 채택
- 진단: 웨이브가 끝나면 잃은 라이프 합계만 보여, 어느 레인이 무엇에 뚫렸는지 몰라 맞바꾸기/홀드 대상을 정하기 어려움
- 가설: 준비 화면 각 레인에 지난 전투의 돌파 적을 보여주면 규칙 변경 없이 보강할 줄이 보인다
- 변경: src/render/controller.ts (lastLeaks), panel.ts (leakText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 돌파 기록 합이 잃은 라이프와 일치하는 것 테스트. 테스트 80/80, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 보류가 아닌 미통과 항목이 없음. optimize(skill_gap) 구조 가설 1개

## #1.130 | Phase 5 | 압박 | 채택
- 진단: 보류가 아닌 미통과 없음 → optimize(skill_gap). 전열 하나만 세우면 뒤의 약한 유닛은 거의 맞지 않아 후열 구성에 대가가 없음. random 은 상한 .050 에 걸려 있음
- 가설: 침뱉이 사격이 저지 유닛 바로 뒤 유닛에게 넘어가면(곡사) 뒤 줄 배치를 따져야 해서 skill_gap 이 올라가고 통과 항목은 유지된다
- 변경: src/core/battle.ts (spitter 사격 대상), src/render/panel.ts (적 설명 문구), tests/core/battle.test.ts
- 결과(시드 20261202, 전체 규모 random/greedy 2000, optimal 300 = 60+80+80+80 분할, analysis/fulljudge.ts 비공식): skill_gap .39→.415, build_entropy 3.69→3.72, random .050→.049, greedy .286→.278, optimal .677→.693 (CI .64~.74), top_build .138→.125, skill_winrate_delta .126→.120, decision_spread .0052→.0053, PTR .033→.033, dry 4→4, early_death 0→0, run_minutes 26.0, magnitude_max 3120. crash/무한루프 0, 테스트 81/81(결정론 포함), 빌드/린트 통과
- 판정: 개선 방향 2개 상승 + 통과 항목 유지 → 채택. skill_gap 상승폭(.025)은 optimal 300런 오차 안이라 확실한 개선이라고 보긴 어려움
- 다음: 체크포인트(#1.131). random .049 라 Q-72(서약 덮어쓰기) 재시도 여유가 약 2런뿐

## #1.131 | Phase 5 | 튜닝 | 채택
- 진단: Q-72. 수호 서약이 압박 방패(아이템)/요새(전직)의 2타 기절을 3타로 덮어 그 선택을 무효로 만듦. #1.116 은 random .051 로 롤백했고 #1.130 뒤 random .049 라 재시도
- 가설: 서약 적용 시 더 짧은 기절 주기를 유지하면 아이템/전직 선택이 살아나고 통과 항목은 유지된다
- 변경: src/systems/meta.ts (onWaveStart), tests/meta.test.ts
- 결과(시드 20261202, #1.130 대비, 전체 규모 random/greedy 2000, optimal 300 = 70+80+80+70 분할, 비공식): random .049→.050 (100/2000, 상한에 정확히 걸림), greedy .278→.285, optimal .693→.687, top_build .125→.121, skill_winrate_delta .120→.122, skill_gap .415→.401, build_entropy 3.722→3.721, decision_spread .0053→.0053, dry 4→4, run_minutes 26.09. crash/무한루프 0, 테스트 82/82, 빌드/린트 통과
- 판정: 선택이 조용히 무효가 되는 결함 수정이고 통과 항목이 모두 범위 안 → 채택. 개선 방향 지표는 좋아지지 않음 (skill_gap -.014, 오차 안)
- 다음: random 여유 0. 체크포인트 cp-1.131

## #1.132 | Phase 5 | 튜닝 | 롤백
- 진단: 전직 정보가 칸에 저장돼 전직한 유닛을 맞바꾸면 전직이 풀리고, 같은 유닛이 그 칸에 돌아오면 다시 붙음. 화면에는 이 결과가 예고되지 않음
- 가설: 맞바꾸기에서 전직이 유닛을 따라가면(core 에 행동 후 훅 추가) 선택이 조용히 사라지지 않고 통과 항목은 유지된다
- 변경: src/core/systems.ts, game.ts (afterAction), src/systems/evolution.ts, tests/evolution.test.ts
- 결과(시드 20261202, #1.131 대비, random/greedy 2000, optimal 300 = 75+80+75+70 분할, 비공식): random .050→.041, greedy .285→.291, optimal .687→.647 (CI .59~.70), skill_gap .401→.356, build_entropy 3.72→3.68, top_build .121→.144, skill_winrate_delta .122→.126, decision_spread .0053→.0052, dry 4→4, run_minutes 26.0. 테스트 83/83, 빌드/린트 통과
- 판정: 통과 항목은 범위 안이지만 개선 방향 2개가 하락하고 top_build 가 상한에 가까워짐. 칸 단위 전직은 코드에 적힌 설계이기도 해 애매함 → 롤백
- 다음: 규칙은 두고, 맞바꾸기 선택지에 전직 변화를 예고 (analysis/cmp.ts 는 비교 도구로 남김)

## #1.133 | Phase 5 | 폴리시 | 채택
- 진단: 맞바꾸면 전직이 풀리거나 예전 칸의 전직이 다시 붙는데 버튼에는 칸 이름만 있음 (#1.132 후속)
- 가설: 맞바꾸기 버튼에 전직 변화를 덧붙이면 규칙 변경 없이 모르고 잃는 일이 없어진다
- 변경: src/render/panel.ts (swapNote), controller.ts (panel: 복제한 런에서 core 로 미리 실행), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 83/83, 빌드/린트 통과
- 판정: 채택
- 다음: 전직 버튼의 설명은 기본 유닛 기준이라, 서약/아이템이 있는 칸에서는 실제 결과와 다름

## #1.134 | Phase 5 | 폴리시 | 채택
- 진단: 전직 버튼은 기본 유닛 대비 설명이라, 사수 서약을 고른 뒤 속사수 전직처럼 실제로는 아무것도 안 바뀌는 선택이 이득처럼 보임
- 가설: 전직 전후 fx 를 core 로 미리 계산해 다를 때 이 칸의 실제 결과를 쓰면 규칙 변경 없이 헛선택이 드러난다
- 변경: src/render/panel.ts (evolveNote), controller.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 84/84, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 서약의 cdAdd 가 전직의 cdAdd 를 덮는 규칙 자체 (속사수/성벽이 무효, 관통수/요새의 비용이 줄어듦)

## #1.135 | Phase 5 | 튜닝 | 롤백
- 진단: 서약의 cdAdd 가 전직의 cdAdd 를 덮어 속사수/성벽 전직이 무효가 되고 관통수/요새의 비용은 줄어듦
- 가설: 전직이 바꾼 간격 위에 서약 비용을 더하면 모든 선택이 효과를 갖고 skill_gap 이 올라가며 통과 항목은 유지된다
- 변경: src/systems/meta.ts (onWaveStart), tests/meta.test.ts, tests/render/smoke.test.ts
- 결과(시드 20261202, #1.131 대비, random/greedy 2000, optimal 300 = 75+80+75+70 분할, 비공식): random .050→.048, greedy .285→.254, optimal .687→.663 (CI .61~.71), skill_gap .401→.409, build_entropy 3.721→3.719, top_build .121→.141, skill_winrate_delta .122→.113, decision_spread .0053→.0053, dry 4→4, run_minutes 26.15. 테스트 85/85, 빌드/린트 통과
- 판정: 통과 항목은 범위 안이지만 개선 방향은 사실상 그대로이고 greedy 하락 폭이 큼. 관통수+서약처럼 순손해인 조합도 새로 생김. 헛선택은 #1.134 화면 표시로 드러남 → 롤백
- 다음: 잭팟 선택지가 유닛 이름만 보여 결과(레벨업/교체/만렙 헛사용)를 알 수 없음

## #1.136 | Phase 5 | 폴리시 | 채택
- 진단: 잭팟 버튼은 유닛 이름만 보여 레벨업인지, 키운 유닛을 잃는지, 만렙이라 헛쓰는지 알 수 없음
- 가설: 복제한 런에서 미리 실행한 결과를 버튼에 쓰면 규칙 변경 없이 잭팟 사용의 근거가 생긴다
- 변경: src/render/panel.ts (jackpotNote), controller.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 85/85, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 다음 체크포인트는 #1.141. 화면 겹침(버튼 2~3줄)은 여전히 확인 필요 (Q-68)

## #1.137 | Phase 5 | 폴리시 | 채택
- 진단: 행동 아이템은 시너지/서약/전직에 이미 덮이면 사도 아무것도 안 바뀌는데(엘프 2기 줄의 관통 사격 등) 구매/교환 버튼에는 일반 설명만 있음
- 가설: 복제한 런에서 구매를 미리 실행해 달라지는 칸 수를 버튼에 쓰면 규칙 변경 없이 헛구매가 드러난다
- 변경: src/render/panel.ts (itemNote), controller.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 86/86, 빌드/린트 통과. 화면은 눈으로 확인 못 함 (브라우저 캡처 도구가 권한에서 막힘)
- 판정: 채택
- 다음: 홀드의 실제 규칙(홀드한 열은 레벨이 안 오르고 라인 판정에만 쓰임)이 화면에 안 보임

## #1.138 | Phase 5 | 폴리시 | 채택
- 진단: 홀드한 열은 레벨이 안 오르고 라인 판정에만 쓰이며, 있는 유닛은 다른 심볼에 덮이지 않는데 화면 어디에도 안 적혀 있음
- 가설: 하단 안내를 상태(첫 스핀 전/추가 스핀/홀드 선택)에 맞춰 바꾸면 규칙 변경 없이 홀드를 고를 근거가 생긴다
- 변경: src/render/panel.ts (hintText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 87/87, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 구조 가설 1건 (optimize: skill_gap)

## #1.139 | Phase 5 | 압박 | 롤백
- 진단: 보류가 아닌 미통과 없음 → optimize(skill_gap). 군주의 부하는 무작위 레인에 나와서 보스전에서 레인 균형을 맞출 이유가 약함
- 가설: 부하를 살아있는 유닛이 가장 적은 레인에 소환하면 빈 곳을 메우는 배치가 중요해져 skill_gap 이 올라가고 통과 항목은 유지된다
- 변경(롤백됨): src/core/battle.ts (warlordExtras 소환 레인), src/render/panel.ts, tests/core/battle.test.ts
- 결과(시드 20261202, #1.131 대비, 2000런): random .050→.051 (상한 .05 이탈), greedy .285→.276. optimal 은 측정 안 함. crash 0, 테스트 88/88
- 판정: 통과 항목 이탈 → 롤백. 한쪽 레인으로 몰린 부하는 범위 공격에 같이 맞아 압박이 아닐 수도 있음 (확인 안 함)
- 다음: random 여유 0 이라 random 에게 유리해질 수 있는 변경은 먼저 2000런으로 거름

## #1.140 | Phase 5 | 폴리시 | 채택
- 진단: 스핀이 진형에 무엇을 남겼는지(레벨업, 만렙 초과 정수, 소득 없음과 잭팟 게이지)가 라인 배너 말고는 안 보임
- 가설: 스핀 직후 하단 안내에 결과 요약을 쓰면 규칙 변경 없이 추가 스핀/전투 선택의 근거가 생긴다
- 변경: src/render/panel.ts (spinText, hintText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 88/88, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: #1.141 뒤 체크포인트

## #1.141 | Phase 5 | 정리 | 채택
- 진단: 복잡도 예산 판정용 콘텐츠 규모에서 아이템 수가 항상 0 으로 보고됨 (items_max 40 검사가 실제로는 아무것도 안 봄)
- 가설: sys.items 가 켜지면 아이템 데이터 수를 세면 게임 변화 없이 예산 판정이 실제 값을 본다
- 변경: src/sim/setup.ts (contentStats), tests/items.test.ts
- 결과: items 0→4 (상한 40). random .050, greedy .285 (시드 20261202, 2000런 재측정, #1.131 과 일치). core/systems/content/bots 무변경이라 optimal 은 재측정 안 함. 테스트 89/89, 빌드/린트 통과
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.141

## #1.142 | Phase 5 | 압박 | 롤백
- 진단: 보류가 아닌 미통과 없음, random 이 상한 .05 에 걸려 여유 0 → 행동 기반 압박으로 여유와 optimize(skill_gap) 를 같이 노림
- 가설: 파쇄자의 파급 피해가 같은 레인 바로 뒤 열까지 닿으면 뒤 칸 배치를 따져야 해서 skill_gap 이 올라가고 random 에 여유가 생긴다
- 변경(롤백됨): src/core/battle.ts (smasher 파급 범위)
- 결과(시드 20261202, #1.131 대비, random/greedy 2000, optimal 300 = 64+80+80+76 분할, 비공식): random .050→.041, greedy .285→.264, optimal .687→.673 (CI .62~.72), skill_gap .401→.409, build_entropy 3.72→3.69, top_build .121→.149, skill_winrate_delta .122→.116, decision_spread .0053→.0054, dry 4→4, crash 0
- 판정: 개선 방향은 오차 안이고 우선 지표 top_build_share 가 상한(.15) 바로 밑까지 악화 → 롤백
- 다음: 정보 전달 (경제: 이자 규칙이 화면에 없음)

## #1.143 | Phase 5 | 폴리시 | 채택
- 진단: 골드를 남기면 이자가 붙는데(스핀을 더 돌릴지의 핵심 근거) 화면 어디에도 안 보임
- 가설: 상태 줄에 전투 뒤 받는 골드와 이자를 쓰면 규칙 변경 없이 경제 결정의 근거가 생긴다
- 변경: src/systems/agency.ts (수입 계산을 waveIncome 으로 분리, 동작 동일), src/render/panel.ts (statusLines), tests/render/smoke.test.ts
- 결과(시드 20261202, 2000런): random .050, greedy .285 (#1.131 과 일치). optimal 은 규칙 동일이라 재측정 안 함. 테스트 90/90, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 칸 선택 안내가 첫 스핀 전에는 안 뜸 (전직/잭팟은 그때도 가능)

## #1.144 | Phase 5 | 폴리시 | 채택
- 진단: "칸을 누르면" 안내가 첫 스핀 뒤에만 떠서, 웨이브 시작 때 가능한 전직/잭팟을 모르고 지나침. 문구는 불가능한 행동까지 나열
- 가설: 합법 행동에서 칸 행동을 골라 안내하면 규칙 변경 없이 선택지가 있다는 것이 드러난다
- 변경: src/render/panel.ts (cellHint), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 91/91, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 와일드 아이템을 사도 어느 칸이 와일드인지 판에 안 보임

## #1.145 | Phase 5 | 폴리시 | 채택
- 진단: 와일드 아이템은 칸 하나의 라인 판정을 바꾸는데 판에는 아무 표시가 없어 홀드/라인을 노릴 때 이름("A후열")을 칸으로 직접 옮겨 읽어야 함
- 가설: 와일드 칸에 안쪽 테두리와 W 를 그리면 규칙 변경 없이 노릴 라인이 보인다
- 변경: src/render/panel.ts (wildCells, itemText), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 92/92, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 패배 화면에 어디가 뚫렸는지가 안 남음

## #1.146 | Phase 5 | 폴리시 | 채택
- 진단: 패배 화면은 웨이브 번호만 보여 어느 레인이 무엇에 뚫렸는지 알 수 없음 (레인별 돌파 표시는 준비 단계에만 있음)
- 가설: 종료 배너 둘째 줄에 마지막 돌파(승리면 남은 라이프)를 쓰면 규칙 변경 없이 다음 런에서 고칠 점이 남는다
- 변경: src/render/panel.ts (overText), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 92/92, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 구조 가설 (optimize: skill_gap). 다음 체크포인트 #1.151

## #1.147 | Phase 5 | 압박 | 롤백
- 진단: 보류가 아닌 미통과 없음 → optimize(skill_gap). 곡사가 저지 유닛 바로 뒤만 맞혀서 후열에 누구를 두는지에 대한 압박이 약함
- 가설: 침뱉이 곡사가 레인의 가장 뒤 유닛을 맞히면 후열 배치를 따져야 해서 skill_gap 이 올라가고 통과 항목은 유지된다
- 변경(롤백됨): src/core/battle.ts (spitter 대상), src/render/panel.ts, tests/core/battle.test.ts
- 결과(시드 20261202, #1.131 대비, random/greedy 2000, optimal 300 = 75x4 분할, 비공식): random .050→.050, greedy .285→.287, optimal .687→.683 (CI .63~.73), skill_gap .401→.396, build_entropy 3.72→3.71, top_build .121→.127, skill_winrate_delta .122→.123, decision_spread .0053→.0053, dry 4→4, crash 0, 테스트 92/92
- 판정: 목표 메트릭 개선 없음 (전부 오차 안) → 롤백
- 다음: 정보 전달 (연장전 규칙이 전투 화면에 안 보임)

## #1.148 | Phase 5 | 폴리시 | 채택
- 진단: 연장전(회복 불가, 감속 무효, 적이 저지를 무시)은 전투 결과를 크게 바꾸는데 전투 화면에 예고도 표시도 없어 방어선이 갑자기 뚫리는 것처럼 보임
- 가설: 전투 시간 아래에 연장전까지 남은 시간과 시작 뒤의 규칙을 쓰면 규칙 변경 없이 돌파 이유가 읽힌다
- 변경: src/render/panel.ts (overtimeText), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 93/93, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 도약꾼이 도약을 남겨 뒀는지 화면에서 구분이 안 됨

## #1.149 | Phase 5 | 폴리시 | 채택
- 진단: 도약꾼은 처음 만난 저지 유닛을 한 번 넘는데, 이미 뛴 개체와 아닌 개체가 화면에서 같아 보임
- 가설: 도약을 남긴 적 아래에 "도약"을 쓰면 규칙 변경 없이 어느 적이 앞 유닛을 넘을지 읽힌다
- 변경: src/render/viewmodel.ts (battleView label), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 94/94, 빌드/린트 통과. 화면은 눈으로 확인 못 함 (적이 몰리면 글자가 겹칠 수 있음)
- 판정: 채택
- 다음: 침뱉이의 남은 곡사 탄 수가 안 보임

## #1.150 | Phase 5 | 폴리시 | 채택
- 진단: 침뱉이는 탄이 남은 동안만 뒤 유닛을 맞히고 그 뒤에는 다가와 근접하는데, 남은 탄이 화면에 없음
- 가설: 침뱉이 아래에 남은 탄 수를 쓰면 규칙 변경 없이 곡사가 언제 끝나는지 읽힌다
- 변경: src/render/viewmodel.ts (battleView label), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 95/95, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 군주의 소환/레인 이동 시점이 안 보임. 그 뒤 10회 단위 체크포인트

## #1.151 | Phase 5 | 폴리시 | 채택
- 진단: 군주의 소환과 레인 이동은 주기가 정해져 있는데 전투 화면에는 이름만 있어 다음 압박 시점을 알 수 없음
- 가설: 보스 이름 뒤에 다음 소환/이동까지 남은 초를 쓰면 규칙 변경 없이 보스전의 흐름이 읽힌다
- 변경: src/render/viewmodel.ts (bossLabel), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 96/96, 빌드/린트 통과. 화면은 눈으로 확인 못 함 (등장 직후에는 긴 이름표가 오른쪽 끝에서 잘릴 수 있음)
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.151

## #1.152 | Phase 5 | 폴리시 | 채택
- 진단: 군주는 전장 오른쪽 끝에서 등장해서 가운데 정렬한 긴 이름표(소환/이동 타이머)가 화면 밖으로 잘림 (#1.151 에서 확인 못 한 위험, 좌표 계산상 발생)
- 가설: 가운데 정렬 문구의 중심 x 를 화면 안쪽으로 당기면 규칙 변경 없이 타이머가 등장 직후부터 읽힌다
- 변경: src/render/viewmodel.ts (clampCenterX), main.ts, theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 97/97, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 서약 버튼이 지금 진형에 미치는 영향을 안 알려 줌

## #1.153 | Phase 5 | 폴리시 | 채택
- 진단: 서약 버튼은 기본 유닛 대비 수치만 보여서, 유닛이 놓인 뒤에는 지금 진형의 몇 칸이 바뀌는지 알 수 없음 (구매/교환 버튼에는 이미 있음)
- 가설: 서약 버튼에도 복제 런에서 계산한 "지금 N칸 달라짐"을 붙이면 규칙 변경 없이 서약을 고를지 판단할 수 있다
- 변경: src/render/panel.ts (formationNote), controller.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 98/98, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 가득 찬 잭팟 게이지가 소득 있는 스핀에 사라지는 규칙이 화면에 없음

## #1.154 | Phase 5 | 폴리시 | 채택
- 진단: 잭팟 게이지는 숫자만 보여서 차는 조건을 알 수 없고, 가득 찬 게이지를 안 쓰고 돌리면 소득 있는 스핀에 0 이 되는 것도 화면에 없음
- 가설: 게이지 줄에 차고 비는 조건을 쓰고 가득 차면 사라지는 조건을 알리면 규칙 변경 없이 잭팟을 놓치지 않는다
- 변경: src/render/panel.ts (gaugeText, 게이지를 첫 줄에서 셋째 줄로 옮겨 서약 이름과 합침), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 99/99, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 패널 라벨을 매 프레임 다시 시뮬레이션해서 만드는 비용

## #1.155 | Phase 5 | 폴리시 | 채택
- 진단: 화면은 매 프레임 panel() 을 부르고, panel() 은 항목마다 런을 복제해 미리 실행함 (상태가 그대로여도 반복)
- 가설: 모드/선택/런 내용을 키로 결과를 재사용하면 규칙과 표시 변화 없이 준비 화면의 프레임 비용이 줄어든다
- 변경: src/render/controller.ts (panelCache, buildPanel), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. Node 측정(항목 10개) panel() 호출당 0.334ms → 0.003ms (절대 이득은 작음). 테스트 100/100, 빌드/린트 통과. 브라우저 프레임은 안 잼
- 판정: 채택
- 다음: 문구마다 매 프레임 새 TextStyle 을 넣는 비용

## #1.156 | Phase 5 | 폴리시 | 채택
- 진단: 문구를 그릴 때마다 새 TextStyle 을 만들어 넣어서, Pixi 의 style setter 가 내용이 같아도 매 프레임 갱신을 검
- 가설: 크기/색/굵기별 스타일을 공유하고 바뀔 때만 넣으면 보이는 것은 그대로이고 불필요한 글자 갱신이 사라진다
- 변경: src/render/main.ts (style 캐시)
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 100/100, 빌드/린트 통과. 근거는 Pixi 소스(AbstractText 의 style setter)이고 브라우저 프레임 시간과 화면은 확인 못 함
- 판정: 채택
- 다음: 보류가 아닌 미통과 없음. 구조 가설(skill_gap) 또는 정보 전달. 다음 체크포인트 #1.161

## #1.157 | Phase 5 | 폴리시 | 채택
- 진단: 적이 어느 레인으로 새도 라이프 감소 문구가 항상 A레인 위쪽에 떠서, 전투 중에 뚫린 레인을 잘못 읽게 됨
- 가설: leak 이벤트에 레인과 적 id 를 실으면 규칙 변경 없이 돌파한 레인 높이에 문구가 뜬다
- 변경: src/core/types.ts, battle.ts (이벤트 필드만 추가), src/render/viewmodel.ts, controller.ts (적 목록 스냅샷 우회 삭제), tests/render/smoke.test.ts
- 결과: 이벤트는 런 상태/해시에 안 들어가고 시뮬은 recordEvents=false → 메트릭 불변. 테스트 101/101, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 방벽에 전부 막힌 타격이 0 으로 뜸

## #1.158 | Phase 5 | 폴리시 | 채택
- 진단: 방벽병의 방벽이 타격을 전부 흡수하면 피해 문구가 0 으로만 떠서, 왜 안 깎이는지 알 수 없음
- 가설: 피해 0 인 타격을 방벽 색의 "방벽" 문구로 바꾸면 규칙 변경 없이 방벽병의 압박이 읽힌다
- 변경: src/render/viewmodel.ts (eventPopup), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 102/102, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: Ctrl+F 같은 브라우저 단축키와 키 반복이 게임 행동을 실행함

## #1.159 | Phase 5 | 폴리시 | 채택
- 진단: 키 입력이 조합키를 안 가려서 Ctrl+F(찾기)가 전투를 시작하고, Space 를 누르고 있으면 키 반복으로 골드를 쓰는 스핀이 연달아 나감
- 가설: 조합키와 반복 입력을 무시하면 규칙 변경 없이 의도하지 않은 되돌릴 수 없는 행동이 사라진다
- 변경: src/render/input.ts (신규, keyCommand), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 103/103, 빌드/린트 통과. 브라우저에서 직접 눌러 보지는 못함
- 판정: 채택
- 다음: 새 런 [N] 은 한 번 누르면 진행 중인 런이 바로 사라짐

## #1.160 | Phase 5 | 폴리시 | 채택
- 진단: 새 런은 버튼/N 키를 한 번 누르면 확인 없이 실행돼서, 20분 넘는 진행 중인 런이 오조작 한 번에 사라짐
- 가설: 진행 중인 런은 3초 안에 한 번 더 눌러야 버리게 하면 규칙 변경 없이 오조작 손실이 사라진다 (시작 직후와 종료 화면은 바로 새 런)
- 변경: src/render/controller.ts (requestRestart), main.ts (버튼 문구), theme.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 104/104, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 회복량이 반올림해 0 이면 "+0" 이 뜰 수 있는지 확인. #1.161 은 체크포인트

## #1.161 | Phase 5 | 폴리시 | 채택
- 진단: 전투를 멈출 수 없어서 #1.149~#1.151 에서 붙인 이름표(도약/남은 탄/군주 타이머)를 읽을 틈이 없음
- 가설: 표시 시간만 멈추는 일시정지를 넣으면 규칙 변경 없이 전투 상황을 읽을 수 있다
- 변경: src/render/controller.ts (paused), input.ts (P), main.ts (정지/계속 버튼, 팝업 시간 정지), tests/render/smoke.test.ts, analysis/popzero.ts (보조 진단)
- 결과: 일시정지 후 끝낸 런의 상태 해시가 step() 기반 런과 일치. 규칙 무변경 → 메트릭 불변. 테스트 105/105, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 앞 항목의 "+0" 확인: 40시드 단순 진행에서 0 으로 반올림되는 회복 2/16910, 타격 37/92471 (analysis/popzero.ts). 드물어서 고치지 않음
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.161

## #1.162 | Phase 5 | 폴리시 | 채택
- 진단: 홀드 안내가 "그 열은 레벨이 안 올라"라고 했는데, core 는 홀드한 열도 라인이 되면 그 칸 유닛을 올림. 라인이 무엇을 주는지도 안내에 없었음
- 가설: 안내를 실제 규칙(배치/스택 없음, 라인이면 Lv+1)대로 고치면 규칙 변경 없이 홀드로 라인을 노리는 이유가 보인다
- 변경: src/render/panel.ts (hintText), tests/render/smoke.test.ts (홀드 열 라인 레벨업 테스트)
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 106/106, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 상점은 살 수 있을 때만 보여서 코인/정수를 무엇에 모으는지 알 수 없음

## #1.163 | Phase 5 | 폴리시 | 채택
- 진단: 상점은 살 수 있을 때만 버튼으로 나와서, 그 전에는 이번 웨이브에 무엇이 있고 코인/정수가 얼마나 필요한지 알 수 없음. 슬롯이 찬 뒤에는 코인 대신 정수가 필요한 것도 안 보임
- 가설: 못 사는 동안에는 상태 줄에 진열품과 필요한 재화를 보여주면 규칙 변경 없이 스핀(골드/정수)과 아이템 계획을 세울 수 있다
- 변경: src/render/panel.ts (shopText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 107/107, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 전직은 Lv4 가 되어 버튼이 뜨기 전까지 있는 줄 알 수 없음

## #1.164 | Phase 5 | 폴리시 | 채택
- 진단: 전직은 Lv4 가 되어 버튼이 뜨기 전까지 어디에도 안 나와서, 어느 칸을 키워야 하는지 계획할 수 없음
- 가설: 레벨이 모자란 칸을 골랐을 때 필요한 레벨과 갈래 이름을 알리면 규칙 변경 없이 전직을 노릴 수 있다
- 변경: src/render/panel.ts (evolveHint), main.ts (칸 선택 설명 뒤에 붙임), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 108/108, 빌드/린트 통과. 화면은 눈으로 확인 못 함 (설명 줄이 길어짐)
- 판정: 채택
- 다음: 정수가 상한일 때도 스핀 결과가 "만렙 초과 n(정수)"라고 해서 쌓인 것처럼 읽힘

## #1.165 | Phase 5 | 폴리시 | 채택
- 진단: 정수가 상한이어서 초과분이 버려져도 스핀 결과가 "만렙 초과 n(정수)"라고 해서 쌓인 것처럼 읽힘
- 가설: 상한에 닿아 있으면 "정수 가득, 넘친 건 버려져"라고 알리면 규칙 변경 없이 정수를 쓸(아이템 교환) 때가 보인다
- 변경: src/render/panel.ts (spinText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 108/108, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 군주가 소환한 부하는 예고에 없던 적이 말없이 나타남

## #1.166 | Phase 5 | 폴리시 | 채택
- 진단: 군주가 소환한 부하는 웨이브 예고에 없던 적인데 아무 알림 없이 나타남 (레인 이동은 이미 알림)
- 가설: 소환 이벤트에 "소환!" 문구를 나타난 레인에 띄우면 규칙 변경 없이 어느 레인에 증원이 왔는지 보인다
- 변경: src/render/viewmodel.ts (eventPopup), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 109/109, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 보류가 아닌 미통과 없음. 구조 가설(skill_gap, build_entropy) 또는 정보 전달. 다음 체크포인트 #1.171

## #1.167 | Phase 5 | 폴리시 | 채택
- 진단: 방패병은 받는 피해가 줄어드는 유닛인데 칸 설명에는 타격과 기절만 나와서, 앞에 세우는 이유가 안 보임
- 가설: 칸 설명에 armor 에서 읽은 감소율을 쓰면 규칙 변경 없이 저지 유닛 배치의 근거가 보인다
- 변경: src/render/panel.ts (unitText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 110/110, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 쓰러진 유닛이 다음 웨이브에 돌아오는지 화면 어디에도 안 나옴

## #1.168 | Phase 5 | 폴리시 | 채택
- 진단: 전투에서 쓰러진 유닛이 다음 웨이브에 돌아오는지 화면 어디에도 안 나와서, 잃은 것으로 읽고 스핀/배치를 판단할 수 있음
- 가설: 유닛이 쓰러진 다음 웨이브 시작 안내에 다시 일어난다고 알리면 규칙 변경 없이 전투 손실이 라이프뿐인 것이 보인다
- 변경: src/render/panel.ts (hintText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 111/111, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 진형이 다 자라면 스핀 없이 전투할 수 있는데 안내는 스핀만 말함

## #1.169 | Phase 5 | 폴리시 | 채택
- 진단: 진형이 다 자라면 스핀 없이 전투할 수 있는데 하단 안내는 스핀만 말해서, 필수가 아닌 스핀을 돌리게 됨
- 가설: 스핀 전에 전투가 합법이면 안내가 그것을 알려서 규칙 변경 없이 건너뛰기를 쓸 수 있다
- 변경: src/render/panel.ts (hintText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 112/112, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 첫 스핀 전에는 홀드/맞바꾸기가 남은 횟수만 보이고 왜 못 쓰는지 안 나옴

## #1.170 | Phase 5 | 폴리시 | 채택
- 진단: 상태 줄에 홀드/맞바꾸기 남은 횟수가 첫 스핀 전에도 보이는데, 그때는 버튼이 잠겨 있고 이유가 안 나옴
- 가설: 첫 스핀 전에는 "첫 스핀 뒤부터"라고 붙이면 규칙 변경 없이 언제 쓰는 자원인지 보인다
- 변경: src/render/panel.ts (statusLines), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 113/113, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 서약은 런당 하나인데 버튼에 안 나옴. #1.171 은 체크포인트

## #1.171 | Phase 5 | 폴리시 | 채택
- 진단: 서약은 런당 하나만 고를 수 있는데 버튼에는 안 나와서, 되돌릴 수 있는 선택으로 읽힘
- 가설: 서약 버튼이 있는 동안 패널 위에 "런당 하나, 못 바꿔"를 띄우면 규칙 변경 없이 고르는 시점을 판단할 수 있다
- 변경: src/render/panel.ts (vowHint), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 114/114, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.171

## #1.172 | Phase 5 | 폴리시 | 채택
- 진단: 화면 문구의 겹침/잘림을 한 번도 따져보지 않음. analysis/layout.ts(추정 글자 폭, 200런의 실제 상태)로 훑으니 맞바꾸기 버튼만 버튼 폭(300px)을 최대 102px 넘음 (전직한 두 유닛을 바꾸면 "풀림/붙음" 네 토막)
- 가설: 풀리면서 다른 전직이 붙는 유닛은 "전직 A→B" 한 토막으로 쓰면 규칙 변경 없이 버튼 안에 들어오고 무엇이 바뀌는지 읽힌다
- 변경: src/render/panel.ts (swapNote), tests/render/smoke.test.ts, analysis/layout.ts (신규, 진단 전용)
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 추정 초과 1칸(996회) → 0. 테스트 115/115, 빌드/린트 통과. 실제 화면 폭은 눈으로 확인 못 함 (추정치)
- 판정: 채택
- 다음: 전투 중에도 상단이 지금 싸우는 웨이브를 "다음:"이라고 부르는지 확인

## #1.173 | Phase 5 | 폴리시 | 채택
- 진단: 웨이브 번호는 전투가 끝나야 넘어가는데 상단은 전투 중에도 지금 싸우는 웨이브의 적을 "다음:"이라고 부름 (다음 웨이브 예고로 읽힘)
- 가설: 전투 중에는 "지금:"으로 부르면 규칙 변경 없이 눈앞의 적 목록과 다음 대비를 헷갈리지 않는다
- 변경: src/render/panel.ts (waveText 로 분리), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 116/116, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 스핀 연출 중에 상태 줄(잭팟 게이지, 정수)이 결과를 먼저 알려주는지 확인

## #1.174 | Phase 5 | 폴리시 | 채택
- 진단: core 는 스핀을 누르는 순간 결과를 확정하는데 상태 줄/상단이 그 값을 바로 읽어서, 릴이 도는 동안 잭팟 게이지와 정수가 결과(소득 없음/만렙 초과)를 먼저 알려줌
- 가설: 릴이 다 멈출 때까지 스핀 직전의 관측을 그리면 규칙 변경 없이 릴이 결과를 처음 보여주는 곳이 된다
- 결정: 비용(골드)도 같이 멈춘 뒤에 반영 (항목별로 섞지 않고 관측 하나를 통째로 늦춤)
- 변경: src/render/controller.ts (shownObs), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 117/117, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 전투 중 상태 줄이 준비 단계 안내(스핀 비용, 게이지 사용법)를 그대로 띄우는지 확인

## #1.175 | Phase 5 | 폴리시 | 채택
- 진단: 전투 중에도 상태 줄이 가득 찬 게이지를 "지금 칸을 눌러 써"라고 하고 홀드/맞바꾸기에 "첫 스핀 뒤부터"를 붙임. 전투 중에는 칸을 누를 수도 스핀할 수도 없음
- 가설: 전투 중에는 게이지는 "전투 뒤에"로 바꾸고 첫 스핀 안내를 빼면 규칙 변경 없이 할 수 없는 행동을 재촉하지 않는다
- 변경: src/render/panel.ts (statusLines, gaugeText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 118/118, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 보류가 아닌 미통과 없음. 화면 눈 확인은 Q-86. 구조 가설(skill_gap, build_entropy)은 optimal 측정 시간(약 30분)을 먼저 잡고 시작. 다음 체크포인트 #1.181

## #1.176 | Phase 5 | 폴리시 | 채택
- 진단: core 는 라이프를 전투가 끝날 때 깎아서, 전투 중에 적이 돌파해도 상단 라이프가 그대로임 (팝업 "-1" 만 뜨고, 위험 색도 늦게 바뀜)
- 가설: 전투 중에는 라이프를 지금까지 돌파한 만큼 빼서 보이면 규칙 변경 없이 얼마나 버틸 수 있는지 바로 읽힌다
- 변경: src/render/controller.ts (shownObs), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 119/119, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 런이 끝난 화면의 상태 줄이 할 수 없는 행동을 재촉하는지 확인

## #1.177 | Phase 5 | 폴리시 | 채택
- 진단: 런이 끝난 화면에도 상태 줄이 "다음 스핀 비용", "첫 스핀 뒤부터", 상점 진열, "지금 칸을 눌러 써"를 띄움. 끝난 런에서는 할 수 없는 것들
- 가설: 끝난 런은 마지막 아이템과 서약 한 줄만 남기면 규칙 변경 없이 할 수 없는 행동을 재촉하지 않고 구성은 돌아볼 수 있다
- 변경: src/render/panel.ts (statusLines, buildLine, vowName), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 120/120, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 스핀 연출 중에 어느 열을 홀드했는지 표시가 남는지 확인

## #1.178 | Phase 5 | 폴리시 | 채택
- 진단: 스핀을 누르면 holdMask 가 바로 비워져서, 릴이 도는 동안 어느 열을 지키는지 칸 테두리 표시가 사라짐
- 가설: 연출 동안은 그 스핀이 지킨 열을 계속 두르면 규칙 변경 없이 왜 그 열만 안 도는지 읽힌다
- 변경: src/render/controller.ts (shownHoldMask), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 120/120, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 골드가 모자라 스핀이 잠겼을 때 안내가 이유를 말하는지 확인

## #1.179 | Phase 5 | 폴리시 | 채택
- 진단: 골드가 모자라 스핀이 잠겨도 상태 줄은 "다음 스핀 N" 만 보이고, 하단 안내는 "전투를 시작하거나 더 돌려"라고 함
- 가설: 비용이 모자라면 "골드 부족"을 붙이고 스핀이 합법이 아니면 안내가 전투만 말하면, 규칙 변경 없이 버튼이 잠긴 이유가 읽힌다
- 변경: src/render/panel.ts (statusLines, hintText), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 121/121, 빌드/린트 통과, layout.ts 200런 추정 폭 초과 0. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 스핀 연출 중에 다음 웨이브 예고(적 설명, 레인 예고)가 사라지는지 확인

## #1.180 | Phase 5 | 폴리시 | 채택
- 진단: 스핀을 누르면 릴이 도는 동안 적 설명, 레인별 예고, 지난 돌파 문구가 사라졌다 다시 나옴. 스핀은 다음 웨이브를 안 바꾸는데 깜빡여서 읽던 것이 끊김
- 가설: 예고를 스핀 연출 중에도 남기면 규칙 변경 없이 결과를 기다리며 다음 웨이브를 계속 읽을 수 있다
- 변경: src/render/controller.ts (showsForecast), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 121/121, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: #1.181 은 10회 단위 체크포인트

## #1.181 | Phase 5 | 폴리시 | 채택
- 진단: 단축키가 e.key 만 봐서, 한글 입력 상태에서는 F/S/N/P 가 자모('ㄹ' 등)나 'Process' 로 와 아무 일도 안 함
- 가설: key 가 영문/숫자/공백이 아닐 때만 물리 키 위치(e.code)로 읽으면 규칙 변경 없이 한/영 상태와 무관하게 단축키가 먹고, 다른 영문 배열의 동작은 그대로다
- 변경: src/render/input.ts (pressed), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 122/122, 빌드/린트 통과. 실제 브라우저의 IME 입력은 확인 못 함
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.181, 이어서 마우스 오른쪽/가운데 버튼이 골드를 쓰는지 확인

## #1.182 | Phase 5 | 폴리시 | 채택
- 진단: 화면의 pointerdown 이 버튼 종류를 안 봐서, 오른쪽/가운데 클릭으로도 스핀(골드 소모)/전투/구매가 실행됨
- 가설: 주 버튼(왼쪽 클릭/터치)만 받으면 규칙 변경 없이 의도하지 않은 클릭이 골드를 쓰지 않는다
- 변경: src/render/input.ts (isPrimaryPress), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 123/123, 빌드/린트 통과. 실제 브라우저 클릭은 확인 못 함
- 판정: 채택
- 다음: 전투를 정지해도 눈앞의 적이 무슨 행동을 하는지 읽을 방법이 없는지 확인

## #1.183 | Phase 5 | 폴리시 | 채택
- 진단: 적 행동 설명이 준비 단계에만 나와서, 전투 중 낯선 행동(방벽, 곡사, 강타)을 보고 정지해도 읽을 방법이 없음
- 가설: 정지한 전투에서 지금 웨이브의 설명을 다시 띄우면 규칙 변경 없이 눈앞의 압박이 무엇인지 확인할 수 있다
- 변경: src/render/controller.ts (showsEnemyText), main.ts, panel.ts (연장전 안내를 "적은 저지 무시"로 줄임), tests/render/smoke.test.ts, analysis/layout.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 124/124, 빌드/린트 통과. layout.ts 200런: 줄이기 전에는 군주 설명이 연장전 안내와 추정 15px 겹침(52회) → 0. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 고른 칸을 키보드로 풀 방법이 없는지, 죽은 코드(없는 아이템 extra_spin 처리)가 남았는지 확인

## #1.184 | Phase 5 | 정리 | 채택
- 진단: S4 아이템 시스템에 아이템 데이터에 없는 id(extra_spin)를 위한 추가 스핀 훅이 남아 있음 (실행돼도 항상 0)
- 가설: 지우면 규칙과 런 결과는 그대로이고 시스템 코드가 줄어든다 (tie_breaker: lines_of_code_in_systems)
- 변경: src/systems/items.ts (extraSpins 훅 삭제, -3줄)
- 결과: random/greedy 2000런(시드 20261202) 런 기록이 #1.181 시점과 완전 일치 (analysis/same.ts different=0/0). 승률 .050/.285 불변. optimal 은 같은 합법 행동을 쓰므로 재측정하지 않음. 테스트 124/124, 빌드/린트 통과
- 판정: 채택
- 다음: 고른 칸을 키보드로 풀 방법 확인

## #1.185 | Phase 5 | 폴리시 | 채택
- 진단: 고른 칸은 같은 칸을 다시 눌러야만 풀리고, 새 런 확인 대기는 시간이 지나야 풀림. 취소 키가 없음
- 가설: Esc 로 둘 다 풀면 규칙 변경 없이 잘못 고른 칸의 선택지(잭팟/전직)를 닫고 나올 수 있다
- 변경: src/render/input.ts, controller.ts (cancel), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 125/125, 빌드/린트 통과. 실제 브라우저 키 입력은 확인 못 함
- 판정: 채택
- 다음: 보류가 아닌 미통과 없음. optimize(skill_gap, build_entropy) 구조 가설은 random 여유 0 이라 random 2000런으로 먼저 거름

## #1.186 | Phase 5 | 튜닝 | ROLLBACK
- 진단: S5 의 heavy(중검) 전직은 공격 간격만 늘어나는(cdAdd 4) 순손해 분기라 검사 전직은 whirl 하나만 정답 (함정 선택지)
- 가설: heavy 에 "벤 적을 3 밀쳐냄(보스·연장전 제외)" 행동을 주면 검사 전직이 실제 선택이 되고 통과 항목은 유지된다
- 변경: src/core/battle.ts (cleave knockback), src/systems/evolution.ts
- 결과(시드 20261202, random 2000런, #1.185 대비): random .050→.0515 (103/2000, 상한 .05 이탈, 패→승 3 / 승→패 0). greedy/optimal 은 측정 안 함
- 판정: 통과 항목 이탈 → 롤백
- 다음: 같은 행동에 비용을 키운 안 (cdAdd 8)

## #1.187 | Phase 5 | 튜닝 | ROLLBACK
- 진단: #1.186 과 같음
- 가설: heavy 의 간격 비용을 cdAdd 4→8 로 키우면 밀쳐냄을 주고도 random 이 상한 안에 남는다
- 변경: src/core/battle.ts (cleave knockback 3), src/systems/evolution.ts (heavy cdAdd 8)
- 결과(시드 20261202, 2000런): random .050→.051 (102/2000, 상한 이탈), greedy .285→.285 (전직을 안 씀). optimal 은 측정 안 함
- 판정: 통과 항목 이탈 → 롤백. random 여유가 0 이라 순손해 분기를 쓸모 있게 만드는 변경은 모두 random 을 올림. 규칙은 두고 화면에서 알리는 쪽으로
- 다음: 손해만 있는 전직은 버튼에서 알 수 있게 표시

## #1.188 | Phase 5 | 폴리시 | 채택
- 진단: 중검, 공성포, (서약 없는) 요새 전직은 얻는 것 없이 느려지기만 하는데, 버튼에는 수치 변화만 있어 대가를 치르고 뭔가 얻는 것처럼 보임
- 가설: 이 칸의 전직 전후 fx 를 비교해 손해만이면 버튼에 "손해만"을 붙이면 규칙 변경 없이 모르고 약해지는 일이 없어진다
- 변경: src/render/panel.ts (onlyWorse), controller.ts, tests/render/smoke.test.ts, analysis/layout.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 126/126, 빌드/린트 통과. layout.ts 200런 넘침 0 (가장 좁은 줄 여유 16px, 추정). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 아이템 코인이 웨이브마다 얼마 들어오는지 화면에 없음

## #1.189 | Phase 5 | 폴리시 | 채택
- 진단: 골드는 전투 뒤 수입이 보이는데 아이템 코인은 현재 수만 있어, 몇 웨이브 뒤에 살 수 있는지 알 수 없음
- 가설: 코인 옆에 전투 뒤 수입을 쓰면 규칙 변경 없이 구매 시점을 계획할 수 있다
- 변경: src/render/panel.ts (statusLines), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 127/127, 빌드/린트 통과. layout.ts 200런 넘침 0 (상태 줄 여유 37px, 추정)
- 판정: 채택
- 다음: 칸을 골라도 레벨이 체력/공격을 얼마나 올리는지 어디에도 없음

## #1.190 | Phase 5 | 폴리시 | 채택
- 진단: 레벨업이 이 게임의 주 성장인데 한 단계가 체력/공격을 얼마나 올리는지 화면에 없어 잭팟, 맞바꾸기, 추가 스핀의 값을 가늠할 수 없음
- 가설: 고른 칸 설명에 지금 배수와 다음 배수를 core 계산식으로 쓰면 규칙 변경 없이 레벨의 값을 읽을 수 있다
- 변경: src/render/panel.ts (levelText), main.ts, tests/render/smoke.test.ts, analysis/layout.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 128/128, 빌드/린트 통과. layout.ts 200런 넘침 0 (방패병 줄은 여유 8px, 추정). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: #1.191 은 10회 단위 체크포인트

## #1.191 | Phase 5 | 폴리시 | 채택
- 진단: 전투 중 아군이 쓰러지면 도형이 흐려지기만 해서, 어느 순간 어느 칸이 뚫렸는지 놓치기 쉬움 (돌파/소환/레인 이동은 알림이 있음)
- 가설: core 의 death 이벤트를 쓰러진 유닛 위의 알림 문구로 띄우면 규칙 변경 없이 진형이 무너지는 지점을 읽을 수 있다
- 변경: src/render/viewmodel.ts (eventPopup), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 129/129, 빌드/린트 통과. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.191, 이어서 고배율 화면에서 글자가 흐리게 늘어나는지 확인

## #1.192 | Phase 5 | 폴리시 | 채택
- 진단: 캔버스를 1280x720 픽셀로만 그려, 화면 배율이 1 보다 크면(윈도우 125/150% 등) 12px 글자가 늘어나 흐려짐
- 가설: devicePixelRatio 해상도로 그리고 CSS 크기를 16:9 로 고정하면 규칙 변경 없이 글자가 선명해지고 작은 창에서도 비율이 유지된다
- 변경: src/render/main.ts (resolution, autoDensity), index.html (canvas CSS)
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트/빌드/린트 통과. 클릭 좌표 변환은 Pixi EventSystem.mapPositionToPoint 소스로 확인(실제 CSS 크기 기준). 선명도와 클릭은 브라우저에서 확인 못 함
- 판정: 채택
- 다음: 26분짜리 런이 새로고침/탭 닫기 한 번에 사라지는지 확인

## #1.193 | Phase 5 | 폴리시 | 채택
- 진단: 한 런이 20분을 넘는데 저장이 없고, 새 런 버튼은 두 번 눌러 확인하면서 새로고침/탭 닫기는 바로 런을 버림
- 가설: 잃을 진행이 있을 때 beforeunload 를 막으면 규칙 변경 없이 실수 한 번으로 런이 사라지지 않는다
- 변경: src/render/controller.ts (hasProgress, requestRestart 와 공용), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 130/130, 빌드/린트 통과. 브라우저의 확인 창은 확인 못 함
- 판정: 채택
- 다음: 누를 수 있는 곳 위에서도 마우스 커서가 그대로인지

## #1.194 | Phase 5 | 폴리시 | 채택
- 진단: 캔버스의 버튼과 칸 위에서도 커서가 그대로라, 칸을 누를 수 있다는 것(맞바꾸기/전직/잭팟)과 잠긴 버튼이 구분되지 않음
- 가설: 켜진 버튼과 준비 단계의 칸 위에서만 손가락 커서를 쓰면 규칙 변경 없이 누를 수 있는 곳이 드러난다
- 변경: src/render/main.ts (buttonAt, pointermove), viewmodel.ts (cellAt, 클릭 판정과 공용), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 131/131, 빌드/린트 통과. 실제 브라우저의 커서는 확인 못 함
- 판정: 채택
- 다음: 스핀 뒤 "새 유닛 / 레벨업" 수만 나오고 어느 칸이 바뀌었는지 표시가 없음

## #1.195 | Phase 5 | 폴리시 | 채택
- 진단: 스핀 뒤 안내는 "새 유닛 N, 레벨업 M" 수만 알려, 라인이 아닌 칸은 무엇이 바뀌었는지 이전 판을 외워야 알 수 있음
- 가설: 스핀 전후 진형을 비교해 바뀐 칸에 '새' / '+N' 을 붙이면 규칙 변경 없이 이번 스핀의 소득이 어디에 쌓였는지 보인다
- 변경: src/render/controller.ts (spinMarks), main.ts, tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 132/132, 빌드/린트 통과. layout.ts 200런 넘침 0 (칸 표식은 이 점검 대상 아님). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 보류가 아닌 미통과 없음. 다음 체크포인트는 #1.201

## #1.196 | Phase 5 | 폴리시 | 채택
- 진단: 전투가 120초에 닿으면 남은 적이 전부 돌파 처리되는데(core 틱 상한), 연장전 안내에는 이 시한이 없어 버티는 중에 갑자기 라이프가 깎임
- 가설: 연장전 안내에 남은 적이 돌파하기까지의 초를 쓰면 규칙 변경 없이 패배 원인을 미리 알 수 있다
- 변경: src/render/panel.ts (overtimeText, 두 줄), tests/render/smoke.test.ts, analysis/layout.ts (여러 줄 안내 높이)
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 132/132, 빌드/린트 통과. layout.ts 200런 넘침 0 (한 줄일 때는 적 설명과 61px 겹쳐 두 줄로). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 대각선도 라인인데 안내가 "한 줄 3개" 뿐임

## #1.197 | Phase 5 | 폴리시 | 채택
- 진단: core 는 대각선 두 줄도 라인으로 세는데 규칙 안내는 "한 줄 3개 = 라인"이라, 대각선을 노리는 홀드/맞바꾸기를 떠올리기 어려움
- 가설: 안내에 "가로·세로·대각 3개 = 라인"이라고 쓰면 규칙 변경 없이 라인 후보 8개가 다 드러난다
- 변경: src/render/panel.ts (hintText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 132/132, 빌드/린트 통과. layout.ts 200런 넘침 0 (하단 안내 여유 104px, 추정)
- 판정: 채택
- 다음: 사제의 레벨 설명이 "체력·공격"인데 사제는 공격하지 않음

## #1.198 | Phase 5 | 폴리시 | 채택
- 진단: 고른 칸 설명이 사제에게도 "체력·공격"이라 하는데, 사제는 공격하지 않고 그 배수는 회복량에 붙음
- 가설: 회복 유닛은 "체력·회복"이라고 쓰면 규칙 변경 없이 사제를 키우는 값을 바로 읽을 수 있다
- 변경: src/render/panel.ts (levelText), main.ts, tests/render/smoke.test.ts, analysis/layout.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 132/132, 빌드/린트 통과. layout.ts 200런 넘침 0. 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 이자가 몇 골드당 얼마까지인지 화면에 없음

## #1.199 | Phase 5 | 폴리시 | 채택
- 진단: 상태 줄은 이번에 받을 이자만 알리고 몇 골드당 얼마까지인지는 없어, 골드를 남길지 더 돌릴지 계산할 수 없음
- 가설: 이자 옆에 상한과 단위를 쓰면 규칙 변경 없이 아낄 목표 골드가 보인다
- 변경: src/render/panel.ts (statusLines), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 132/132, 빌드/린트 통과. layout.ts 200런 넘침 0 (골드 줄 여유 18px, 추정. 첫 문구안은 17px 넘쳐 줄임)
- 판정: 채택
- 다음: 서리술사도 엘프 사선에 세어지는데 서리술사 설명에는 없음

## #1.200 | Phase 5 | 폴리시 | 채택
- 진단: 엘프 사선은 서리술사도 세는데 서리술사 설명에는 없고, 궁수 설명의 "엘프"가 누구인지도 화면에 없음
- 가설: 궁수 설명에 엘프 유닛 이름을, 서리술사 설명에 궁수 관통을 돕는다고 쓰면 규칙 변경 없이 시너지 진형을 짤 수 있다
- 변경: src/render/panel.ts (unitText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 133/133, 빌드/린트 통과. layout.ts 200런 넘침 0 (궁수 줄 여유 5px, 추정. 첫 문구안은 34px 넘쳐 줄임). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: #1.201 은 10회 단위 체크포인트

## #1.201 | Phase 5 | 폴리시 | 채택
- 진단: 적 체력/공격은 웨이브마다 곱해지는데(웨이브당 체력 +10%, 공격 +6%) 예고에는 마릿수만 나와, 같은 구성이 왜 갑자기 뚫리는지 알 수 없음
- 가설: 상단 적 요약에 이번 웨이브의 체력/공격 배수를 쓰면 규칙 변경 없이 진형을 얼마나 더 키워야 하는지 보인다
- 변경: src/render/panel.ts (waveText, growthText: core planWave 의 값), tests/render/smoke.test.ts, analysis/layout.ts (waveText 로 폭 점검)
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 134/134, 빌드/린트 통과. layout.ts 200런 넘침 0 (상단 요약 여유 46px, 추정). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 10회 단위 체크포인트 cp-1.201, 이어서 사격/냉기 유닛이 지나친 적을 못 맞히는 것이 설명에 없음

## #1.202 | Phase 5 | 폴리시 | 채택
- 진단: 궁수/서리술사/포격수는 자기보다 뒤로 간 적을 조준하지 못하는데(core), 적을 뒤로 보내는 도약꾼 설명에 이 결과가 없어 후열만 사수로 채우면 왜 새는지 알 수 없음
- 가설: 도약꾼 설명에 지나친 적을 못 노리는 유닛 이름을 쓰면 규칙 변경 없이 저지 유닛 뒤 배치의 이유가 보인다
- 변경: src/render/panel.ts (enemyText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 134/134, 빌드/린트 통과. layout.ts 200런 넘침 0 (연장전 안내 옆 적 설명 여유 7px, 추정). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 군주가 부르는 부하가 어떤 적인지 설명에 없음

## #1.203 | Phase 5 | 폴리시 | 채택
- 진단: 군주 설명은 "부하 소환"뿐이라 어떤 적이 몇 마리까지 늘어나는지 알 수 없음 (부하인 졸개는 그 웨이브 목록에 없을 수도 있음)
- 가설: 부하 이름과 한 번의 수, 총 상한을 쓰면 규칙 변경 없이 보스전에서 막아야 할 추가 적이 보인다
- 변경: src/render/panel.ts (enemyText), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 134/134, 빌드/린트 통과. layout.ts 200런 넘침 0 (첫 문구안은 연장전 안내 옆에서 10px 넘쳐 줄임). 화면은 눈으로 확인 못 함
- 판정: 채택
- 다음: 끝난 런을 같은 시드로 다시 해 볼 방법이 주소창뿐임

## #1.204 | Phase 5 | 폴리시 | 채택
- 진단: 끝난 런을 같은 판으로 다시 해 보려면 주소창에 ?seed= 를 직접 써야 해서, 진 선택을 바꿔 비교하기 어려움
- 가설: 런이 끝난 화면에 같은 시드로 다시 시작하는 버튼([R])을 두면 규칙 변경 없이 같은 릴에서 다른 홀드/배치를 시험할 수 있다
- 변경: src/render/controller.ts (replay), input.ts ([R]), main.ts (버튼, 종료 배너), tests/render/smoke.test.ts
- 결과: core/systems/content/bots 무변경 → 메트릭 불변. 테스트 135/135, 빌드/린트 통과. 버튼과 배너는 눈으로 확인 못 함 (main.ts 는 단위 테스트 밖)
- 판정: 채택
- 다음: 5회 단위 정리 (ablation 또는 죽은 코드)

## #1.205 | Phase 5 | 정리(ablation) | 채택 (분석 코드만)
- 진단: 최근 구간에 ablation 을 돌리지 않아, 기여도 0 이라 지울 수 있는 아이템이 있는지 모름
- 가설: 아이템 하나를 상점 풀에서 빼고 greedy 를 같은 시드로 돌리면, 승률이 안 변하는 삭제 후보가 드러난다
- 변경: analysis/ablate.ts (진단 전용). 게임 코드 무변경
- 결과 (greedy 600런, 시드 20261202, 비공식): 기준 .278. 와일드 중앙 제외 .275 (-.003 ± .028), 와일드 모서리 제외 .265 (-.013 ± .027), 관통 사격 제외 .260 (-.018 ± .030), 압박 방패 제외 .262 (-.017 ± .031). crash 0
- 판정: 채택. 네 차이 모두 95% 구간이 0 을 포함해 어느 아이템도 기여가 있다/없다를 가를 수 없음 → 삭제하지 않음. 풀이 줄면 진열도 바뀌므로 아이템 효과만 분리한 값도 아님
- 다음: 보류가 아닌 미통과 없음 → 입력/정보 전달 결함, 또는 optimize(skill_gap, build_entropy) 구조 가설
