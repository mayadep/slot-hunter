# CLAUDE.md — Slot Formation (가칭)

이 파일은 매 세션 자동으로 읽힌다. 이 프로젝트의 최상위 규칙이다.

## 프로젝트 한 줄 요약
3x3 슬롯머신의 결과가 그대로 전투 진형이 되는 로그라이트 오토배틀 디펜스 (스팀 2D, 1인 + AI 개발).
상세 설계: `docs/DESIGN.md` / 개발 루프: `docs/LOOP.md` / 목표 수치: `spec/target-spec.yaml` / 시스템 투입 순서: `spec/system-roadmap.yaml`

## 운영 모드: 완전 자율 (사람은 가끔 들여다보기만 함)
- 사람은 진행을 승인하지 않는다. **어떤 이유로도 멈춰서 사람의 응답을 기다리지 않는다.**
- 사람이 판단해야 했던 지점은 전부 "AI가 추천안으로 결정 → `docs/HUMAN-QUEUE.md` 에 기록 → 계속 진행"으로 처리한다.
- 사람이 남기는 의견은 `docs/HUMAN-FEEDBACK.md` 로 들어온다. 매 배치 시작 시 읽고 최우선으로 반영한다.
- 사람이 한눈에 보는 곳: `docs/STATUS.md` (매 배치 종료 시 갱신 필수).
- 무인 실행 진입점: `.claude/commands/auto.md` (러너: `scripts/autoloop.ps1`). 정지: 프로젝트 루트에 `STOP` 파일 생성.
- 로드맵(spec/system-roadmap.yaml)이 전부 끝나면 멈추지 말고 `docs/LOOP.md` 7장 "자율 확장 모드"로 넘어가 게임을 계속 개선한다.

## 기술 스택 (변경 금지)
- TypeScript (strict: true, noUncheckedIndexedAccess: true)
- 렌더링: PixiJS v8 / 빌드: Vite / 테스트: Vitest
- 헤드리스 시뮬레이션: Node + worker_threads
- 스팀 패키징: 나중 단계 (Electron 또는 Tauri). 지금은 고려만 하고 구현하지 않음
- 외부 아트 에셋 사용 금지. 도형, 텍스트, 단순 셰이더, 절차적 생성만 사용 (사운드도 절차적 생성만)

## 디렉터리 구조와 책임
```
src/core/       순수 게임 로직. DOM/Pixi/Node API import 금지. 결정론적이어야 함
src/systems/    게임 시스템 플러그인 (홀드, 시너지, 아이템, 전직, 메타...). 각각 feature flag로 on/off
src/content/    유닛/적/아이템/심볼 데이터 정의 (데이터 주도. 로직과 분리)
src/render/     PixiJS 렌더링. core 상태를 읽어서 그리기만 함. 게임 규칙 금지
src/bots/       random / greedy / optimal 봇
src/sim/        헤드리스 대량 시뮬레이션 러너 (병렬)
analysis/       AI 소유 보조(advisory) 메트릭. 판정에 쓰지 않고 진단/제안 근거로만 사용
eval/           평가기. 메트릭 계산 + spec 대조 + 판정 (Phase 0 자가 잠금 이후 수정 불가)
spec/           사람 소유. AI 수정 절대 금지 (훅으로 차단됨)
reports/        반복마다 생성되는 측정 리포트 (자동 생성물)
scripts/        무인 루프 러너, git 훅
docs/ITERATIONS.md     반복 로그 (매 반복 append)
docs/STATUS.md         현재 상태 한 장 요약 (AI가 덮어씀)
docs/HUMAN-QUEUE.md    AI가 대신 결정한 것 / 사람이 나중에 봐야 할 것 (append)
docs/HUMAN-FEEDBACK.md 사람 → AI 의견 입력함
docs/WAIVERS.md        비현실적 spec 항목 / 신뢰 불가 메트릭 기록
docs/PROPOSALS.md      로드맵 밖 시스템/개선 제안 백로그
docs/roadmap-ext.yaml  AI 소유 확장 로드맵 (spec 로드맵 완료 후에만 사용)
```

## 절대 규칙
1. **spec/ 는 절대 수정하지 않는다.** 목표가 비현실적이라고 판단되면 수정하지 말고 `docs/WAIVERS.md` 에 근거(측정값, 시도한 변경들)와 함께 기록하고, `docs/HUMAN-QUEUE.md` 에 올린 뒤, 그 항목은 "보류"로 두고 나머지 항목으로 루프를 계속한다.
2. **eval/ 은 Phase 0 자가 잠금(`eval/.locked`) 이후 수정하지 않는다.** 평가기 버그를 발견하면 수정하지 말고 `docs/WAIVERS.md` 에 해당 메트릭을 "신뢰 불가"로 기록 + HUMAN-QUEUE 에 올리고, 그 메트릭을 판정에서 제외한 채 계속한다. 게임을 고치지 않고 평가기를 고쳐서 통과시키는 것은 가장 심각한 위반이다.
3. **core 에서 Math.random / Date.now / 비결정적 API 사용 금지.** 모든 랜덤은 시드 기반 RNG 하나를 통과한다. 같은 시드 = 같은 결과(해시 일치)가 테스트로 보장되어야 한다.
4. **한 반복 = 한 변경.** 여러 가설을 한 번에 섞지 않는다. 변경 단위가 크면 쪼갠다.
5. **적 강화는 스탯이 아니라 행동으로.** 체력/공격력 배수 상향으로 난이도를 맞추는 것 금지 (최종 미세조정 ±10% 이내만 허용). 새 행동 패턴(방어막, 분열, 원거리, 레인 이동, 디버프, 소환 등)으로 압박한다.
6. **시스템은 spec/system-roadmap.yaml 순서대로만 투입한다.** 로드맵 진행 중에는 새 시스템을 발명하지 않고 제안은 `docs/PROPOSALS.md` 에만 적는다. 로드맵(엔드리스/난이도 모드 포함)이 전부 끝난 뒤에만 `docs/roadmap-ext.yaml` 로 확장 시스템을 투입할 수 있다 (LOOP.md 7장).
7. **숫자 인플레이션 금지.** spec 의 magnitude 상한을 넘는 수치가 나오면 그 변경은 기각.
8. **체크포인트는 멈춤이 아니라 자가 점검이다.** 새 시스템 투입 / 10회 반복마다 `/report` 절차(리포트 + 빌드 확인 + git 태그 + STATUS 갱신)를 수행하고 **그대로 다음 작업을 이어간다.**
9. 코드 품질: 임시방편 금지. 확장 가능한 구조를 우선한다. 시스템 간 직접 참조 금지 (core 이벤트 훅으로만 통신).
10. **보호 장치를 우회하지 않는다.** `.claude/hooks/`, `scripts/git-hooks/`, `.claude/settings.json`, `eval/.locked` 를 수정/삭제하지 않고, `--no-verify`, `core.hooksPath` 변경을 쓰지 않는다.
11. **작업 트리를 반쯤 된 상태로 두지 않는다.** 배치가 끝날 때 모든 변경은 커밋(채택)되거나 되돌려(롤백)져 있어야 한다.

## 작업 시작 시 항상
1. `docs/HUMAN-FEEDBACK.md` 에 미처리 항목이 있는지 확인 (있으면 최우선)
2. `docs/ITERATIONS.md` 마지막 항목과 `docs/STATUS.md` 를 읽고 현재 Phase 와 상태를 파악
3. `git status` 확인. 커밋 안 된 spec/ 또는 (잠금 이후) eval/ 변경이 있으면 해당 변경을 되돌리고 HUMAN-QUEUE 에 기록 (멈추지 않음)
4. 해당 Phase 의 완료 기준을 `docs/LOOP.md` 에서 확인 후 진행

## 명령어
- `/auto [N]` : 무인 실행 1배치. 현재 상태를 보고 Phase 0 구축 또는 반복 N회를 알아서 수행 (`.claude/commands/auto.md`)
- `/iterate [N]` : 자기개선 루프 N회 실행 (`.claude/commands/iterate.md`)
- `/report` : 자가 체크포인트 리포트 (멈추지 않음) (`.claude/commands/report.md`)
- `npm run sim -- --bot=<random|greedy|optimal> --runs=<N> --seed=<S>` : 시뮬레이션
- `npm run eval` : spec 대조 판정. 결과를 reports/ 에 저장
- `npm run dev` : 브라우저에서 플레이
- `npm test` : 단위 테스트 + 결정론 테스트
- 무인 연속 실행: `pwsh -File scripts/autoloop.ps1` (정지: 루트에 `STOP` 파일 생성)
