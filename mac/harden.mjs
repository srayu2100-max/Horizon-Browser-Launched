// Locks down and trims a built Talio.app. Must run before the app is signed.
import { flipFuses, FuseVersion, FuseV1Options as F } from '@electron/fuses';
import fs from 'node:fs';
import path from 'node:path';

const KEEP = new Set(['en', 'en_GB', 'th', 'vi', 'zh_CN', 'zh_TW', 'ja', 'ko', 'fr', 'de', 'es']);

export async function harden(app) {
    // Languages for Chromium's own messages; the rest fall back to English
    for (const dir of ['Contents/Resources', 'Contents/Frameworks/Electron Framework.framework/Versions/A/Resources'].map(d => path.join(app, d))) {
        for (const name of fs.readdirSync(dir)) {
            if (name.endsWith('.lproj') && !KEEP.has(name.slice(0, -6).replace(/_(FEMININE|MASCULINE|NEUTER)$/, ''))) fs.rmSync(path.join(dir, name), { recursive: true });
        }
    }
    await flipFuses(app, {
        version: FuseVersion.V1,
        [F.RunAsNode]: false,                              // cannot be used to run other scripts
        [F.EnableNodeOptionsEnvironmentVariable]: false,
        [F.EnableNodeCliInspectArguments]: false,          // no debugger attached from outside
        [F.EnableCookieEncryption]: true,                  // cookies encrypted with a key in the Mac's Keychain
        [F.EnableEmbeddedAsarIntegrityValidation]: true,   // refuses to start if the app's files were changed
        [F.OnlyLoadAppFromAsar]: true,
        [F.GrantFileProtocolExtraPrivileges]: false
    });
}
