# Shared by the Claude jobs in \OSB\ (daily-comments.ps1, analysis.ps1): YT_* variables, UTF-8 console, Chrome running, one log per run,
# and the exit code passed back to Task Scheduler (2026-11-26: the old job always ended "성공" even when Claude stopped on the usage limit).
#
# 2026-12-17 (관리자: "댓글관리 데이터분석 … 세션과 무관하게 컴퓨터에 스케쥴로 돌도록, 결과는 여기로"): both jobs stopped on the 5-hour
# usage limit that night (03:00 and 04:00, limit reset 04:30) and simply waited for the next slot. Now a run that ends on a usage limit
# registers a one-time \OSB\<name>-retry a few minutes after the reset time Claude printed (Register-OsbRetry, at most 2 retries).
#
# Where things run: the scripts are whatever copy Task Scheduler points at (register.ps1 registers its own folder), but every job works in
# the LIVE checkout below — calendar.json / uploaded.json / queue.json there are the studio's live state, and logs stay in its
# motion/studio/logs (studio.mjs status and the reporting session read them there).
$OsbLive = 'C:\Project\one-scroll-bible'

function Enter-OsbLive {
  Set-Location $OsbLive
  [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
  New-Item -ItemType Directory -Force 'motion\studio\logs' | Out-Null
}

function Get-OsbClaude {
  $c = Join-Path $env:USERPROFILE '.local\bin\claude.exe'
  if (-not (Test-Path $c)) { $c = (Get-Command claude -ErrorAction SilentlyContinue).Source }
  return $c
}

# The run drives the channel Chrome through the extension: start Chrome if it is closed, then give it time to connect.
# 2026-12-05: after a reboot the "last profile" was the personal one, not the channel one — open the channel profile by name
# ("Profile 7" = one-scroll-bible, extension deviceId b874299a…).
function Start-OsbChrome([string]$Log) {
  if (-not (Get-Process chrome -ErrorAction SilentlyContinue)) {
    $chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
    if (Test-Path $chrome) { Start-Process $chrome -ArgumentList '--profile-directory="Profile 7"'; "chrome started (Profile 7)" | Out-File $Log -Append -Encoding utf8; Start-Sleep -Seconds 45 }
  }
}

# Claude prints e.g. "You've hit your 5-hour limit · resets 4:30am (Asia/Seoul)". If this run's part of the log says so, schedule
# \OSB\<Name>-retry (one time, same script, -Attempt n+1) at the reset time + 7 min. A limit without a clock time (weekly limit
# "resets Dec 20") or a 3rd failure is only logged — the next regular slot runs as usual.
function Register-OsbRetry([string]$Name, [string]$Script, [string]$Log, [long]$From, [int]$Attempt) {
  $all = Get-Content $Log -Raw -Encoding UTF8
  if ($null -eq $all) { return }
  $part = if ($From -lt $all.Length) { $all.Substring([int]$From) } else { '' }
  if ($part -notmatch 'hit your [^\r\n]*limit') { return }
  if ($Attempt -ge 2) { "usage limit again — retried $Attempt times already, waiting for the next regular run" | Out-File $Log -Append -Encoding utf8; return }
  if ($part -notmatch 'resets\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)') { "usage limit without a reset time — no retry, next regular run" | Out-File $Log -Append -Encoding utf8; return }
  $h = [int]$Matches[1] % 12; if ($Matches[3] -eq 'pm') { $h += 12 }
  $m = if ($Matches[2]) { [int]$Matches[2] } else { 0 }
  $at = (Get-Date).Date.AddHours($h).AddMinutes($m + 7)
  if ($at -le (Get-Date)) { $at = $at.AddDays(1) }
  $ps = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
  $action = New-ScheduledTaskAction -Execute $ps -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$Script`" -Attempt $($Attempt + 1)" -WorkingDirectory $OsbLive
  $trigger = New-ScheduledTaskTrigger -Once -At $at
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 2) -MultipleInstances IgnoreNew -WakeToRun -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
  $principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive
  Register-ScheduledTask -TaskPath '\OSB\' -TaskName "$Name-retry" -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
  "usage limit — retry $($Attempt + 1) registered as \OSB\$Name-retry at $($at.ToString('s'))" | Out-File $Log -Append -Encoding utf8
}

function Invoke-ClaudeJob([string]$Name, [string]$Prompt, [string[]]$Tools, [string]$Script, [int]$Attempt = 0) {
  Enter-OsbLive
  # YT_* for the YouTube tools; CLAUDE_CODE_OAUTH_TOKEN (from `claude setup-token`, 2026-12-05) so the run does not stop when the browser sign-in expires.
  foreach ($k in [Environment]::GetEnvironmentVariables('User').Keys) { if ($k -like 'YT_*' -or $k -eq 'CLAUDE_CODE_OAUTH_TOKEN') { Set-Item "env:$k" ([Environment]::GetEnvironmentVariable($k, 'User')) } }
  $log = "motion\studio\logs\$(Get-Date -Format 'yyyy-MM-dd')-$Name.log"
  $from = if (Test-Path $log) { (Get-Content $log -Raw -Encoding UTF8).Length } else { 0 }
  "=== $(Get-Date -Format s) start$(if ($Attempt) { " (retry $Attempt)" })" | Out-File $log -Append -Encoding utf8
  Start-OsbChrome $log
  # 2026-11-16: claude prints UTF-8; PowerShell 5.1 read it as CP949. The prompt is one line without quotes (5.1 breaks native args at quotes).
  & (Get-OsbClaude) -p $Prompt --chrome --output-format text --allowedTools @Tools 2>&1 | Out-File $log -Append -Encoding utf8
  $code = $LASTEXITCODE
  "=== $(Get-Date -Format s) end (exit $code)" | Out-File $log -Append -Encoding utf8
  if ($code -ne 0) { Register-OsbRetry -Name $Name -Script $Script -Log $log -From $from -Attempt $Attempt }
  return $code
}
