const { parentPort, workerData } = require('worker_threads');
const { hash } = require('./safety-hash.js');
const text = Buffer.from(workerData.body).toString('utf8'), names = new Set();
const HOST = /^(?=.{4,253}$)(?=.*[a-z])([a-z0-9_-]{1,63}\.)+[a-z0-9-]{2,63}$/;
if (['ads', 'trackers'].includes(workerData.name)) {
    const except = new Set(); // whole-domain rules only
    for (const line of text.split(/\r?\n/)) {
        const m = /^(@@)?\|\|([a-z0-9.-]+)\^(\$third-party)?$/.exec(line);
        if (m && HOST.test(m[2])) (m[1] ? except : names).add(m[2]);
    }
    for (const name of except) names.delete(name);
} else for (const line of text.split(/\r?\n/)) { const name = line.trim().toLowerCase().replace(/^www\./, ''); if (HOST.test(name)) names.add(name); }
const values = Float64Array.from(names, hash).sort();
parentPort.postMessage(values, [values.buffer]);
