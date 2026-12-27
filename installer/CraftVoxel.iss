; ------------------------------------------------------------
; CraftVoxel Inno Setup 安装脚本（在 Windows 上生成 .exe 安装包）
; 用法：安装 Inno Setup 6（https://jrsoftware.org/isdl.php），
;       用 ISCC 编译本脚本即可输出 dist\CraftVoxel-Setup-1.0.0.exe
; ------------------------------------------------------------

#define AppName "CraftVoxel"
#define AppVersion "1.0.0"
#define AppPublisher "CraftVoxel Open Source"

[Setup]
AppId={{B7F3C2A1-9E4D-4C8A-9F21-CRAFTVOXEL01}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={autopf}\CraftVoxel
DefaultGroupName=CraftVoxel
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir=..\dist
OutputBaseFilename=CraftVoxel-Setup-{#AppVersion}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\game\index.html

[Files]
Source: "..\game\*"; DestDir: "{app}\game"; Flags: recursesubdirs createallsubdirs
Source: "..\css\*";  DestDir: "{app}\css";  Flags: recursesubdirs createallsubdirs
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\CraftVoxel";          Filename: "{app}\game\index.html"
Name: "{group}\卸载 CraftVoxel";      Filename: "{uninstallexe}"
Name: "{userdesktop}\CraftVoxel";     Filename: "{app}\game\index.html"

[Run]
Filename: "{app}\game\index.html"; Description: "立即游玩 CraftVoxel"; Flags: nowait postinstall skipifsilent
