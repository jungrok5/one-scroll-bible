# Windows Task Scheduler job (motion/studio/operations-proposal.html §4-4, 1-week trial approved 2026-11-13):
# the daily comment routine run by Claude Code without a window. Registered by motion/studio/jobs/register.ps1 as \OSB\daily-comments.
# The prompt is daily-comments.prompt.txt (edit it there, not here). Output: motion/studio/logs/<date>-daily.log (gitignored).
#
# Security (review 2026-12-13): the agent reads PUBLIC comments — text anyone can write — while it drives the Chrome that is
# signed into the channel accounts, so a comment may try to give it orders (prompt injection). Therefore:
#   · the code steps (routine.mjs daily: API reads + the '다음 편' comment) run HERE, not by the agent; their output is handed
#     to the agent inside the prompt. The agent gets NO shell: it cannot run yt-api.mjs delete / privacy / anything else.
#   · the agent may only use the browser tools and read files under motion/ (for the 댓글 관리 rules).
#   · YT_* secrets are loaded only for routine.mjs and removed before the agent starts.
$ErrorActionPreference = 'Continue'
Set-Location 'C:\Project\one-scroll-bible'
$keys = 'YT_CLIENT_ID','YT_CLIENT_SECRET','YT_REFRESH_TOKEN','YT_REFRESH_TOKEN_GLOBAL'
foreach ($k in $keys) { Set-Item "env:$k" ([Environment]::GetEnvironmentVariable($k,'User')) }
$d = Get-Date -Format 'yyyy-MM-dd'
New-Item -ItemType Directory -Force 'motion\studio\logs' | Out-Null
$log = "motion\studio\logs\$d-daily.log"
"=== $(Get-Date -Format s) start" | Out-File $log -Encoding utf8
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$routine = (& node motion/youtube/routine.mjs daily 2>&1 | Out-String)
"--- routine.mjs daily ---`n$routine" | Out-File $log -Append -Encoding utf8
foreach ($k in $keys) { Remove-Item "env:$k" -ErrorAction SilentlyContinue }
$prompt = (Get-Content 'motion\studio\jobs\daily-comments.prompt.txt' -Raw -Encoding UTF8) +
  "`n`n<routine-output>`n$routine`n</routine-output>`n"
$claude = Join-Path $env:USERPROFILE '.local\bin\claude.exe'
if (-not (Test-Path $claude)) { $claude = (Get-Command claude -ErrorAction SilentlyContinue).Source }
# the prompt goes in on stdin (100 comments can pass Windows' 32k command-line limit); UTF-8 without BOM for the pipe
$OutputEncoding = New-Object System.Text.UTF8Encoding $false
$prompt | & $claude -p --chrome --output-format text `
  --allowedTools 'mcp__claude-in-chrome__*' 'Read(./motion/**)' `
  --disallowedTools 'Bash' 'PowerShell' 'Write' 'Edit' 'NotebookEdit' 'WebFetch' 'WebSearch' 2>&1 |
  Out-File $log -Append -Encoding utf8
"=== $(Get-Date -Format s) end (exit $LASTEXITCODE)" | Out-File $log -Append -Encoding utf8
