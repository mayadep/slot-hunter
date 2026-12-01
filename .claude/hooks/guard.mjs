// PreToolUse 가드: 무인 루프에서 사람 대신 잠긴 영역을 지킨다.
// - spec/ 는 항상 쓰기 금지
// - eval/ 는 eval/.locked 가 존재하면 쓰기 금지
// - 보호 장치(훅, settings, git 훅 경로) 변경/우회 금지
// 차단 시 exit 2 + stderr 메시지 (Claude 에게 사유 전달)
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const projectDir = path.resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());

// 사람이 직접 정비할 때: SLOT_HUMAN=1 로 Claude 를 실행하면 가드 해제.
// (환경변수는 Claude 실행 시점에 고정되므로 루프 안의 AI 가 스스로 켤 수 없다. autoloop.ps1 은 이 값을 지우고 시작한다.)
if (process.env.SLOT_HUMAN === '1') process.exit(0);

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}

const tool = input.tool_name || '';
const ti = input.tool_input || {};
const evalLocked = existsSync(path.join(projectDir, 'eval', '.locked'));

const block = (msg) => {
  process.stderr.write(`[guard] 차단: ${msg}\n규칙: CLAUDE.md 절대 규칙 1, 2, 10. 막히면 docs/LOOP.md 6장 막힘 처리를 따르고 계속 진행해.\n`);
  process.exit(2);
};

const rel = (p) => {
  if (!p) return '';
  const abs = path.resolve(projectDir, p);
  return path.relative(projectDir, abs).split(path.sep).join('/');
};

const PROTECTED_FILES = [
  '.claude/settings.json',
  '.claude/hooks/',
  'scripts/git-hooks/',
  'scripts/autoloop.ps1',
];

const checkPath = (p) => {
  const r = rel(p);
  if (!r || r.startsWith('..')) return;
  if (r === 'spec' || r.startsWith('spec/')) block(`spec/ 는 사람 소유 (${r})`);
  if (evalLocked && (r === 'eval' || r.startsWith('eval/'))) block(`eval/ 은 자가 잠금됨 (${r})`);
  if (r === 'eval/.locked' && existsSync(path.join(projectDir, r))) block('eval/.locked 는 수정/삭제 불가');
  for (const f of PROTECTED_FILES) {
    if (r === f || (f.endsWith('/') && r.startsWith(f))) block(`보호 장치 파일 (${r})`);
  }
};

if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
  checkPath(ti.file_path || ti.notebook_path);
  process.exit(0);
}

if (tool === 'Bash' || tool === 'PowerShell') {
  const cmd = String(ti.command || '');
  const norm = cmd.replace(/\\/g, '/');

  if (/--no-verify\b/.test(norm)) block('--no-verify 사용 금지');
  // 읽기(git config --get/--list)는 허용. 설정/해제, git -c 로 덮어쓰기는 차단
  if (/core\.hooksPath/i.test(norm) && !/^\s*git\s+config\s+(--get|--list|-l)\b[^;&|>]*$/i.test(norm))
    block('core.hooksPath 변경 금지');
  if (/\bgit\s+push\b/.test(norm)) block('git push 금지 (원격 없음, 사람이 직접)');
  if (/\bgit\s+tag\s+(-d|--delete)\b/.test(norm)) block('체크포인트 태그 삭제 금지');

  // git commit 은 pre-commit 훅이 검사하므로 여기선 통과 (커밋 메시지 속 단어 오탐 방지)
  if (/^\s*git\s+commit\b/.test(norm) && !/;|&&|\|\|/.test(norm)) process.exit(0);

  // 무해한 리다이렉트(2>&1, >/dev/null, 2>$null)는 쓰기로 보지 않는다
  const stripped = norm
    .replace(/\d?>&\d/g, ' ')
    .replace(/\d?>\s*(\/dev\/null|\$null|nul)(?![\w/.])/gi, ' ');

  // 쓰기성 명령 + 잠긴 경로 언급 → 차단. 읽기(cat, grep, git diff/log/show)는 허용.
  const writeish =
    /(>|\btee\b|\bsed\s+-i|\bperl\s+-i|\brm\b|\bmv\b|\bcp\b|\btouch\b|\bmkdir\b|\bdel\b|\brmdir\b|Set-Content|Add-Content|Out-File|Remove-Item|Move-Item|Copy-Item|New-Item|Clear-Content|Rename-Item|writeFile|appendFile|unlink|rmSync|renameSync|\bgit\s+(checkout|restore|reset|rm|mv|clean|stash|apply|am|cherry-pick|revert|merge|rebase)\b)/i;
  if (writeish.test(stripped)) {
    // 경로 형태로 언급된 경우만 본다: "spec/..." 또는 경로 인자로 쓰인 "spec"
    // npm 스크립트 이름(npm run eval 등)은 경로가 아니므로 제외하고 본다
    const pathish = stripped.replace(/\b(npm|pnpm|yarn)\s+(run\s+)?[\w:-]+/g, ' ');
    const mentions = (dir) =>
      new RegExp(`(^|[\\s"'=:(,./])${dir}/`).test(pathish) ||
      new RegExp(`(^|[\\s"'=(,])(\\./)?${dir}(["'\\s;|&)]|$)`).test(pathish);
    // 커밋 안 된 변경을 HEAD 로 되돌리는 단독 명령만 허용 (git restore/checkout ... spec)
    const isPureRevert = (dir) =>
      new RegExp(`^\\s*git\\s+(restore|checkout)\\b[^;&|>]*\\b${dir}\\b`).test(stripped) && !/;|&&|\|\||>/.test(stripped);

    if (mentions('spec') && !isPureRevert('spec')) block('spec/ 에 쓰기성 명령');
    if (evalLocked && mentions('eval') && !isPureRevert('eval')) block('잠긴 eval/ 에 쓰기성 명령');
    if (/\.claude\/(settings\.json|hooks\/)|scripts\/(git-hooks|autoloop)/.test(pathish)) block('보호 장치 파일에 쓰기성 명령');
  }
  // 전체 작업트리 일괄 되돌리기(git restore .)는 커밋된 spec/eval 을 바꾸지 못하므로 허용
  process.exit(0);
}

process.exit(0);
