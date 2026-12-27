// Start options that would let another program look inside Horizon or weaken its protection. The installed app does not start with them.
const REFUSED = ['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address', 'remote-allow-origins', 'no-sandbox', 'disable-web-security', 'disable-site-isolation-trials',
    'ignore-certificate-errors', 'ignore-certificate-errors-spki-list', 'allow-running-insecure-content', 'host-rules', 'host-resolver-rules', 'proxy-server', 'proxy-pac-url', 'ssl-key-log-file', 'log-net-log',
    'renderer-cmd-prefix', 'utility-cmd-prefix', 'gpu-launcher', 'js-flags', 'use-mock-keychain', 'password-store', 'user-data-dir'];
const refused = (has) => REFUSED.filter(name => has(name));
module.exports = { refused, REFUSED };
