// Who is signed in, asked from Talio's sign-in server. A page can be edited in Developer Tools, so the name it shows is never proof:
// the server is given the sign-in key and answers whose it is. The username is in app_metadata, which only the server can write.
// The address and the publishable key are public (every Talio page carries them); they open nothing by themselves.
const SERVER = 'https://fanxtlynaooxywfgtird.supabase.co', KEY = 'sb_publishable_xcqIDh-H0Kv-nXOPa9JE0w_eOZhCWIs';
// Answers the username, or '' when the server refuses the key. Throws when the server cannot be asked.
async function whoIs(token, fetcher) {
    if (typeof token !== 'string' || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token) || token.length > 8000) return '';
    const res = await fetcher(`${SERVER}/auth/v1/user`, { headers: { apikey: KEY, authorization: `Bearer ${token}` }, cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000) });
    if ([401, 403, 404].includes(res.status)) return '';
    if (!res.ok) throw new Error(`Talio's sign-in server answered ${res.status}`);
    const name = (await res.json())?.app_metadata?.talio;
    return typeof name === 'string' ? name.trim().toLowerCase().slice(0, 200) : '';
}
module.exports = { whoIs };
