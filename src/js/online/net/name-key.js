/* online/net/name-key.js: names: which letters they may have, when two names are the same, and which ones nobody may take */

/* A name belongs to one player only. Two names are the same when their keys are: small letters, no dots on or under them, no spaces and signs ("Mauro", "mauro" and "M_a uro").
   The rules of the database work out the same key (nick/$uid/k in firebase/database.rules.json), so a changed page cannot get around it */
const NAME_MARKS = { 'İ': 'i', 'I': 'i', 'ı': 'i', 'ş': 's', 'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ü': 'u', 'ə': 'e' };
const nameKey = (n) => String(n || '').replace(/[İI]/g, 'i').toLowerCase().replace(/[ışçğöüə]/g, (c) => NAME_MARKS[c]).replace(/[ _.\-']/g, '');
/* only the letters that have a key: é becomes e, Cyrillic letters that look like Latin ones become them, all others fall out */
const NAME_TWIN = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x', 'у': 'y', 'і': 'i', 'к': 'k', 'м': 'm', 'т': 't', 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'У': 'Y', 'І': 'I' };
const NAME_OK = /^[A-Za-z0-9İıŞşÇçĞğÖöÜüƏə _.\-']$/;
function nameTidy(n) {
  const s = [...String(n || '').normalize('NFC')].map((c) => (NAME_OK.test(c) ? c : NAME_TWIN[c] || (c.normalize('NFD')[0] !== c && NAME_OK.test(c.normalize('NFD')[0]) ? c.normalize('NFD')[0] : ''))).join('').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  const t = s ? cleanName(s) : ''; return nameKey(t) ? t : '';
}
/* ADMIN and VIP are no names, also not written with signs in between or with a 1 for the i. Mauro is the owner's */
const nameKept = (n) => { const k = nameKey(n); return /[a4]dm[i1l]n/.test(k) || /v[i1l]p/.test(k.replace(/viper/g, '')) || /^m[a4]ur[o0]$/.test(k); };
