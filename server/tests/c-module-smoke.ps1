param(
  [string]$Base = "http://localhost:5000/api",
  [switch]$WithCloudinary   # chi bat khi da cau hinh Cloudinary, se upload 1 anh that
)

$ErrorActionPreference = "Stop"
$results = New-Object System.Collections.ArrayList
$tmp = Join-Path $env:TEMP "c-smoke"
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

function Read-Secret($prompt) {
  $secure = Read-Host $prompt -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

# Goi API bang curl.exe; tra ve Status, Body (chuoi) va Data (JSON da parse)
function Invoke-Api {
  param([string]$Method, [string]$Path, [string]$Token, $Json, [string[]]$Form)
  $out = Join-Path $tmp "out.txt"
  if (Test-Path $out) { Remove-Item $out -Force }
  $curlArgs = @("-s", "-o", $out, "-w", "%{http_code}", "-X", $Method, "$Base$Path")
  if ($Token) { $curlArgs += @("-H", "Authorization: Bearer $Token") }
  if ($null -ne $Json) {
    $jsonFile = Join-Path $tmp "in.json"
    $text = $Json | ConvertTo-Json -Compress -Depth 5
    [IO.File]::WriteAllText($jsonFile, $text, (New-Object Text.UTF8Encoding $false))
    $curlArgs += @("-H", "Content-Type: application/json", "--data", "@$jsonFile")
  }
  foreach ($field in $Form) { $curlArgs += @("-F", $field) }

  $status = & curl.exe @curlArgs
  $body = ""
  if (Test-Path $out) { $body = [string](Get-Content $out -Raw) }
  $parsed = $null
  try { if ($body) { $parsed = $body | ConvertFrom-Json } } catch { }
  [pscustomobject]@{ Status = [int]$status; Body = $body; Data = $parsed }
}

function Add-Check($Id, $Name, $Expected, $Actual, $Note = "") {
  $verdict = if (@($Expected) -contains $Actual) { "PASS" } else { "FAIL" }
  [void]$results.Add([pscustomobject]@{
    Id = $Id; Test = $Name; Expected = (@($Expected) -join "/"); Actual = "$Actual"; Result = $verdict; Note = $Note })
}
function Add-Bool($Id, $Name, $Condition, $Note = "") { Add-Check $Id $Name $true ([bool]$Condition) $Note }
function Add-Skip($Id, $Name, $Reason) {
  [void]$results.Add([pscustomobject]@{
    Id = $Id; Test = $Name; Expected = "-"; Actual = "-"; Result = "SKIP"; Note = $Reason })
}

function Get-Token($label) {
  $email = Read-Host "$label - email"
  $pass = Read-Secret "$label - mat khau"
  $r = Invoke-Api POST "/auth/login" "" @{ email = $email; password = $pass }
  if ($r.Status -ne 200 -or -not $r.Data.token) { throw "Dang nhap that bai cho $label (HTTP $($r.Status))" }
  $r.Data.token
}

# ---------- Chuan bi ----------
$health = Invoke-Api GET "/health"
if ($health.Status -ne 200) { throw "Server khong tra loi tai $Base. Chay npm run dev o thu muc server truoc." }

Write-Host "Nhap 4 tai khoan DEMO (DB phat trien). Mat khau duoc an, khong luu."
$t1 = Get-Token "Tenant 1 (hop dong active, phong P1)"
$t2 = Get-Token "Tenant 2 (hop dong active, phong P2 khac P1)"
$o1 = Get-Token "Owner 1 (chu day tro chua P1)"
$o2 = Get-Token "Owner 2 (chu tro KHAC, khong so huu P1)"

$room1 = (Invoke-Api GET "/tenant/room" $t1).Data.data
$room2 = (Invoke-Api GET "/tenant/room" $t2).Data.data
if (-not $room1 -or -not $room2 -or $room1._id -eq $room2._id) {
  throw "Tenant 1 va Tenant 2 phai co hop dong active o hai phong khac nhau."
}

# ---------- Public (C1) ----------
$pub = Invoke-Api GET "/public/rooms?limit=5"
Add-Check "P1" "GET /public/rooms" 200 $pub.Status
Add-Bool "P2" "Public khong lo du lieu rieng tu" ($pub.Body -notmatch "lastMeterReading|initialMeterReading|passwordHash|tenantId|contractId")
Add-Check "P3" "Phong da thue khong xem duoc o public" 404 (Invoke-Api GET "/public/rooms/$($room1._id)").Status "Phu thuoc trang thai phong cua P1 la occupied"
Add-Check "P4" "minPrice=abc" 400 (Invoke-Api GET "/public/rooms?minPrice=abc").Status
Add-Check "P5" "limit=1000" 400 (Invoke-Api GET "/public/rooms?limit=1000").Status
Add-Check "P6" "id sai dinh dang" 400 (Invoke-Api GET "/public/rooms/abc").Status

# ---------- Contact (C2) ----------
$availableRoom = $null
if ($pub.Data -and $pub.Data.data) { $availableRoom = @($pub.Data.data)[0]._id }

if ($availableRoom) {
  $marker = "csmoke" + (Get-Date -Format "HHmmss")
  Add-Check "C1" "Contact sai du lieu (ten rong, SDT sai)" 400 (Invoke-Api POST "/contacts" "" @{ roomId = $availableRoom; name = ""; phone = "123"; message = "ngan" }).Status
  Add-Check "C2" "Contact: ten la object (inject)" 400 (Invoke-Api POST "/contacts" "" @{ roomId = $availableRoom; name = @{ '$ne' = $null }; phone = "0912345678"; message = "Kiem thu tu dong $marker" }).Status
  $created = Invoke-Api POST "/contacts" "" @{ roomId = $availableRoom; name = "Nguyen Van Test"; phone = "0912345678"; message = "Kiem thu tu dong $marker khong phai lien he that" }
  Add-Check "C3" "Contact hop le" 201 $created.Status "Neu 429: khoi dong lai server de xoa rate limit"
  Add-Bool "C4" "Response contact khong lo ownerId" ($created.Body -notmatch "ownerId")

  $finder = {
    param($token)
    $r = Invoke-Api GET "/contacts?limit=50" $token
    if ($r.Status -ne 200 -or -not $r.Data.data) { return $null }
    @($r.Data.data) | Where-Object { $_.message -like "*$marker*" } | Select-Object -First 1
  }
  $contact = & $finder $o1; $rightOwner = $o1; $wrongOwner = $o2
  if (-not $contact) { $contact = & $finder $o2; $rightOwner = $o2; $wrongOwner = $o1 }

  if ($contact) {
    $cid = $contact._id
    Add-Check "C5" "Owner khac PATCH contact" 404 (Invoke-Api PATCH "/contacts/$cid/status" $wrongOwner @{ status = "contacted" }).Status
    Add-Check "C6" "Owner khac DELETE contact" 404 (Invoke-Api DELETE "/contacts/$cid" $wrongOwner).Status
    Add-Check "C7" "Owner dung: status khong hop le" 400 (Invoke-Api PATCH "/contacts/$cid/status" $rightOwner @{ status = "hacked" }).Status
    Add-Check "C8" "Owner dung: doi sang contacted" 200 (Invoke-Api PATCH "/contacts/$cid/status" $rightOwner @{ status = "contacted" }).Status
    Add-Check "C9" "Owner dung: xoa contact (don du lieu thu)" 200 (Invoke-Api DELETE "/contacts/$cid" $rightOwner).Status
  } else {
    Add-Skip "C5-C9" "Kiem thu quyen so huu contact" "Phong available dung de gui khong thuoc Owner 1 hoac Owner 2"
  }
} else {
  Add-Skip "C1-C9" "Kiem thu Contact" "Khong co phong available de gui lien he"
}
Add-Check "C10" "GET /contacts khong token" 401 (Invoke-Api GET "/contacts").Status
Add-Check "C11" "GET /contacts bang tenant" 403 (Invoke-Api GET "/contacts" $t1).Status

# ---------- Tenant (C3) ----------
Add-Check "T1" "GET /tenant/room khong token" 401 (Invoke-Api GET "/tenant/room").Status
Add-Check "T2" "GET /tenant/room bang owner" 403 (Invoke-Api GET "/tenant/room" $o1).Status
Add-Bool "T3" "Moi tenant chi thay phong cua minh" ($room1._id -ne $room2._id)
Add-Check "T4" "GET /tenant/contract (Tenant 1)" 200 (Invoke-Api GET "/tenant/contract" $t1).Status
Add-Check "T5" "GET /dashboard/tenant (Tenant 1)" 200 (Invoke-Api GET "/dashboard/tenant" $t1).Status
Add-Check "T6" "GET /dashboard/tenant bang owner" 403 (Invoke-Api GET "/dashboard/tenant" $o1).Status

$profile = Invoke-Api GET "/tenant/profile" $t1
Add-Check "T7" "GET /tenant/profile" 200 $profile.Status
Add-Bool "T8" "Profile khong lo mat khau" ($profile.Body -notmatch "passwordHash|password")
if ($profile.Data.data) {
  $p = $profile.Data.data
  $put = Invoke-Api PUT "/tenant/profile" $t1 @{ fullName = $p.fullName; phone = $p.phone; role = "owner"; isActive = $false }
  Add-Check "T9" "PUT profile kem role=owner (mass assignment)" 200 $put.Status
  $after = Invoke-Api GET "/tenant/profile" $t1
  Add-Bool "T10" "Role khong bi doi sau khi gui role=owner" ($after.Data.data.role -eq $p.role) "Role truoc: $($p.role)"
}
Add-Check "T11" "PUT profile SDT sai" 400 (Invoke-Api PUT "/tenant/profile" $t1 @{ phone = "123" }).Status
Add-Check "T12" "PUT profile body rong" 400 (Invoke-Api PUT "/tenant/profile" $t1 @{}).Status

# ---------- Invoice cua A (C08) ----------
$inv2 = Invoke-Api GET "/tenant/invoices?limit=1" $t2
if ($inv2.Status -eq 200 -and $inv2.Data.data -and @($inv2.Data.data).Count -gt 0) {
  $inv2Id = @($inv2.Data.data)[0]._id
  Add-Check "I1" "Tenant 1 xem hoa don cua Tenant 2" 403 (Invoke-Api GET "/tenant/invoices/$inv2Id" $t1).Status "Neu 404: thong nhat voi A, de bai yeu cau 403"
  Add-Check "I2" "Tenant 1 xem danh sach hoa don cua minh" 200 (Invoke-Api GET "/tenant/invoices?limit=1" $t1).Status
} else {
  Add-Skip "I1-I2" "Hoa don phong khac phai 403" "API cua A chua co hoac Tenant 2 chua co hoa don (HTTP $($inv2.Status))"
}

# ---------- Maintenance workflow (C4) ----------
$m1 = Invoke-Api POST "/maintenance" $t1 @{ title = "[C-smoke] Voi nuoc bi ro"; description = "Kiem thu tu dong, khong phai su co that"; priority = "high" }
Add-Check "M1" "Tenant tao yeu cau hop le" 201 $m1.Status
$id1 = $m1.Data.data._id
Add-Check "M2" "Tao yeu cau cho phong khac (roomId cua P2)" 403 (Invoke-Api POST "/maintenance" $t1 @{ roomId = $room2._id; title = "[C-smoke] phong khac"; description = "Kiem thu tu dong phong khac" }).Status
Add-Check "M3" "Tao yeu cau sai du lieu" 400 (Invoke-Api POST "/maintenance" $t1 @{ title = "ab"; description = "ngan" }).Status
Add-Check "M4" "GET /maintenance khong token" 401 (Invoke-Api GET "/maintenance").Status
Add-Check "M5" "GET /maintenance bang tenant" 403 (Invoke-Api GET "/maintenance" $t1).Status
Add-Check "M6" "Owner tao yeu cau (sai vai tro)" 403 (Invoke-Api POST "/maintenance" $o1 @{ title = "[C-smoke] owner"; description = "Kiem thu tu dong owner" }).Status

if ($id1) {
  Add-Check "M7" "pending -> completed (nhay coc)" 409 (Invoke-Api PATCH "/maintenance/$id1/status" $o1 @{ status = "completed" }).Status
  Add-Check "M8" "Owner khac doi trang thai" 404 (Invoke-Api PATCH "/maintenance/$id1/status" $o2 @{ status = "processing" }).Status
  Add-Check "M9" "Tenant tu doi trang thai" 403 (Invoke-Api PATCH "/maintenance/$id1/status" $t1 @{ status = "processing" }).Status
  Add-Check "M10" "pending -> processing (owner dung)" 200 (Invoke-Api PATCH "/maintenance/$id1/status" $o1 @{ status = "processing"; note = "Da hen tho" }).Status "Neu 404: Owner 1 khong so huu P1"
  Add-Check "M11" "Tenant huy yeu cau da processing" 409 (Invoke-Api DELETE "/maintenance/$id1" $t1).Status
  Add-Check "M12" "Tenant khac huy yeu cau nguoi khac" 404 (Invoke-Api DELETE "/maintenance/$id1" $t2).Status
  $done = Invoke-Api PATCH "/maintenance/$id1/status" $o1 @{ status = "completed" }
  Add-Check "M13" "processing -> completed" 200 $done.Status
  Add-Bool "M14" "completedAt duoc ghi" ($done.Body -match "completedAt")
  Add-Check "M15" "completed -> processing (quay lui)" 409 (Invoke-Api PATCH "/maintenance/$id1/status" $o1 @{ status = "processing" }).Status
  Add-Bool "M16" "Tenant 1 thay yeu cau cua minh" ((Invoke-Api GET "/tenant/maintenance?limit=50" $t1).Body -match $id1)
  Add-Bool "M17" "Tenant 2 KHONG thay yeu cau cua Tenant 1" ((Invoke-Api GET "/tenant/maintenance?limit=50" $t2).Body -notmatch $id1)
}
$m2 = Invoke-Api POST "/maintenance" $t1 @{ title = "[C-smoke] se huy"; description = "Kiem thu tu dong, yeu cau nay se bi huy" }
if ($m2.Data.data._id) {
  Add-Check "M18" "Tenant huy yeu cau pending cua minh" 200 (Invoke-Api DELETE "/maintenance/$($m2.Data.data._id)" $t1).Status
}

# ---------- Upload (C5) ----------
$png = Join-Path $tmp "ok.png"
Add-Type -AssemblyName System.Drawing
$bmp = New-Object System.Drawing.Bitmap 8, 8
$bmp.Save($png, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
$fake = Join-Path $tmp "fake.jpg"; Set-Content -Path $fake -Value "day khong phai anh"
$big = Join-Path $tmp "big.jpg"; [IO.File]::WriteAllBytes($big, (New-Object byte[] (6MB)))
$pdf = Join-Path $tmp "a.pdf"; Set-Content -Path $pdf -Value "%PDF-1.4"

$base3 = @("title=[C-smoke] upload", "description=Kiem thu tu dong upload anh", "priority=low")
Add-Check "U1" "Van ban doi duoi .jpg (MIME gia)" 415 (Invoke-Api POST "/maintenance" $t1 -Form ($base3 + "images=@$fake;type=image/jpeg")).Status
Add-Check "U2" "Anh 6 MB" 413 (Invoke-Api POST "/maintenance" $t1 -Form ($base3 + "images=@$big;type=image/jpeg")).Status
Add-Check "U3" "File PDF" 415 (Invoke-Api POST "/maintenance" $t1 -Form ($base3 + "images=@$pdf;type=application/pdf")).Status
$four = @(); 1..4 | ForEach-Object { $four += "images=@$png;type=image/png" }
Add-Check "U4" "4 anh (toi da 3)" 400 (Invoke-Api POST "/maintenance" $t1 -Form ($base3 + $four)).Status
Add-Check "U5" "Upload khong token" 401 (Invoke-Api POST "/maintenance" "" -Form ($base3 + "images=@$png;type=image/png")).Status
Add-Check "U6" "Upload bang owner" 403 (Invoke-Api POST "/maintenance" $o1 -Form ($base3 + "images=@$png;type=image/png")).Status

if ($WithCloudinary) {
  $up = Invoke-Api POST "/maintenance" $t1 -Form ($base3 + "images=@$png;type=image/png")
  Add-Check "U7" "Upload 1 anh that len Cloudinary" 201 $up.Status
  Add-Bool "U8" "images la URL Cloudinary" ($up.Body -match "res.cloudinary.com")
  if ($up.Data.data._id) {
    Add-Check "U9" "Huy yeu cau co anh" 200 (Invoke-Api DELETE "/maintenance/$($up.Data.data._id)" $t1).Status "Kiem tra thu cong: anh da bien mat khoi Cloudinary Media Library"
  }
} else {
  Add-Skip "U7-U9" "Upload that len Cloudinary" "Chay lai voi -WithCloudinary"
}

# ---------- Ket qua ----------
$results | Format-Table Id, Test, Expected, Actual, Result, Note -AutoSize -Wrap
$pass = @($results | Where-Object Result -eq "PASS").Count
$fail = @($results | Where-Object Result -eq "FAIL").Count
$skip = @($results | Where-Object Result -eq "SKIP").Count
Write-Host "PASS: $pass   FAIL: $fail   SKIP: $skip"

$outDir = Join-Path $PSScriptRoot "..\..\docs\contributions"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$file = Join-Path $outDir ("C-test-run-" + (Get-Date -Format "yyyyMMdd-HHmm") + ".md")
$lines = @("# Ket qua chay kiem thu module C", "",
  "Chay luc: $(Get-Date -Format 'yyyy-MM-dd HH:mm')  |  Base URL: $Base", "",
  "| ID | Kiem thu | Mong doi | Thuc te | Ket qua | Ghi chu |", "|---|---|---|---|---|---|")
foreach ($r in $results) { $lines += "| $($r.Id) | $($r.Test) | $($r.Expected) | $($r.Actual) | $($r.Result) | $($r.Note) |" }
$lines += ""; $lines += "Tong: PASS $pass, FAIL $fail, SKIP $skip"
Set-Content -Path $file -Value $lines -Encoding UTF8
Write-Host "Da luu: $file"

Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
exit $fail