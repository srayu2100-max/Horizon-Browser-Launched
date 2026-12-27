// Signs Horizon's updates. Run it on your own Mac, never on GitHub.
//   node tools/update-key.mjs new                                   once: makes the key
//   node tools/update-key.mjs sign ~/Downloads/Horizon-Browser-Mac.dmg   for each release: makes Horizon-Browser-Mac.dmg.sig
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { sign, verify, publicKey } = require('../signature.js');
const SECRET = process.env.HORIZON_KEY_FILE || path.join(os.homedir(), 'Horizon update key (keep secret).pem'), PUBLIC = path.join(here, 'update-key.pem');
const stop = (why) => { console.error(why); process.exit(1); };
function hidden(question) { // typed characters are not shown
    return new Promise((ok) => {
        process.stdout.write(question); let text = ''; const input = process.stdin; input.setEncoding('utf8'); if (input.isTTY) input.setRawMode(true); input.resume();
        const done = () => { input.off('data', read); if (input.isTTY) input.setRawMode(false); input.pause(); process.stdout.write('\n'); ok(text); };
        const read = (part) => { for (const c of part) { if (c === '\r' || c === '\n') return done(); if (c === '\u0003') process.exit(1); if (c === '\u007f') text = text.slice(0, -1); else text += c; } };
        input.on('data', read); input.once('end', done);
    });
}
const [what, file] = process.argv.slice(2);
if (what === 'new') {
    if (fs.existsSync(SECRET) || fs.existsSync(PUBLIC)) stop('There is a key already. With another key, Horizons that are installed now could not update any more.');
    const passphrase = await hidden('Choose a passphrase (12 characters or more): '); if (passphrase.length < 12) stop('That is too short.');
    const { publicKey: pub, privateKey } = crypto.generateKeyPairSync('ed25519');
    fs.writeFileSync(SECRET, privateKey.export({ type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase }), { mode: 0o600, flag: 'wx' });
    fs.writeFileSync(PUBLIC, pub.export({ type: 'spki', format: 'pem' }));
    console.log(`Secret key: ${SECRET}\nKeep a copy on a USB stick in a safe place. Never put it on GitHub.\nPublic key: ${PUBLIC}\nAdd this one to the repository and release a new version.`);
} else if (what === 'sign' && file) {
    const key = publicKey(PUBLIC); if (!key) stop('There is no key yet. Run: node tools/update-key.mjs new');
    const { version } = require('../package.json'), sha256 = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    console.log(`Version ${version}\nsha256  ${sha256}\nCompare this with the number in the build log on GitHub before you go on.`);
    let secret; try { secret = crypto.createPrivateKey({ key: fs.readFileSync(SECRET), passphrase: await hidden('Passphrase: ') }); } catch { stop('The key could not be opened.'); }
    const signature = sign(version, sha256, secret); if (!verify(version, sha256, signature, key)) stop('This secret key does not belong to update-key.pem.');
    fs.writeFileSync(`${file}.sig`, `${signature}\n`); console.log(`Made ${file}.sig\nAdd it to the release on GitHub, next to the installer.`);
} else stop('Use: update-key.mjs new   or   update-key.mjs sign <file.dmg>');
