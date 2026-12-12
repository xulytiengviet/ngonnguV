; ISCC 7.1.1. Keep x86 and x64 in separate current-user directories.
#define AppName "Ngôn ngữ V"
#define TargetName "NgonNguV-" + Version + "-win-" + Arch
[Setup]
AppId=LongNgo.NgonNguV.{#Arch}
AppName={#AppName} ({#Arch})
AppVersion={#Version}
AppPublisher=Long Ngo
AppPublisherURL=https://github.com/xulytiengviet/ngonnguV
AppSupportURL=https://xulytiengviet.github.io/ngonnguV/windows.html
SetupArchitecture={#Arch}
PrivilegesRequired=lowest
MinVersion=10.0
DefaultDirName={localappdata}\Programs\NgonNguV\{#Arch}
DefaultGroupName={#AppName} ({#Arch})
DisableProgramGroupPage=yes
UninstallDisplayIcon={app}\V.exe
UninstallDisplayName={#AppName} {#Version} ({#Arch})
OutputDir={#Out}
OutputBaseFilename={#TargetName}-Setup
SetupIconFile={#Stage}\v.ico
VersionInfoVersion={#Version}.0
VersionInfoCompany=Long Ngo
VersionInfoDescription={#AppName} · Windows {#Arch}
VersionInfoProductName={#AppName}
VersionInfoProductVersion={#Version}.0
InfoBeforeFile=HUONG-DAN.txt
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=no
RestartApplications=no
[Languages]
#if FileExists(AddBackslash(CompilerPath) + "Languages\Vietnamese.isl")
Name: "vi"; MessagesFile: "compiler:Languages\Vietnamese.isl"
#endif
Name: "en"; MessagesFile: "compiler:Default.isl"
[Tasks]
Name: "desktop"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
[Files]
Source: "{#Stage}\V-{#Arch}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{group}\{#AppName} ({#Arch})"; Filename: "{app}\V.exe"; WorkingDir: "{app}"
Name: "{group}\Hướng dẫn"; Filename: "{app}\HUONG-DAN.txt"
Name: "{userdesktop}\{#AppName} ({#Arch})"; Filename: "{app}\V.exe"; Tasks: desktop
[Run]
Filename: "{app}\V.exe"; Description: "{cm:LaunchProgram,{#AppName}}"; Flags: postinstall nowait skipifsilent
