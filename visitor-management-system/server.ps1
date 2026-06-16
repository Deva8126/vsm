# Simple PowerShell web server to host demo.html on http://localhost:8000
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8000/")

try {
    $listener.Start()
    Write-Host "PowerShell HTTP Server listening on http://localhost:8000/"
    Write-Host "Access the VMS demo at: http://localhost:8000/demo.html"
    
    $demoPath = "C:\Users\DELL Laptop\.gemini\antigravity-ide\scratch\visitor-management-system\demo.html"

    # Serve requests
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $path = $request.Url.AbsolutePath
        Write-Host "Request: $path"

        # Route matching
        if ($path -eq "/" -or $path -eq "/demo.html") {
            if (Test-Path $demoPath) {
                $content = [System.IO.File]::ReadAllBytes($demoPath)
                $response.ContentType = "text/html; charset=utf-8"
                $response.ContentLength64 = $content.Length
                $response.OutputStream.Write($content, 0, $content.Length)
            } else {
                $response.StatusCode = 404
                $html = "<html><body><h1>demo.html not found</h1></body></html>"
                $bytes = [System.Text.Encoding]::UTF8.GetBytes($html)
                $response.ContentLength64 = $bytes.Length
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
        } else {
            # Return 404 for any other asset requests
            $response.StatusCode = 404
            $html = "<html><body><h1>404 Not Found</h1></body></html>"
            $bytes = [System.Text.Encoding]::UTF8.GetBytes($html)
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
        $response.Close()
    }
} catch {
    Write-Error "Server error: $_"
} finally {
    if ($listener) {
        $listener.Stop()
    }
}
