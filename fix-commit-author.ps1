# Run this script in Windows Terminal or PowerShell *outside* Cursor
# so the commit shows only your name (no Co-authored-by).
# Right-click this file -> Open with PowerShell, or run: powershell -File fix-commit-author.ps1

Set-Location $PSScriptRoot

$msg = "Initial commit: CivicReach Locator - community-verified hyperlocal service discovery"
git commit --amend -m $msg
if ($LASTEXITCODE -eq 0) {
  git push --force origin main
  Write-Host "Done. Commit now shows only your name on GitHub."
} else {
  Write-Host "Amend failed. Run: git commit --amend -m `"$msg`" then git push --force origin main"
}
