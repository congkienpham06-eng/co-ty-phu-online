# -*- coding: utf-8 -*-
# Bat may chu Co Ty Phu + duong ham Cloudflare, roi dua ra link.
# Goi tu CHOI-CO-TY-PHU.bat o thu muc goc.

$ErrorActionPreference = "Stop"
chcp 65001 > $null
$OutputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$Host.UI.RawUI.WindowTitle = "Co Ty Phu - may chu"

$goc = Split-Path -Parent $PSScriptRoot
Set-Location $goc

function Dong($t, $mau = "Gray") { Write-Host "   $t" -ForegroundColor $mau }
function Khung($t, $mau = "Cyan") {
  $v = "-" * ($t.Length + 6)
  Write-Host ""
  Write-Host "   $v" -ForegroundColor DarkGray
  Write-Host "      $t" -ForegroundColor $mau
  Write-Host "   $v" -ForegroundColor DarkGray
  Write-Host ""
}

Write-Host ""
Write-Host "   =========================================" -ForegroundColor DarkGray
Write-Host "             CO TY PHU - MAY CHU" -ForegroundColor Cyan
Write-Host "   =========================================" -ForegroundColor DarkGray
Write-Host ""

# ---------- kiem tra Node ----------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Dong "[X] Chua co Node.js tren may nay." Red
  Dong "    Tai o https://nodejs.org roi cai, xong chay lai file nay."
  Write-Host ""
  Read-Host "   Bam Enter de dong"
  exit 1
}

# ---------- tim cloudflared ----------
$cf = $null
if (Get-Command cloudflared -ErrorAction SilentlyContinue) {
  $cf = "cloudflared"
} else {
  foreach ($p in @("C:\Program Files (x86)\cloudflared\cloudflared.exe",
                   "C:\Program Files\cloudflared\cloudflared.exe")) {
    if (Test-Path $p) { $cf = $p; break }
  }
}

# ---------- don tien trinh cu con sot ----------
# Lan truoc lo tat may giua chung thi cong 3000 van bi giu, lan nay bat len
# se loi "address in use" ma khong hieu vi sao.
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
$cu = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($cu) { $cu | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }
Start-Sleep -Milliseconds 400

# ---------- bat may chu ----------
Dong "[1/3] Dang bat may chu..."
$logSv = Join-Path $env:TEMP "ctp-server.log"
Remove-Item $logSv -ErrorAction SilentlyContinue
$sv = Start-Process node -ArgumentList "server.js" -WorkingDirectory $goc `
      -RedirectStandardOutput $logSv -RedirectStandardError "$logSv.err" `
      -WindowStyle Hidden -PassThru

$len = $false
foreach ($i in 1..20) {
  Start-Sleep -Milliseconds 500
  if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { $len = $true; break }
  if ($sv.HasExited) { break }
}
if (-not $len) {
  Dong "[X] May chu khong len duoc. Loi:" Red
  Write-Host ""
  foreach ($f in @($logSv, "$logSv.err")) {
    if (Test-Path $f) { Get-Content $f | Select-Object -First 15 | ForEach-Object { Write-Host "      $_" -ForegroundColor DarkYellow } }
  }
  Write-Host ""
  Read-Host "   Bam Enter de dong"
  exit 1
}
Dong "      Xong - may chu dang chay." Green
Write-Host ""

# ---------- duong ham ra Internet ----------
$link = $null
if ($cf) {
  Dong "[2/3] Dang mo duong ra Internet..."
  $logCf = Join-Path $env:TEMP "ctp-tunnel.log"
  Remove-Item $logCf -ErrorAction SilentlyContinue
  # cloudflared in link ra STDERR, khong phai stdout -- bat nham la cho mai khong thay
  $tn = Start-Process $cf -ArgumentList "tunnel","--url","http://localhost:3000" `
        -RedirectStandardError $logCf -RedirectStandardOutput "$logCf.out" `
        -WindowStyle Hidden -PassThru

  foreach ($i in 1..40) {
    Start-Sleep -Milliseconds 700
    if (Test-Path $logCf) {
      $noi = Get-Content $logCf -Raw -ErrorAction SilentlyContinue
      $m = [regex]::Match($noi, "https://[a-z0-9-]+\.trycloudflare\.com")
      if ($m.Success) { $link = $m.Value; break }
      if ($noi -match "failed with status (\d+)") {
        Dong "[!] Cloudflare tu choi (ma $($Matches[1]))." Yellow
        if ($Matches[1] -eq "429") {
          Dong "    Mo qua nhieu lan trong thoi gian ngan - doi vai phut roi chay lai."
        }
        break
      }
    }
    if ($tn.HasExited) { break }
  }
} else {
  Dong "[!] Khong tim thay cloudflared - chi choi duoc trong nha." Yellow
}

# ---------- dua ra link ----------
if ($link) {
  Dong "      Xong." Green
  Write-Host ""
  Dong "[3/3] Gui link nay cho ban be:" White
  Khung $link Green
  try { Set-Clipboard -Value $link; Dong "(Da chep san vao clipboard - chi can Ctrl+V de gui)" DarkGray } catch {}
} else {
  Write-Host ""
  Dong "[3/3] Choi trong nha - may cung wifi vao duoc:" White
  $ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
         Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
         Sort-Object InterfaceMetric | Select-Object -First 1).IPAddress
  if ($ip) {
    Khung "http://${ip}:3000" Green
    try { Set-Clipboard -Value "http://${ip}:3000" } catch {}
  } else {
    Khung "http://localhost:3000  (chi may nay)" Yellow
  }
}

Write-Host ""
Dong "Dang mo game cho ban..."
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "   =========================================================" -ForegroundColor DarkGray
Write-Host "     DUNG DONG CUA SO NAY khi dang choi." -ForegroundColor Yellow
Write-Host "     Choi xong thi bam Enter de tat may chu." -ForegroundColor Yellow
Write-Host "   =========================================================" -ForegroundColor DarkGray
Write-Host ""
# Doi nguoi choi bam Enter. $null = de khong in lai chuoi vua go.
$null = Read-Host "   Bam Enter khi choi xong"

# ---------- don dep ----------
Write-Host ""
Dong "Dang tat..."
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
if ($sv -and -not $sv.HasExited) { Stop-Process -Id $sv.Id -Force -ErrorAction SilentlyContinue }
$con = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($con) { $con | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } }
Dong "Da tat. Hen gap lai." Green
Start-Sleep -Seconds 1
