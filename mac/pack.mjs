// Builds Talio.app for Apple Silicon and Intel Macs into dist/
import { packager } from '@electron/packager';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const { version } = createRequire(import.meta.url)('electron/package.json');
const folders = await packager({
    dir: '.', out: 'dist', name: 'Talio', platform: 'darwin', arch: ['arm64', 'x64'],
    electronVersion: version, overwrite: true, asar: true,
    icon: 'build/icon.icns', appBundleId: 'com.talio.launcher',
    appCategoryType: 'public.app-category.business', darwinDarkModeSupport: false,
    ignore: [/^\/(src|build|dist|node_modules)($|\/)/, /^\/(pack\.mjs|build-page\.js|package-lock\.json|README\.md|\.gitignore)$/]
});
for (const folder of folders) {
    // Local signature only. Sharing without a macOS warning needs an Apple Developer ID.
    if (process.platform === 'darwin') {
        execFileSync('codesign', ['--force', '--deep', '--sign', '-', `${folder}/Talio.app`], { stdio: 'inherit' });
    }
    console.log(`Built ${folder}/Talio.app`);
}
if (process.platform !== 'darwin') console.log('Not signed: run this on a Mac, or sign the apps before using them.');
