param(
    [string]$WorkspacePath,
    [string]$VsixPath,
    [string]$CodePath,
    [string]$RunRoot
)

$ErrorActionPreference = 'Stop'
$extensionRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
if (-not $RunRoot) {
    $RunRoot = Join-Path $extensionRoot '.vscode-test/vsix-measurement'
}
$RunRoot = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($RunRoot)
$userDataDir = Join-Path $runRoot 'user-data'
$extensionsDir = Join-Path $runRoot 'extensions'
$workspaceFile = Join-Path $runRoot 'workspace.txt'
$codePathFile = Join-Path $runRoot 'code-path.txt'
$javaExtension = 'redhat.java@1.58.0'

if (-not $WorkspacePath) {
    if (-not (Test-Path -LiteralPath $workspaceFile -PathType Leaf)) {
        throw 'Pass -WorkspacePath on the first run.'
    }

    $WorkspacePath = (Get-Content -LiteralPath $workspaceFile -Raw -Encoding utf8).Trim()
}

$workspace = (Resolve-Path -LiteralPath $WorkspacePath).ProviderPath
if (-not (Test-Path -LiteralPath (Join-Path $workspace 'resource-workspace.json') -PathType Leaf)) {
    throw "Resource workspace manifest is missing in $workspace."
}

if ($VsixPath) {
    $VsixPath = (Resolve-Path -LiteralPath $VsixPath).ProviderPath
}

if (-not $CodePath -and (Test-Path -LiteralPath $codePathFile -PathType Leaf)) {
    $CodePath = (Get-Content -LiteralPath $codePathFile -Raw -Encoding utf8).Trim()
}

if (-not $CodePath) {
    $codeCommand = Get-Command code -CommandType Application -ErrorAction SilentlyContinue |
            Select-Object -First 1

    if ($null -eq $codeCommand) {
        throw 'Pass -CodePath with the full path to VS Code bin\code.cmd.'
    }

    $CodePath = $codeCommand.Source
}

$codeExecutable = (Resolve-Path -LiteralPath $CodePath).ProviderPath
$codeOptions = @('--user-data-dir', $userDataDir, '--extensions-dir', $extensionsDir)

function Invoke-VsCode {
    param([string[]]$CodeArguments)

    & $codeExecutable @codeOptions @CodeArguments
    if ($LASTEXITCODE -ne 0) {
        throw "VS Code CLI exited with code $LASTEXITCODE."
    }
}

$settingsDir = Join-Path $userDataDir 'User'
$null = New-Item -ItemType Directory -Path $settingsDir, $extensionsDir -Force

$settingsFile = Join-Path $settingsDir 'settings.json'
if (-not (Test-Path -LiteralPath $settingsFile -PathType Leaf)) {
    $settings = [ordered]@{
        'extensions.autoUpdate' = $false
        'extensions.autoCheckUpdates' = $false
        'throwableHighlighter.classColorSource' = 'custom'
        'throwableHighlighter.classColor' = '#E5C07B'
    }

    [System.IO.File]::WriteAllText($settingsFile, ($settings | ConvertTo-Json) + "`n")
}

$installed = @(Invoke-VsCode @('--list-extensions', '--show-versions'))
if (-not $VsixPath -and -not ($installed -match '^hedgerock\.throwable-highlighter@')) {
    throw 'Pass -VsixPath to install the candidate.'
}

if ($installed -notcontains $javaExtension) {
    Invoke-VsCode @('--install-extension', $javaExtension, '--force')
}

if ($VsixPath) {
    Invoke-VsCode @('--install-extension', $VsixPath, '--force')
}

[System.IO.File]::WriteAllText($workspaceFile, $workspace)
[System.IO.File]::WriteAllText($codePathFile, $codeExecutable)
$env:THROWABLE_HIGHLIGHTER_MEASURE_RESOURCES = '1'
$env:THROWABLE_HIGHLIGHTER_MEASURE_REFRESH = '1'

Write-Host "Workspace: $workspace"
Invoke-VsCode @('--new-window', $workspace)
