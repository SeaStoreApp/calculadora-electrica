# Instala el paquete, lo abre desde su protocolo y lo desinstala. SOLO para el Windows desechable de GitHub.
# El paquete va sin firmar (lo firma la Microsoft Store), así que aquí se firma una copia con un certificado
# inventado y se le dice a Windows que se fíe de él. En un PC de verdad eso rebajaría su seguridad.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_ENVIRONMENT -ne 'github-hosted') {
  throw 'Este script cambia en que confia Windows. Solo se puede usar en GitHub.'
}

$paquete = (Get-Item dist\*.msix).FullName
$copia = Join-Path $env:RUNNER_TEMP 'prueba.msix'
Copy-Item $paquete $copia

# Lo que dice el paquete de sí mismo
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($copia)
$lector = New-Object IO.StreamReader($zip.GetEntry('AppxManifest.xml').Open(), [Text.Encoding]::UTF8)
$manifiesto = ([xml]$lector.ReadToEnd()).Package
$lector.Dispose(); $zip.Dispose()
$identidad = $manifiesto.Identity.Name
$titulo = $manifiesto.Properties.DisplayName
$protocolo = ($manifiesto.Applications.Application.Extensions.Extension | Where-Object Category -eq 'windows.protocol').Protocol.Name

# Firmar la copia
$certificado = New-SelfSignedCertificate -Type Custom -Subject $manifiesto.Identity.Publisher -KeyUsage DigitalSignature `
  -FriendlyName 'Prueba' -CertStoreLocation 'Cert:\CurrentUser\My' `
  -TextExtension @('2.5.29.37={text}1.3.6.1.5.5.7.3.3', '2.5.29.19={text}')
$cer = Join-Path $env:RUNNER_TEMP 'prueba.cer'
Export-Certificate -Cert $certificado -FilePath $cer | Out-Null
Import-Certificate -FilePath $cer -CertStoreLocation 'Cert:\LocalMachine\TrustedPeople' | Out-Null
$firmar = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\signtool.exe" | Sort-Object FullName | Select-Object -Last 1
& $firmar.FullName sign /fd SHA256 /sha1 $certificado.Thumbprint $copia
if ($LASTEXITCODE -ne 0) { throw 'No se ha podido firmar la copia' }

Add-AppxPackage $copia
$instalada = Get-AppxPackage $identidad
if (-not $instalada) { throw 'No se ha instalado' }
"Instalada: version $($instalada.Version)"
$datos = Join-Path $env:LOCALAPPDATA "Packages\$($instalada.PackageFamilyName)"

# Abrirla como lo hará SeaStore, con texto de más detrás
Start-Process "${protocolo}://potencia/?tension=999#../../"
$ventana = $null
foreach ($intento in 1..60) {
  Start-Sleep -Milliseconds 500
  $ventana = Get-Process | Where-Object { $_.MainWindowTitle -eq $titulo -and $_.Path -like "$($instalada.InstallLocation)*" }
  if ($ventana) { break }
}
if (-not $ventana) { throw 'Su protocolo no ha abierto la ventana' }
"Abierta desde ${protocolo}://"

# Lo que se ve, para mirarlo después
Start-Sleep 3
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$zona = [Windows.Forms.Screen]::PrimaryScreen.Bounds
$captura = New-Object Drawing.Bitmap $zona.Width, $zona.Height
[Drawing.Graphics]::FromImage($captura).CopyFromScreen($zona.Location, [Drawing.Point]::Empty, $zona.Size)
$captura.Save((Join-Path $PWD 'dist\instalada.png'))

$ventana.CloseMainWindow() | Out-Null
if (-not $ventana.WaitForExit(10000)) { throw 'No se ha cerrado' }

Remove-AppxPackage $instalada.PackageFullName
if (Get-AppxPackage $identidad) { throw 'No se ha desinstalado' }
Start-Sleep 2
if (Test-Path $datos) { throw 'Al desinstalar ha dejado su carpeta de datos' }
'Desinstalada, sin dejar nada'
