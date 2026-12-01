# ITERATIONS.md — 반복 로그 (append only)

형식은 docs/LOOP.md 6장 참고.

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
