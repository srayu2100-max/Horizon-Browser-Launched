; Installs Horizon Browser on Windows. pack.mjs gives VERSION, SRC (the built app), OUT and HERE (the mac folder).
; Only for the person who installs it: no administrator is asked for, and nothing else on the computer is changed.
;   /S             no questions
;   /PID=123       an update by Horizon itself (updates.js): wait until that Horizon has closed, and write down how it went
;   /RUN           open Horizon at the end
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!define NAME "Horizon Browser"
!define EXE "Horizon Browser.exe"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.talio.launcher"
!define CLIENT "Software\Clients\StartMenuInternet\Horizon Browser"
Name "${NAME}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Horizon Browser"
RequestExecutionLevel user
ManifestDPIAware true
BrandingText "Horizon Browser ${VERSION} - Talio Enterprise"
VIProductVersion "${VERSION}.0"
VIFileVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${NAME}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "FileDescription" "${NAME} installer"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "CompanyName" "Talio Enterprise"
VIAddVersionKey "LegalCopyright" "Talio Enterprise Suite. All rights reserved."
!define MUI_ICON "${HERE}/build/icon.ico"
!define MUI_UNICON "${HERE}/build/icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${HERE}/installer/windows-side.bmp"
!define MUI_WELCOMEPAGE_TITLE "Install Horizon Browser ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "Horizon Browser is the app launcher and browser of the Talio Enterprise Suite.$\r$\n$\r$\nIt is installed only for you, and needs no administrator. If it is installed already, it is updated and your favorites, passwords and settings stay.$\r$\n$\r$\nPress Install to go on."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Open Horizon Browser"
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Var Pid
Var Again
Var Was  ; "1": it was installed before
Var New
Var Old

!macro Result TEXT
  ${If} $Pid != ""
    ClearErrors
    FileOpen $9 "$APPDATA\Horizon Browser\update-result" w
    ${IfNot} ${Errors}
      FileWrite $9 "${TEXT}"
      FileClose $9
    ${EndIf}
  ${EndIf}
!macroend

Function .onInit
  ; Always the same place, also when /D= says something else: this folder is replaced as a whole
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\Horizon Browser"
  StrCpy $New "$INSTDIR.new"
  StrCpy $Old "$INSTDIR.old"
  ${IfNot} ${AtLeastWin10}
  ${OrIfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Horizon Browser needs Windows 10 or 11, 64-bit." /SD IDOK
    SetErrorLevel 3
    Quit
  ${EndIf}
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/PID=" $Pid
  ClearErrors
  ${GetOptions} $0 "/RUN" $1
  ${IfNot} ${Errors}
    StrCpy $Again "1"
  ${EndIf}
  ClearErrors
FunctionEnd

Function Start
  ${If} $Again == "1"
  ${AndIf} ${FileExists} "$INSTDIR\${EXE}"
    SetOutPath "$INSTDIR"
    Exec '"$INSTDIR\${EXE}"'
  ${EndIf}
FunctionEnd

Section
  ${If} $Pid != "" ; Horizon is closing: 0x100000 is the right to wait for it
    System::Call 'kernel32::OpenProcess(i 0x100000, i 0, i $Pid) p .r1'
    ${If} $1 P<> 0
      System::Call 'kernel32::WaitForSingleObject(p r1, i 120000) i .r2'
      System::Call 'kernel32::CloseHandle(p r1)'
    ${EndIf}
  ${EndIf}
  ; An update that was cut off between the two names: the version from before comes back first
  ${IfNot} ${FileExists} "$INSTDIR\${EXE}"
  ${AndIf} ${FileExists} "$Old\${EXE}"
    RMDir /r "$INSTDIR"
    Rename "$Old" "$INSTDIR"
  ${EndIf}
  ${If} ${FileExists} "$INSTDIR\${EXE}"
    StrCpy $Was "1"
  ${EndIf}

  ; The new version is written next to the old one, so nothing is lost if the disk is full or the computer goes off
  RMDir /r "$New"
  ClearErrors
  SetOutPath "$New"
  File /r "${SRC}/*.*"
  WriteUninstaller "$New\Uninstall ${NAME}.exe"
  ${If} ${Errors}
    SetOutPath "$TEMP"
    RMDir /r "$New"
    Goto failed
  ${EndIf}
  SetOutPath "$TEMP"

  RMDir /r "$Old"
  ${If} ${FileExists} "$INSTDIR\*.*"
    StrCpy $3 0
    again:
    ClearErrors
    IfFileExists "$INSTDIR\${EXE}" 0 move
    FileOpen $4 "$INSTDIR\${EXE}" a ; nobody can write to a program that runs
    IfErrors busy ; (reading the error also clears it)
    FileClose $4
    move:
    Rename "$INSTDIR" "$Old" ; Windows does not allow this either while one of its files is open
    IfErrors busy moved
    busy:
      IntOp $3 $3 + 1
      ${If} $3 < 30
      ${AndIf} $Pid != ""
        Sleep 1000
        Goto again
      ${EndIf}
      ${If} $3 < 4
        Sleep 500
        Goto again
      ${EndIf}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Horizon Browser is open. Save your work and close it, then press Retry." /SD IDCANCEL IDRETRY again
      RMDir /r "$New"
      Goto failed
    moved:
  ${EndIf}
  StrCpy $3 0
  put:
  ClearErrors
  Rename "$New" "$INSTDIR"
  ${If} ${Errors}
    IntOp $3 $3 + 1
    ${If} $3 < 20 ; an antivirus can be reading the new files
      Sleep 500
      Goto put
    ${EndIf}
    Rename "$Old" "$INSTDIR"
    RMDir /r "$New"
    Goto failed
  ${EndIf}
  RMDir /r "$Old"

  SetOutPath "$INSTDIR"
  CreateShortcut "$SMPROGRAMS\${NAME}.lnk" "$INSTDIR\${EXE}"
  ${If} $Was != "1" ; not again if the person has deleted it
    CreateShortcut "$DESKTOP\${NAME}.lnk" "$INSTDIR\${EXE}"
  ${EndIf}

  ; Links and files. "--" ends the options, so that an address can never be read as one.
  ; Horizon is only added to the lists: which browser is the default stays the person's choice in Windows' Settings
  !macro Opens KEY TEXT
    WriteRegStr HKCU "Software\Classes\${KEY}" "" "${TEXT}"
    WriteRegStr HKCU "Software\Classes\${KEY}\DefaultIcon" "" "$INSTDIR\${EXE},0"
    WriteRegStr HKCU "Software\Classes\${KEY}\shell\open\command" "" '"$INSTDIR\${EXE}" -- "%1"'
  !macroend
  !insertmacro Opens "taliohorizon" "URL:Talio Horizon link"
  WriteRegStr HKCU "Software\Classes\taliohorizon" "URL Protocol" ""
  !insertmacro Opens "HorizonBrowser.Link" "Web address"
  WriteRegStr HKCU "Software\Classes\HorizonBrowser.Link" "URL Protocol" ""
  !insertmacro Opens "HorizonBrowser.Page" "Web page"
  !insertmacro Opens "HorizonBrowser.PDF" "PDF"
  WriteRegStr HKCU "Software\Classes\.html\OpenWithProgids" "HorizonBrowser.Page" ""
  WriteRegStr HKCU "Software\Classes\.htm\OpenWithProgids" "HorizonBrowser.Page" ""
  WriteRegStr HKCU "Software\Classes\.pdf\OpenWithProgids" "HorizonBrowser.PDF" ""
  WriteRegStr HKCU "${CLIENT}" "" "${NAME}"
  WriteRegStr HKCU "${CLIENT}\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${CLIENT}\shell\open\command" "" '"$INSTDIR\${EXE}"'
  WriteRegStr HKCU "${CLIENT}\Capabilities" "ApplicationName" "${NAME}"
  WriteRegStr HKCU "${CLIENT}\Capabilities" "ApplicationDescription" "The app launcher and browser of the Talio Enterprise Suite"
  WriteRegStr HKCU "${CLIENT}\Capabilities" "ApplicationIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${CLIENT}\Capabilities\StartMenu" "StartMenuInternet" "${NAME}"
  WriteRegStr HKCU "${CLIENT}\Capabilities\URLAssociations" "http" "HorizonBrowser.Link"
  WriteRegStr HKCU "${CLIENT}\Capabilities\URLAssociations" "https" "HorizonBrowser.Link"
  WriteRegStr HKCU "${CLIENT}\Capabilities\FileAssociations" ".html" "HorizonBrowser.Page"
  WriteRegStr HKCU "${CLIENT}\Capabilities\FileAssociations" ".htm" "HorizonBrowser.Page"
  WriteRegStr HKCU "${CLIENT}\Capabilities\FileAssociations" ".pdf" "HorizonBrowser.PDF"
  WriteRegStr HKCU "Software\RegisteredApplications" "${NAME}" "${CLIENT}\Capabilities"

  WriteRegStr HKCU "${UN}" "DisplayName" "${NAME}"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UN}" "Publisher" "Talio Enterprise"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${UN}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Uninstall ${NAME}.exe"'
  WriteRegStr HKCU "${UN}" "QuietUninstallString" '"$INSTDIR\Uninstall ${NAME}.exe" /S'
  WriteRegDWORD HKCU "${UN}" "NoModify" 1
  WriteRegDWORD HKCU "${UN}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UN}" "EstimatedSize" "$0"
  System::Call 'shell32::SHChangeNotify(i 0x8000000, i 0, p 0, p 0)'
  !insertmacro Result "ok"
  Call Start
  Goto done

  failed:
  !insertmacro Result "failed"
  Call Start ; the version from before
  MessageBox MB_ICONSTOP "Horizon Browser could not be installed. Check that there is 1 GB of free space, then try again." /SD IDOK
  SetErrorLevel 2
  Quit
  done:
SectionEnd

Section "Uninstall"
  ${IfNot} ${FileExists} "$INSTDIR\${EXE}" ; never delete a folder that is not Horizon's
    Abort
  ${EndIf}
  SetOutPath "$TEMP"
  open:
  ClearErrors
  FileOpen $0 "$INSTDIR\${EXE}" a
  ${If} ${Errors}
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Horizon Browser is open. Save your work and close it, then press Retry." /SD IDCANCEL IDRETRY open
    SetErrorLevel 2
    Quit
  ${EndIf}
  FileClose $0
  RMDir /r "$INSTDIR"
  Delete "$SMPROGRAMS\${NAME}.lnk"
  Delete "$DESKTOP\${NAME}.lnk"
  DeleteRegKey HKCU "Software\Classes\taliohorizon"
  DeleteRegKey HKCU "Software\Classes\HorizonBrowser.Link"
  DeleteRegKey HKCU "Software\Classes\HorizonBrowser.Page"
  DeleteRegKey HKCU "Software\Classes\HorizonBrowser.PDF"
  DeleteRegValue HKCU "Software\Classes\.html\OpenWithProgids" "HorizonBrowser.Page"
  DeleteRegValue HKCU "Software\Classes\.htm\OpenWithProgids" "HorizonBrowser.Page"
  DeleteRegValue HKCU "Software\Classes\.pdf\OpenWithProgids" "HorizonBrowser.PDF"
  DeleteRegValue HKCU "Software\RegisteredApplications" "${NAME}"
  DeleteRegKey HKCU "${CLIENT}"
  DeleteRegKey HKCU "${UN}"
  System::Call 'shell32::SHChangeNotify(i 0x8000000, i 0, p 0, p 0)'
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete your favorites, history, saved passwords and settings of Horizon Browser on this PC? This cannot be undone." /SD IDNO IDNO keep
  RMDir /r "$APPDATA\Horizon Browser"
  keep:
SectionEnd
