// The owner's own signature on an update. The key for signing never goes to GitHub, so somebody who takes over the GitHub account
// can publish a release but Horizon will not install it. The version is signed too: an old release cannot be sold as a new one.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const text = (version, sha256) => Buffer.from(`horizon-update\n${version}\n${sha256}\n`);
function publicKey(file = path.join(__dirname, 'update-key.pem')) { // null: this build has no key yet. A key that cannot be read is an error, not "no key"
    if (!fs.existsSync(file)) return null;
    const key = crypto.createPublicKey(fs.readFileSync(file)); if (key.asymmetricKeyType !== 'ed25519') throw new Error('The update key is of the wrong kind'); return key;
}
const sign = (version, sha256, key) => crypto.sign(null, text(version, sha256), key).toString('base64');
function verify(version, sha256, signature, key) { try { return crypto.verify(null, text(version, sha256), key, Buffer.from(String(signature).trim(), 'base64')); } catch { return false; } }
module.exports = { publicKey, sign, verify };
