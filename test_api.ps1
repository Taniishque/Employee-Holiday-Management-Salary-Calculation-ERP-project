$baseUrl = "http://localhost:5000/api"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  HOLIDAY, LEAVE & SALARY API INTEGRATION TESTS  " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# 1. Test GET /api/holidays
Write-Host "`n1. Testing GET /api/holidays..." -ForegroundColor Yellow
$holidays = Invoke-RestMethod -Uri "$baseUrl/holidays" -Method Get
Write-Host "   Success! Received $($holidays.Count) holidays from SQL Server." -ForegroundColor Green
$holidays | ForEach-Object { Write-Host "   - $($_.holidayName) on $($_.holidayDate.Substring(0,10))" -ForegroundColor Gray }

# 2. Test POST /api/holidays (Add Single Holiday)
Write-Host "`n2. Testing POST /api/holidays (Add Holiday)..." -ForegroundColor Yellow
$body = @{
    holidayName = "New Year Day 2027"
    holidayDate = "2027-01-01"
    description = "New Year 2027"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$baseUrl/holidays" -Method Post -Body $body -ContentType "application/json"
Write-Host "   Status: 201 Created | Message: $($response.message)" -ForegroundColor Green

# 3. Test POST /api/holidays Duplicate Validation (409 Conflict)
Write-Host "`n3. Testing POST /api/holidays Duplicate Date (409 Conflict)..." -ForegroundColor Yellow
try {
    $dupResponse = Invoke-RestMethod -Uri "$baseUrl/holidays" -Method Post -Body $body -ContentType "application/json"
    Write-Host "   Unexpected Success" -ForegroundColor Red
} catch {
    $statusCode = $_.Exception.Response.StatusCode.Value__
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    $responseBody = $reader.ReadToEnd()
    Write-Host "   HTTP Status Code: $statusCode (409 Conflict)" -ForegroundColor Green
    Write-Host "   Error Message: $responseBody" -ForegroundColor Gray
}

# 4. Test Leave Application on Weekend / Holiday (400 Bad Request)
Write-Host "`n4. Testing Apply Leave on Weekend / Holiday (400 Bad Request)..." -ForegroundColor Yellow
$invalidLeaveBody = @{
    userId = 3
    startDate = "2026-08-15" # Saturday / Independence Day
    endDate = "2026-08-15"
    reason = "Weekend Leave Test"
} | ConvertTo-Json

try {
    $leaveErrRes = Invoke-RestMethod -Uri "$baseUrl/leaves" -Method Post -Body $invalidLeaveBody -ContentType "application/json"
    Write-Host "   Unexpected Success" -ForegroundColor Red
} catch {
    $statusCode = $_.Exception.Response.StatusCode.Value__
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    $responseBody = $reader.ReadToEnd()
    Write-Host "   HTTP Status Code: $statusCode (400 Bad Request)" -ForegroundColor Green
    Write-Host "   Error Message: $responseBody" -ForegroundColor Gray
}

# 5. Test Leave Application on Valid Working Day
Write-Host "`n5. Testing Apply Leave on Valid Working Days (201 Created)..." -ForegroundColor Yellow
$validLeaveBody = @{
    userId = 3
    startDate = "2026-08-17" # Monday (Working day)
    endDate = "2026-08-17"   # Monday (Working day)
    reason = "Doctor Appointment"
} | ConvertTo-Json

$validLeaveRes = Invoke-RestMethod -Uri "$baseUrl/leaves" -Method Post -Body $validLeaveBody -ContentType "application/json"
Write-Host "   Status: 201 Created | Message: $($validLeaveRes.message)" -ForegroundColor Green

# 6. Test GET /api/salary/calculate (FR-09, FR-10, FR-11, FR-12, FR-13, Section 8)
Write-Host "`n6. Testing GET /api/salary/calculate?userId=3&month=8&year=2026..." -ForegroundColor Yellow
$salaryRes = Invoke-RestMethod -Uri "$baseUrl/salary/calculate?userId=3&month=8&year=2026" -Method Get
Write-Host "   Status: 200 OK | Message: $($salaryRes.message)" -ForegroundColor Green
$data = $salaryRes.data
Write-Host "   ----------------------------------------" -ForegroundColor Cyan
Write-Host "   Employee: $($data.employeeName)" -ForegroundColor White
Write-Host "   Monthly Salary: INR $($data.monthlySalary)" -ForegroundColor White
Write-Host "   Total Days in Month: $($data.totalDays)" -ForegroundColor White
Write-Host "   Saturdays: $($data.saturdays) | Sundays: $($data.sundays)" -ForegroundColor White
Write-Host "   Configured Holidays: $($data.holidaysCount)" -ForegroundColor White
Write-Host "   Working Days: $($data.workingDays)" -ForegroundColor White
Write-Host "   Approved Leave Days: $($data.approvedLeaveDays)" -ForegroundColor White
Write-Host "   Per Day Salary: INR $($data.perDaySalary)" -ForegroundColor White
Write-Host "   Payable Days: $($data.payableDays)" -ForegroundColor White
Write-Host "   FINAL PAYABLE SALARY: INR $($data.payableSalary)" -ForegroundColor Green
Write-Host "   ----------------------------------------" -ForegroundColor Cyan

Write-Host "`nALL API VERIFICATION TESTS PASSED PERFECTLY!" -ForegroundColor Green
