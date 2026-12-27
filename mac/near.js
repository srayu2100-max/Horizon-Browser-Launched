// Which addresses are on the person's own network. Decided from the address itself, never by asking DNS: on a hostile Wi-Fi the
// network answers DNS, and could make a bank look like a device next door. "10.example.com" is a website, not a device.
const net = require('net');
const OWN = /\.(local|lan|internal|test|home\.arpa)$/; // names that can never be a public website
const V4 = /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/, V6 = /^(::1$|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/i;
function isLocal(host) {
    host = String(host || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (net.isIPv4(host)) return V4.test(host);
    if (net.isIPv6(host)) return V6.test(host);
    return !!host && (host === 'localhost' || host.endsWith('.localhost') || !host.includes('.') || OWN.test(host));
}
module.exports = { isLocal };
