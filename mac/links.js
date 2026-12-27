// The address that Talio's website uses to open Horizon from another browser: taliohorizon://open?u=<address on Talio>.
// Any website can use it, so it opens nothing but Talio Enterprise's own site. Everything else gives null.
const SCHEME = 'taliohorizon', SUITE = 'https://talioenterprisesuite.cloud';
function toSuite(link) {
    let u; try { u = new URL(String(link)); } catch { return null; }
    if (u.protocol !== `${SCHEME}:` || u.host !== 'open' || String(link).length > 4000) return null;
    const asked = u.searchParams.get('u'); if (!asked) return `${SUITE}/`;
    let to; try { to = new URL(asked); } catch { return null; }
    return to.origin === SUITE && !to.username && !to.password ? to.href : null;
}
module.exports = { SCHEME, toSuite };
