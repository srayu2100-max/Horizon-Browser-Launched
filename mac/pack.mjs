// Builds one universal Horizon Browser.app (Apple Silicon and Intel) into dist/
import { packager } from '@electron/packager';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { harden } from './harden.mjs';
if (process.platform !== 'darwin') {
    console.error('Run this on a Mac: universal apps can only be built there.');
    process.exit(1);
}
const { version } = createRequire(import.meta.url)('electron/package.json');
const folders = await packager({
    dir: '.', out: 'dist', name: 'Horizon Browser', platform: 'darwin', arch: 'universal',
    electronVersion: version, overwrite: true, asar: true,
    icon: 'build/icon.icns', appCopyright: `\u00a9 ${new Date().getFullYear()} Talio Enterprise Suite. All rights reserved.`, appBundleId: 'com.talio.launcher',
    appCategoryType: 'public.app-category.business', darwinDarkModeSupport: true,
    protocols: [{ name: 'Web address', schemes: ['http', 'https'] }],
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
    ignore: [/^\/(src|build|dist|installer|node_modules)($|\/)/, /^\/(pack\.mjs|harden\.mjs|build-page\.js|package-lock\.json|README\.md|\.gitignore)$/]
});
for (const folder of folders) {
    await harden(`${folder}/Horizon Browser.app`);
    // Local signature only. Sharing without a macOS warning needs an Apple Developer ID.
    execFileSync('codesign', ['--force', '--deep', '--sign', '-', `${folder}/Horizon Browser.app`], { stdio: 'inherit' });
    console.log(`Built ${folder}/Horizon Browser.app`);
}
