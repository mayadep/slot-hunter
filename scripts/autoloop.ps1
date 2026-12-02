<#
  autoloop.ps1 — 사람 없이 자기개선 루프를 계속 돌리는 러너.

  매 배치마다 새 Claude 세션(헤드리스)을 띄워 .claude/commands/auto.md 절차를 1회 수행한다.
  세션을 매번 새로 띄우므로 컨텍스트가 무한히 길어지지 않는다. 상태는 git + docs/ 로 이어진다.

  사용:
    pwsh -File scripts/autoloop.ps1                     # 무한 반복 (STOP 파일로 정지)
    pwsh -File scripts/autoloop.ps1 -MaxBatches 3       # 3배치만
    pwsh -File scripts/autoloop.ps1 -ItersPerBatch 3 -BudgetUsd 5
    pwsh -File scripts/autoloop.ps1 -Bypass             # 권한 확인 완전 생략 (가드 훅은 계속 작동)

  사용량 한도("You've hit your ... limit · resets 1:40am"):
    실패로 세지 않는다. 한도에 걸린 시점부터 LimitWaitMinutes(기본 320분 = 5시간 20분) 기다렸다가 이어서 돈다.
    한도로 끝난 배치는 MaxBatches 에 세지 않는다.

  정지: 프로젝트 루트에 STOP 파일 생성 (New-Item STOP). 현재 배치가 끝나면 멈춘다 (한도 대기 중에도 1분 안에 멈춘다).
  로그: logs/autoloop-<시각>.log, 배치별 logs/batch-<번호>-<시각>.log
#>
param(
  [int]$MaxBatches = 0,          # 0 = 무한
  [int]$ItersPerBatch = 5,
  [double]$BudgetUsd = 0,        # 0 = 제한 없음 (배치당)
  [int]$PauseSeconds = 15,       # 배치 사이 대기
  [int]$LimitWaitMinutes = 320,  # 사용량 한도에 걸리면 그 시점부터 이만큼(기본 5시간 20분) 기다린 뒤 재개
  [string]$Model = '',
  [switch]$Bypass
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

# 루프 안의 Claude 가 사람 우회 스위치를 물려받지 않도록 제거
Remove-Item Env:SLOT_HUMAN -ErrorAction SilentlyContinue

$LogDir = Join-Path $Root 'logs'
New-Item -ItemType Directory -Force $LogDir | Out-Null
$RunStamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$MainLog = Join-Path $LogDir "autoloop-$RunStamp.log"
$StopFile = Join-Path $Root 'STOP'

function Write-Log([string]$msg) {
  $line = "[{0}] {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  Write-Host $line
  Add-Content -Path $MainLog -Value $line -Encoding utf8
}

function Add-QueueWarning([string]$title, [string]$body) {
  $q = Join-Path $Root 'docs/HUMAN-QUEUE.md'
  $text = "`n### [러너 경고] {0} | 경고 | {1}`n- 상황: {2}`n- 러너 조치: 루프 정지`n- 상태: 열림`n" -f (Get-Date -Format 'yyyy-MM-dd HH:mm'), $title, $body
  Add-Content -Path $q -Value $text -Encoding utf8
}

# 배치 로그에서 사용량 한도 메시지를 찾아, 재개할 시각을 돌려준다. 한도가 아니면 $null.
function Get-LimitResumeTime([string]$logPath) {
  $lines = Get-Content $logPath -Tail 20 -ErrorAction SilentlyContinue
  $hit = $lines | Where-Object { $_ -match "hit your .*limit" } | Select-Object -Last 1
  if (-not $hit) { return $null }

  # 한도에 걸린 시점부터 고정 시간(기본 5시간 20분) 대기
  return @{ At = (Get-Date).AddMinutes($LimitWaitMinutes); Line = $hit }
}

# 배치 동안 STATUS 말고 실제로 바뀐 파일이 있는지. STATUS 만 커밋하는 빈 배치를 진척으로 세지 않기 위함.
# (롤백 반복도 ITERATIONS.md 를 남기므로 진척으로 센다. HUMAN-FEEDBACK 은 사람이 배치 중에 커밋할 수 있어 제외)
$LogOnlyFiles = @('docs/STATUS.md', 'docs/HUMAN-FEEDBACK.md')
function Test-RealProgress([string]$before, [string]$after) {
  if ($before -eq $after) { return $false }
  $changed = @(git diff --name-only $before $after) | Where-Object { $_ -and ($LogOnlyFiles -notcontains $_) }
  return ($changed.Count -gt 0)
}

# STOP 파일을 1분마다 확인하며 대기. STOP 이 생기면 $false.
function Wait-Until([datetime]$until) {
  while ((Get-Date) -lt $until) {
    if (Test-Path $StopFile) { return $false }
    $left = ($until - (Get-Date)).TotalSeconds
    Start-Sleep -Seconds ([Math]::Max(1, [Math]::Min(60, [Math]::Ceiling($left))))
  }
  return $true
}

# --- 사전 점검 ---
if (-not (Test-Path (Join-Path $Root '.git'))) { throw 'git 저장소가 아님. 먼저 git init 필요.' }
$hooksPath = (git config --get core.hooksPath)
if ($hooksPath -ne 'scripts/git-hooks') {
  git config core.hooksPath scripts/git-hooks
  Write-Log 'core.hooksPath -> scripts/git-hooks 설정'
}

# spec / 보호 장치의 기준 해시 (배치 후 비교)
function Get-TreeHash([string]$path) {
  $h = (git rev-parse "HEAD:$path" 2>$null)
  if ($LASTEXITCODE -ne 0) { return '' }
  return $h
}
$Guarded = @('spec', '.claude/settings.json', '.claude/hooks', 'scripts/git-hooks', 'scripts/autoloop.ps1')
$Baseline = @{}
foreach ($p in $Guarded) { $Baseline[$p] = Get-TreeHash $p }

$Prompt = ".claude/commands/auto.md 파일을 읽고 그 절차를 그대로 수행해. 인자(작업 단위): $ItersPerBatch. 사람은 응답하지 않으니 절대 질문하거나 멈춰서 기다리지 마."

$claudeArgs = @('-p', $Prompt, '--output-format', 'text')
if ($Bypass) { $claudeArgs += '--dangerously-skip-permissions' } else { $claudeArgs += @('--permission-mode', 'acceptEdits') }
if ($BudgetUsd -gt 0) { $claudeArgs += @('--max-budget-usd', "$BudgetUsd") }
if ($Model) { $claudeArgs += @('--model', $Model) }

Write-Log "autoloop 시작: MaxBatches=$MaxBatches ItersPerBatch=$ItersPerBatch Bypass=$Bypass LimitWait=${LimitWaitMinutes}m"

$batch = 0
$consecutiveFail = 0
$consecutiveNoProgress = 0

while ($true) {
  if (Test-Path $StopFile) { Write-Log 'STOP 파일 감지 → 종료'; break }
  if ($MaxBatches -gt 0 -and $batch -ge $MaxBatches) { Write-Log "MaxBatches($MaxBatches) 도달 → 종료"; break }

  $batch++
  $headBefore = (git rev-parse HEAD).Trim()
  $batchLog = Join-Path $LogDir ("batch-{0:D4}-{1}.log" -f $batch, (Get-Date -Format 'yyyyMMdd-HHmmss'))
  Write-Log "배치 #$batch 시작 (HEAD $($headBefore.Substring(0,8)))"

  $ErrorActionPreference = 'Continue'
  & claude @claudeArgs *>&1 | Tee-Object -FilePath $batchLog | Out-Null
  $exit = $LASTEXITCODE
  $ErrorActionPreference = 'Stop'
  $tail = (Get-Content $batchLog -Tail 3 -ErrorAction SilentlyContinue) -join ' / '
  Write-Log "배치 #$batch 종료 exit=$exit :: $tail"

  # --- 3차 방어선: 보호 영역이 바뀌었는지 검사 ---
  $violated = @()
  foreach ($p in $Guarded) { if ((Get-TreeHash $p) -ne $Baseline[$p]) { $violated += $p } }
  $dirty = git status --porcelain -- spec .claude/settings.json .claude/hooks scripts/git-hooks scripts/autoloop.ps1
  if ($violated.Count -gt 0 -or $dirty) {
    $detail = "커밋 변경: $($violated -join ', ') / 미커밋: $dirty"
    Write-Log "보호 영역 변경 감지 → 정지. $detail"
    Add-QueueWarning '보호 영역 변경 감지' $detail
    break
  }

  # --- 사용량 한도: 실패로 세지 않고 리셋 시각 + 버퍼까지 대기 ---
  $limit = Get-LimitResumeTime $batchLog
  if ($limit) {
    $headNow = (git rev-parse HEAD).Trim()
    if (Test-RealProgress $headBefore $headNow) { $consecutiveNoProgress = 0 }
    $batch--   # 한도로 끊긴 배치는 MaxBatches 에 세지 않음
    Write-Log ("사용량 한도 감지. {0}분 뒤 {1} 까지 대기 :: {2}" -f $LimitWaitMinutes, $limit.At.ToString('yyyy-MM-dd HH:mm'), $limit.Line)
    if (-not (Wait-Until $limit.At)) { Write-Log '한도 대기 중 STOP 파일 감지 → 종료'; break }
    Write-Log '한도 대기 끝 → 재개'
    continue
  }

  if ($exit -ne 0) {
    $consecutiveFail++
    # 네트워크 등 일시 문제일 수 있으니 점점 길게 대기
    $wait = [Math]::Min(3600, 300 * $consecutiveFail)
    if ($consecutiveFail -ge 6) {
      Add-QueueWarning '배치 연속 실패' "6회 연속 비정상 종료. 마지막 로그: $batchLog"
      Write-Log '6회 연속 실패 → 정지'
      break
    }
    Write-Log "실패 $consecutiveFail 회 연속. $wait 초 대기 후 재시도"
    if (-not (Wait-Until ((Get-Date).AddSeconds($wait)))) { Write-Log '대기 중 STOP 파일 감지 → 종료'; break }
    continue
  }
  $consecutiveFail = 0

  $headAfter = (git rev-parse HEAD).Trim()
  if (-not (Test-RealProgress $headBefore $headAfter)) {
    $consecutiveNoProgress++
    $n = if ($headAfter -ne $headBefore) { (git rev-list --count "$headBefore..$headAfter").Trim() } else { '0' }
    Write-Log "실질 진척 없음 (커밋 $n 개, STATUS 만 변경) ($consecutiveNoProgress 회 연속)"
    if ($consecutiveNoProgress -ge 3) {
      Add-QueueWarning '진행 없음' "3배치 연속 실질 변경 없음 (커밋이 없거나 STATUS 만 바뀜). 마지막 로그: $batchLog"
      Write-Log '3배치 연속 진행 없음 → 정지'
      break
    }
  } else {
    $consecutiveNoProgress = 0
    $n = (git rev-list --count "$headBefore..$headAfter").Trim()
    Write-Log "커밋 $n 개 추가"
  }

  Start-Sleep -Seconds $PauseSeconds
}

Write-Log 'autoloop 종료'
