// Builds one universal Horizon Browser.app (Apple Silicon and Intel) into dist/, on a Mac.
// With --win: the Windows installer dist/Horizon-Browser-Windows-Setup.exe, on any computer that has NSIS 3 (makensis)
import { packager } from '@electron/packager';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { harden, hardenWindows } from './harden.mjs';
const windows = process.argv.includes('--win'), require = createRequire(import.meta.url);
if (!windows && process.platform !== 'darwin') {
    console.error('Run this on a Mac: universal apps can only be built there.');
    process.exit(1);
}
const { version } = require('electron/package.json');
const appCopyright = `\u00a9 ${new Date().getFullYear()} Talio Enterprise Suite. All rights reserved.`;
const ignore = [/^\/(src|build|dist|installer|node_modules|tests|tools)($|\/)/, /^\/(pack\.mjs|harden\.mjs|build-page\.js|build-web\.js|build-lists\.mjs|package-lock\.json|README\.md|\.gitignore)$/];
if (windows) { await forWindows(); process.exit(0); }
const folders = await packager({
    dir: '.', out: 'dist', name: 'Horizon Browser', platform: 'darwin', arch: 'universal',
    electronVersion: version, overwrite: true, asar: true,
    icon: 'build/icon.icns', appCopyright, appBundleId: 'com.talio.launcher',
    appCategoryType: 'public.app-category.business', darwinDarkModeSupport: true,
    protocols: [{ name: 'Web address', schemes: ['http', 'https'] }, { name: 'Talio Horizon link', schemes: ['taliohorizon'] }], // links.js
    extendInfo: {
        LSFileQuarantineEnabled: true, // macOS checks downloaded files before they are opened
        NSCameraUsageDescription: 'Websites you allow can use the camera.',
        NSLocationUsageDescription: 'Websites you allow can see where you are.', NSLocationWhenInUseUsageDescription: 'Websites you allow can see where you are.',
        NSLocalNetworkUsageDescription: 'Horizon opens routers, switches and scanners on your network.',
        NSMicrophoneUsageDescription: 'Websites you allow can use the microphone.',
        CFBundleDocumentTypes: [
            { CFBundleTypeName: 'Web page', CFBundleTypeRole: 'Viewer', LSHandlerRank: 'Alternate', LSItemContentTypes: ['public.html', 'public.xhtml'] },
            { CFBundleTypeName: 'PDF', CFBundleTypeRole: 'Viewer', LSHandlerRank: 'Alternate', LSItemContentTypes: ['com.adobe.pdf'] }
        ]
    },
    ignore
});
for (const folder of folders) {
    await harden(`${folder}/Horizon Browser.app`);
    // The hardened runtime keeps other programs from putting their code into Horizon. What Chromium needs, and the camera, microphone and
    // location that a person may allow a website, are named here. HORIZON_SIGN_ID is the name of an Apple Developer ID certificate; without
    // it the signature is local only: then macOS cannot tell that the parts belong together, so that one check has to be off.
    const id = process.env.HORIZON_SIGN_ID || '-', app = `${folder}/Horizon Browser.app`, rights = 'dist/rights.plist';
    const names = ['cs.allow-jit', 'cs.allow-unsigned-executable-memory', 'device.camera', 'device.audio-input', 'personal-information.location', ...(id === '-' ? ['cs.disable-library-validation'] : [])];
    fs.writeFileSync(rights, `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>${names.map(n => `<key>com.apple.security.${n}</key><true/>`).join('')}</dict></plist>\n`);
    execFileSync('codesign', ['--force', '--deep', '--options', 'runtime', ...(id === '-' ? [] : ['--timestamp']), '--entitlements', rights, '--sign', id, app], { stdio: 'inherit' });
    if (id === '-') console.warn('NOTE: signed without an Apple Developer ID, so macOS warns people the first time.');
    if (!fs.existsSync('update-key.pem')) console.warn('NOTE: no update-key.pem, so this version trusts any release on GitHub. See "Signing updates" in README.md.');
    console.log(`Built ${folder}/Horizon Browser.app`);
}

async function forWindows() {
    // 64-bit for Intel and AMD. Windows 11 on ARM runs it too
    const mine = require('./package.json').version, [folder] = await packager({
        dir: '.', out: 'dist', name: 'Horizon Browser', platform: 'win32', arch: 'x64', electronVersion: version, overwrite: true, asar: true,
        icon: 'build/icon.ico', appCopyright, win32metadata: { CompanyName: 'Talio Enterprise', FileDescription: 'Horizon Browser', ProductName: 'Horizon Browser' }, ignore
    });
    await hardenWindows(folder);
    const out = path.resolve('dist/Horizon-Browser-Windows-Setup.exe'); fs.rmSync(out, { force: true });
    execFileSync(process.env.MAKENSIS || 'makensis', ['-V2', '-WX', `-DVERSION=${mine}`, `-DSRC=${path.resolve(folder)}`, `-DOUT=${out}`, `-DHERE=${path.resolve('.')}`, 'installer/windows.nsi'], { stdio: 'inherit' });
    if (!fs.existsSync('update-key.pem')) console.warn('NOTE: no update-key.pem, so this version trusts any release on GitHub. See "Signing updates" in README.md.');
    console.warn('NOTE: not signed with a code signing certificate, so Windows SmartScreen warns people the first time.');
    console.log(`Built ${out}`);
}
