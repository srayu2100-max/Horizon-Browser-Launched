// Puts the styles that index.html uses into index.html itself, so the web version runs no code from other servers.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const page = path.join(__dirname, '..', 'index.html'), check = process.argv.includes('--check'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'horizon-'));
const was = fs.readFileSync(page, 'utf8'), bare = was.replace(/<style id="tw">[\s\S]*?<\/style>/, '<style id="tw"></style>');
if (!bare.includes('<style id="tw"></style>')) throw new Error('index.html has no place for the styles');
fs.writeFileSync(path.join(tmp, 'index.html'), bare);
execFileSync(process.execPath, [require.resolve('tailwindcss/lib/cli.js'), '-i', path.join(__dirname, 'src/in.css'), '-o', path.join(tmp, 'tw.css'), '--minify', '--content', path.join(tmp, 'index.html')], { cwd: __dirname, stdio: 'pipe' });
const now = bare.replace('<style id="tw"></style>', () => `<style id="tw">${fs.readFileSync(path.join(tmp, 'tw.css'), 'utf8').trim()}</style>`); fs.rmSync(tmp, { recursive: true });
if (check) { if (now !== was) { console.error('The styles in index.html are old. Run "npm run web" in the mac folder.'); process.exit(1); } } else fs.writeFileSync(page, now);
