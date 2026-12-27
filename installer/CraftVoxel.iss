; ------------------------------------------------------------
; CraftVoxel Inno Setup 安装脚本（Windows 标准安装包）
; 前置步骤：先用 PyInstaller 在 Windows 上生成 exe
;   pip install pyinstaller
;   pyinstaller --noconsole --name CraftVoxel main.py
; 然后安装 Inno Setup 6，用 ISCC 编译本脚本输出安装包。
; ------------------------------------------------------------

#define AppName "CraftVoxel"
#define AppVersion "1.0.0"
#define AppPublisher "CraftVoxel Open Source"

[Setup]
AppId={{C1A2B3D4-0001-4E5F-9A6B-CRAFTVOXELPY01}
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

[Files]
; PyInstaller 生成的整个输出目录（exe 及其依赖）
Source: "..\dist\CraftVoxel\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\CraftVoxel";          Filename: "{app}\CraftVoxel.exe"
Name: "{group}\卸载 CraftVoxel";      Filename: "{uninstallexe}"
Name: "{userdesktop}\CraftVoxel";     Filename: "{app}\CraftVoxel.exe"

[Run]
Filename: "{app}\CraftVoxel.exe"; Description: "立即游玩 CraftVoxel"; Flags: nowait postinstall skipifsilent
