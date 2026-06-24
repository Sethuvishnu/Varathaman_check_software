[Setup]
AppName=Payment Processor
AppVersion=1.0.0
AppPublisher=Zero Company
SetupIconFile=assets\icon.ico
DefaultDirName={autopf}\Payment Processor
DefaultGroupName=Payment Processor
OutputDir=dist
OutputBaseFilename=PaymentProcessorSetup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
UninstallDisplayIcon={app}\PaymentProcessor.exe

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"

[Files]
Source: "dist\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Payment Processor"; Filename: "{app}\PaymentProcessor.exe"
Name: "{group}\Uninstall Payment Processor"; Filename: "{uninstallexe}"
Name: "{userdesktop}\Payment Processor"; Filename: "{app}\PaymentProcessor.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\PaymentProcessor.exe"; Description: "Launch Payment Processor"; Flags: nowait postinstall skipifsilent
