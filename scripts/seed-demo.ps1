# Demo seed script - run after services are up via gateway (http://localhost:8080)
# Requires a valid JWT in $env:SLMS_TOKEN

$baseUrl = if ($env:SLMS_BASE_URL) { $env:SLMS_BASE_URL } else { "http://localhost:8080" }
$token = $env:SLMS_TOKEN

if (-not $token) {
    Write-Host "Set SLMS_TOKEN to a valid JWT from POST /auth/google"
    exit 1
}

$headers = @{
    Authorization = "Bearer $token"
    "Content-Type" = "application/json"
}

Write-Host "Creating category..."
$category = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/categories" -Headers $headers -Body '{"name":"Programming","description":"Software engineering books"}'

Write-Host "Creating shelf..."
$shelf = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/shelves" -Headers $headers -Body '{"code":"A-01","floor":1,"section":"Programming","capacity":50,"description":"Main programming shelf"}'

Write-Host "Creating book title..."
$book = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/books" -Headers $headers -Body (@{
    isbn = "9780132350884"
    title = "Clean Code"
    author = "Robert C. Martin"
    publisher = "Prentice Hall"
    edition = "1st"
    language = "English"
    description = "Software craftsmanship"
    categoryId = $category.data.id
} | ConvertTo-Json)

Write-Host "Creating book copy..."
$copy = Invoke-RestMethod -Method Post -Uri "$baseUrl/api/books/$($book.data.id)/copies" -Headers $headers -Body (@{
    shelfId = $shelf.data.id
    status = "AVAILABLE"
} | ConvertTo-Json)

Write-Host "Seed complete."
Write-Host "Title ID: $($book.data.id)"
Write-Host "Copy ID: $($copy.data.id)"
Write-Host "QR Token: $($copy.data.qrToken)"
Write-Host "Scan URL: $baseUrl/api/copies/scan/$($copy.data.qrToken)"
