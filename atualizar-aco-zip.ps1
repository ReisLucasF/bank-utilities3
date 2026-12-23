# Gera um novo ACO.zip a partir da pasta ACO e substitui app/public/ACO.zip.
# Uso (na pasta BU):  .\atualizar-aco-zip.ps1
# Se o Windows bloquear:  powershell -ExecutionPolicy Bypass -File .\atualizar-aco-zip.ps1

$ErrorActionPreference = 'Stop'

$raiz    = $PSScriptRoot
$origem  = Join-Path $raiz 'ACO'
$destino = Join-Path $raiz 'app\public\ACO.zip'
$temp    = "$destino.tmp"

# Pastas e arquivos que nunca entram no zip
$pastasIgnoradas   = @('bin', 'obj', '.vs', 'node_modules')
$arquivosIgnorados = @('*.user', '*.suo', 'Thumbs.db', 'desktop.ini', '.DS_Store')

if (-not (Test-Path $origem -PathType Container)) {
    throw "Pasta ACO nao encontrada em: $origem"
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Test-Ignorado([System.IO.FileSystemInfo]$item) {
    $relativo = $item.FullName.Substring($origem.Length).TrimStart('\')
    foreach ($parte in $relativo.Split('\')) {
        if ($pastasIgnoradas -contains $parte) { return $true }
    }
    if (-not $item.PSIsContainer) {
        foreach ($padrao in $arquivosIgnorados) {
            if ($item.Name -like $padrao) { return $true }
        }
    }
    return $false
}

# Nome da entrada no zip, sempre com "/" e dentro de ACO/ (igual ao zip atual)
function Get-NomeEntrada([System.IO.FileSystemInfo]$item) {
    $relativo = $item.FullName.Substring($origem.Length).TrimStart('\').Replace('\', '/')
    if ($item.PSIsContainer) { return "ACO/$relativo/" }
    return "ACO/$relativo"
}

if (Test-Path $temp) { Remove-Item $temp -Force }

$itens = Get-ChildItem -Path $origem -Recurse -Force |
    Where-Object { -not (Test-Ignorado $_) } |
    Sort-Object FullName

$totalArquivos = 0
$zip = [System.IO.Compression.ZipFile]::Open($temp, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $zip.CreateEntry('ACO/') | Out-Null
    foreach ($item in $itens) {
        $nome = Get-NomeEntrada $item
        if ($item.PSIsContainer) {
            $entrada = $zip.CreateEntry($nome)
            $entrada.LastWriteTime = $item.LastWriteTime
        } else {
            # Já grava a data de modificação do arquivo
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $zip, $item.FullName, $nome, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
            $totalArquivos++
        }
    }
}
catch {
    $zip.Dispose()
    $zip = $null
    if (Test-Path $temp) { Remove-Item $temp -Force }
    throw
}
finally {
    if ($zip) { $zip.Dispose() }
}

# Só substitui o zip antigo depois que o novo foi gerado sem erro
Move-Item -Path $temp -Destination $destino -Force

$tamanhoKB = [math]::Round((Get-Item $destino).Length / 1KB, 1)
Write-Host ""
Write-Host "ACO.zip atualizado com sucesso" -ForegroundColor Green
Write-Host "  Arquivos : $totalArquivos"
Write-Host "  Tamanho  : $tamanhoKB KB"
Write-Host "  Destino  : $destino"
