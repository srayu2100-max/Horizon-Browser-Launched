// Names are kept as sorted 53-bit numbers: half a million take about 4 MB.
function hash(text) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
}
function has(list, value) {
    let low = 0, high = list.length - 1;
    while (low <= high) { const mid = (low + high) >> 1; if (list[mid] === value) return true; if (list[mid] < value) low = mid + 1; else high = mid - 1; }
    return false;
}
module.exports = { hash, has };
