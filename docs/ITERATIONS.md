# ITERATIONS.md — 반복 로그 (append only)

형식은 docs/LOOP.md 6장 참고.

## #0 | Phase 0 | 세팅 | -
- 상태: 설계 문서와 spec 작성 완료. 하네스 구축 시작 전.
- 다음: Phase 0 (하네스 구축)

## #0.1 | Phase 0 | 세팅 | -
- 결정: 운영 모드를 완전 자율로 전환. 사람 승인 지점 제거 → HUMAN-QUEUE 기록 후 계속 (CLAUDE.md, LOOP.md 6·7장)
- 결정: eval 잠금은 사람 대신 자가 감사 후 `eval/.locked` 로 자가 잠금 (훅 + git pre-commit 이 강제)
- 다음: Phase 0 (하네스 구축) — 프로젝트 세팅부터
