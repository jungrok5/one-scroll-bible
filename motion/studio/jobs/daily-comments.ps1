# Windows Task Scheduler job (motion/studio/operations-proposal.html §4-4, 1-week trial approved 2026-11-13):
# the daily comment routine run by Claude Code without a window. Registered by motion/studio/jobs/register.ps1 as \OSB\daily-comments.
# The prompt is daily-comments.prompt.txt next to this file (edit it there, not here). Output: motion/studio/logs/<date>-daily.log in the
# live checkout (gitignored).
#
# Security (review 2026-12-13): the agent reads PUBLIC comments — text anyone can write — while it drives the Chrome that is
# signed into the channel accounts, so a comment may try to give it orders (prompt injection). Therefore:
#   · the code steps (routine.mjs daily: API reads + the '다음 편' comment) run HERE, not by the agent; their output is handed
#     to the agent inside the prompt. The agent gets NO shell: it cannot run yt-api.mjs delete / privacy / anything else.
#   · the agent may only use the browser tools and read files under motion/ (for the 댓글 관리 rules).
#   · YT_* secrets are loaded only for routine.mjs and removed before the agent starts.
# 2026-12-17: the exit code now reaches Task Scheduler (it showed "성공" on a run that stopped on the usage limit), the log is appended
# (a retry keeps the first try), and a usage-limit stop retries after the reset (job-common.ps1 Register-OsbRetry).
# 2026-12-24: comments are read from the last run that really looked (motion/youtube/comments-since.mjs), not the last 26 hours. The agent's
# last line "CHECKED: ko intl ig threads" says where it looked; only those places are recorded, only after exit 0, and only from the
# agent's own output (the routine output before it holds public comments, which could carry a fake CHECKED line).
param([int]$Attempt = 0)
$ErrorActionPreference = 'Continue'
. "$PSScriptRoot\job-common.ps1"
Enter-OsbLive
$keys = 'YT_CLIENT_ID','YT_CLIENT_SECRET','YT_REFRESH_TOKEN','YT_REFRESH_TOKEN_GLOBAL'
foreach ($k in $keys) { Set-Item "env:$k" ([Environment]::GetEnvironmentVariable($k,'User')) }
# no setup-token: with it Claude has no Chrome tools (job-common.ps1 Hide-OsbToken) — the CLI's own sign-in is used
Hide-OsbToken
$log = "motion\studio\logs\$(Get-Date -Format 'yyyy-MM-dd')-daily.log"
$from = if (Test-Path $log) { (Get-Content $log -Raw -Encoding UTF8).Length } else { 0 }
"=== $(Get-Date -Format s) start$(if ($Attempt) { " (retry $Attempt)" })" | Out-File $log -Append -Encoding utf8
$started = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
$routine = (& node motion/youtube/routine.mjs daily 2>&1 | Out-String)
"--- routine.mjs daily ---`n$routine" | Out-File $log -Append -Encoding utf8
foreach ($k in $keys) { Remove-Item "env:$k" -ErrorAction SilentlyContinue }
Start-OsbChrome $log
$prompt = (Get-Content (Join-Path $PSScriptRoot 'daily-comments.prompt.txt') -Raw -Encoding UTF8) +
  "`n`n<routine-output>`n$routine`n</routine-output>`n"
# the prompt goes in on stdin (100 comments can pass Windows' 32k command-line limit); UTF-8 without BOM for the pipe
$agentFrom = (Get-Content $log -Raw -Encoding UTF8).Length
$OutputEncoding = New-Object System.Text.UTF8Encoding $false
$prompt | & (Get-OsbClaude) -p --chrome --output-format text `
  --allowedTools 'mcp__claude-in-chrome__*' 'Read(./motion/**)' `
  --disallowedTools 'Bash' 'PowerShell' 'Write' 'Edit' 'NotebookEdit' 'WebFetch' 'WebSearch' 2>&1 |
  Out-File $log -Append -Encoding utf8
$code = $LASTEXITCODE
$part = Get-OsbLogPart $log $from
# CLI sign-in expired: a token run would have no Chrome either, so only say so (exit 4) — open claude once to sign in again
if ($code -ne 0 -and (Test-OsbAuthError $part)) { '--- CLI sign-in expired — open claude once to sign in again' | Out-File $log -Append -Encoding utf8; $code = 4 }
if ($code -eq 0 -and (Test-OsbNoChrome $part)) { $code = 3 }
$checked = @()
if ($code -eq 0) {
  $line = [regex]::Matches((Get-OsbLogPart $log $agentFrom), '(?m)^[ *`]*CHECKED:([a-z ,]*)') | Select-Object -Last 1
  if ($line) { $checked = @($line.Groups[1].Value -split '[ ,]+' | Where-Object { $_ -in 'ko','intl','ig','threads' }) }
  # looked nowhere (or did not say) = failed: 12/6-12/16 said "크롬 연결이 없어서 …" in words Test-OsbNoChrome does not match and ended as success
  if (-not $checked) { $code = 3 }
}
"--- $(& node motion/youtube/comments-since.mjs done $started @checked 2>&1 | Out-String)".TrimEnd() | Out-File $log -Append -Encoding utf8
"=== $(Get-Date -Format s) end (exit $code)" | Out-File $log -Append -Encoding utf8
if ($code -ne 0) { Register-OsbRetry -Name 'daily-comments' -Script $PSCommandPath -Log $log -From $from -Attempt $Attempt }
exit $code
