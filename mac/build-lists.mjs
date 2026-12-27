// Puts a first list of dangerous sites into the app, so that Horizon warns from its very first minute. The app gets newer lists by itself.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const safety = createRequire(import.meta.url)('./safety.js'), out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'app', 'lists');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const counts = {};
for (const name of ['phishing', 'scams']) {
    for (let i = 1; i <= 3 && !counts[name]; i++) {
        try { const v = await safety.fetchList(name, fetch); fs.writeFileSync(path.join(out, `${name}.bin`), Buffer.from(v.buffer, v.byteOffset, v.byteLength)); counts[name] = v.length; }
        catch (error) { console.warn(`${name}, try ${i}: ${error.message}`); await new Promise(r => setTimeout(r, 3000)); }
    }
}
if (!Object.keys(counts).length) { console.error('No list of dangerous sites could be downloaded, so the app was not built. Try again later.'); process.exit(1); }
fs.writeFileSync(path.join(out, 'lists.json'), JSON.stringify({ counts }));
console.log('First lists of dangerous sites:', counts);
