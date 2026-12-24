# Windows Task Scheduler job \OSB\analysis — the Monday/Thursday analysis (motion/youtube/ROUTINES.md "정기 분석"), run by Claude Code without a window.
# 2026-11-26 (관리자: "데이터분석이랑 댓글관리 정상적으로 돌게 … 새벽 3시"): it was a session cron (CronCreate), which only fires while one
# Claude session stays open and expires after 7 days. Now it is a Task Scheduler job like daily-comments. Prompt: analysis.prompt.txt (next to this file).
# Output: motion/studio/logs/<date>-analysis.log in the live checkout (gitignored); the analysis itself is committed to the work branch by the run.
# A run stopped by the usage limit retries after the reset (job-common.ps1 Register-OsbRetry; -Attempt is set by that retry task).
param([int]$Attempt = 0)
$ErrorActionPreference = 'Continue'
. "$PSScriptRoot\job-common.ps1"
$promptFile = Join-Path $PSScriptRoot 'analysis.prompt.txt'
# 2026-12-24 security review (관리자 "중간 낮음 두가지 고쳐"): this run reads comments and pages anyone can write, so it gets only what the
# analysis needs. Before: every node script under motion/ + Write anywhere + git push origin * = a planted text could reach main and the live site.
$tools = @('Bash(node motion/youtube/routine.mjs analysis*)', 'Bash(node motion/films/analytics/collect.mjs *)', 'Bash(node motion/films/topic.mjs *)',
           'Bash(node motion/studio/decide.mjs add *)', 'Bash(node motion/studio/decide.mjs list*)', 'Bash(node motion/studio/decide.mjs page*)',
           'Bash(node motion/youtube/yt-api.mjs report *)', 'Bash(node motion/youtube/yt-api.mjs stats*)', 'Bash(git add motion/*)', 'Bash(git commit -m *)', 'Bash(git commit -F *)',
           'Edit(./motion/films/analytics/**)', 'Edit(./motion/films/ANALYTICS.md)', 'Edit(./motion/films/pipeline/insights.json)',
           'Read(./motion/**)', 'Glob', 'Grep', 'mcp__claude-in-chrome__*', 'PushNotification')
$code = Invoke-ClaudeJob -Name 'analysis' -Script $PSCommandPath -Attempt $Attempt `
  -Prompt "$promptFile 파일을 Read로 읽고 그 지시를 처음부터 끝까지 그대로 한다. 그 파일에 없는 게시·삭제·수정은 하지 않는다." `
  -Tools $tools -Deny @('Bash(git push*)', 'PowerShell', 'NotebookEdit', 'WebFetch', 'WebSearch', 'Agent')
# the push is this script's, not Claude's: only the checked-out work branch, never main
if ($code -eq 0) {
  $branch = (& git rev-parse --abbrev-ref HEAD | Out-String).Trim(); $log = "motion\studio\logs\$(Get-Date -Format 'yyyy-MM-dd')-analysis.log"
  if ($branch -and $branch -ne 'main' -and $branch -ne 'HEAD') {
    # 2026-12-24: the run's own commit was refused (git commit -q -m ... does not match the allowed "git commit -m *") and 65 files stayed
    # staged. Whatever analysis file is still staged is committed here; only these paths, so another session's staged files are left alone.
    $left = @(& git diff --cached --name-only -- motion/films/analytics motion/films/ANALYTICS.md motion/films/pipeline/insights.json motion/films/pipeline/topics.json motion/studio/decisions.json)
    if ($left.Count) {
      & git commit -q -m "정기 분석 $(Get-Date -Format 'yyyy-MM-dd') — 작업이 커밋하지 못한 결과를 analysis.ps1이 커밋" -m 'Co-Authored-By: Claude Code <noreply@anthropic.com>' -- $left
      "commit by analysis.ps1: $($left.Count) staged files (exit $LASTEXITCODE)" | Out-File $log -Append -Encoding utf8
    }
    & git push -q origin "refs/heads/${branch}:refs/heads/${branch}"; "push $branch (exit $LASTEXITCODE)" | Out-File $log -Append -Encoding utf8
  }
  else { "no push - branch is '$branch'" | Out-File $log -Append -Encoding utf8 }
}
exit $code
