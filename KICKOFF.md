# 운영 가이드 — 완전 자율 모드

사람은 승인하지 않는다. AI가 무인 러너로 계속 개발하고, 사람은 가끔 들여다보기만 한다.

## 시작
```powershell
pwsh -File scripts/autoloop.ps1                 # 무한 반복 (권장: 처음엔 -MaxBatches 2 로 동작 확인)
pwsh -File scripts/autoloop.ps1 -MaxBatches 2
pwsh -File scripts/autoloop.ps1 -BudgetUsd 5    # 배치당 비용 상한 (API 키 사용 시)
```
- 매 배치 = 새 헤드리스 Claude 세션이 `.claude/commands/auto.md` 를 수행 (Phase 0 구축 → 로드맵 S1~S6 → 자율 확장).
- 대화형으로 돌리고 싶으면 Claude Code 안에서 `/auto 5` 또는 `/loop /auto 5`.

## 정지
- 루트에 `STOP` 파일 생성 → 현재 배치 끝나고 멈춤 (`New-Item STOP`). 재개하려면 `STOP` 삭제 후 다시 실행.
- 러너가 스스로 멈추는 경우: 보호 영역 변경 감지 / 6회 연속 실패 / 3배치 연속 진행 없음. 이유는 `docs/HUMAN-QUEUE.md` 맨 아래와 `logs/` 에 남는다.

## 가끔 들여다볼 때 (5분 루틴)
1. `docs/STATUS.md` — 현재 Phase, 메트릭, 다음 할 일
2. `docs/HUMAN-QUEUE.md` — AI가 대신 내린 결정. 뒤집고 싶으면 3번으로
3. `docs/HUMAN-FEEDBACK.md` 의 "미처리"에 한 줄 적기 → 다음 배치가 최우선 반영
4. (선택) `npm run dev` 로 플레이, `reports/checkpoint-*.md` 읽기
5. (선택) `git log --oneline -20`, 되돌리고 싶으면 `git tag -l "cp-*"` 의 체크포인트로

## 보호 장치 (사람 승인 대체)
| 층 | 무엇 | 막는 것 |
|---|---|---|
| 1 | `.claude/hooks/guard.mjs` (PreToolUse) | spec/ 쓰기, 잠긴 eval/ 쓰기, 보호 파일 변경, `--no-verify`, `git push` |
| 2 | `scripts/git-hooks/pre-commit` | spec/, 잠긴 eval/, 보호 파일이 커밋되는 것 |
| 3 | `scripts/autoloop.ps1` 배치 후 검사 | 위 영역이 바뀌면 루프 정지 + HUMAN-QUEUE 경고 |

- eval 잠금: Phase 0 끝에 AI가 자가 감사 후 `eval/.locked` 생성 → 1·2층이 자동으로 eval/ 차단.
- 사람이 spec/보호 파일을 직접 고칠 때:
  - 편집기로 직접 수정 → 커밋은 `SLOT_HUMAN=1 git commit ...` (Git Bash) / `$env:SLOT_HUMAN=1; git commit ...; Remove-Item Env:SLOT_HUMAN` (PowerShell)
  - Claude 에게 시키려면 `SLOT_HUMAN=1` 환경에서 Claude 를 실행 (러너는 이 값을 지우고 시작하므로 루프 AI는 못 씀)
  - spec 을 바꿨으면 HUMAN-FEEDBACK 에 "spec 변경함: <내용>" 한 줄
- 주기적 감시: `git log --oneline -- spec eval .claude scripts/git-hooks`
