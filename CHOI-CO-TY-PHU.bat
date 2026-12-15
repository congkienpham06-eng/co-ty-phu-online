@echo off
rem ===================================================================
rem  Bam dup vao file nay la xong: tu bat may chu, tu mo duong ham,
rem  roi dua ra cai link gui cho ban be.
rem
rem  File .bat nay chi la vo boc. Viec that nam trong tools\chay.ps1 --
rem  PowerShell xu ly chuoi va regex tot hon han batch.
rem
rem  LUU Y CHO NGUOI SUA: file .bat BUOC phai dung xuong dong CRLF.
rem  Luu bang LF thi Windows khong chay duoc, va khong bao loi gi ca.
rem ===================================================================
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\chay.ps1"
if errorlevel 1 pause
