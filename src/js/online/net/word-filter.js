/* online/net/word-filter.js: the filter for bad words in names and in the chat */

/* ---------- the bad-word filter for names and chat: English and Turkish, some Azerbaijani and Russian ----------
   Every word is looked at in two forms: FLAT (no dots and accents, 4 = a, $ = s ..., Cyrillic spelled in Latin letters) and
   KEPT (ı ö ü ş ç stay what they are), because some Turkish words are only rude with the right letters: göt / got, sik / sık.
   In the lists a letter also stands for many of itself (fuuuck) and a vowel for a star (f*ck); x* means "may be missing".
   (In FULL and KEPT "many" is three or more, so that a book is not a "bok".)
     ANY   rude anywhere inside a word       HEAD  rude at the start of a word, whatever follows     (these two are also found
     FULL  rude as the whole word            KEPT  the same, in the kept form                         when the word is torn apart)
     CYR   the start of a word written in Cyrillic
   FINE takes harmless words out first. FINE2 and RUDE2 are about two words in a row ("bastard sword", "kaşar peyniri").        */
const { cleanChat, cleanName } = (() => {
  const ANY = 'fuck|fvck|phuck|bitch|biatch|cunt(?!a)|nigg(a|er|uh)|faggot|a[sz][sz]hole|arsehole|whore|slut|shit|porn|vagina|dildo|jizz|blowjob|handjob|cumshot|motherf|hentai|masturb|orga[sz]m|dickhead|cocksuck|douchebag'
    + '|oro[sz][pb]u|orus[pb]u|orsp[uo]|pezeven[kg]|kah[pb]e|yarra[kgqm]|dalyara|[qgk]ehbe|dillaq|pizd|dolb[oa]eb|dalbayo[bp]|zalup';
  const HEAD = 's[iy]*kt[iy]*r|sikdir|has*iktir|sike(r|yi[mn]|ce|lim|n|sim)|sikme|amci[kgq]|amina*(koy|kod|kor|sok)|aminoglu|amk[oy]|amsalak|yara[kg]|got(u(?!r)|veren|lek|ler)|ibne|kaltak|kevase|fahise|surtuk|serefsiz|gavat|godos'
    + '|yavsak|kanci[kg]|tasa[kg]|dassa[kgq]|sakso(?!f|n)|domal(?!an)|avradi|pic(lik|ler|kurusu)|peyser|ogras|gi[jc]dil|sox(um|aram|acam)|bl(ya|ia|ja)[dt]|mudak|gandon|pid[oa]r|shly*u[xh]a|govno|eblan|uebok|(za|na|vy)eb[aiuly]|xuy|prostit';
  const FULL = '(f|ph)([uv]+c*|c+)[kq](s|z|y|u|you|ya|er|ers|ed|in|ing|off|face|head)?|fcuk|nigg|nigs*|sh[iy]*t(s|e|y|ty|ter|ting)?|btch(es|y)?|(dumb|jack|fat|smart|kick|lard)?ass(es|hat|wipe)?|arse|dick(s|less|face)?|cock(s|head)?|tit(s|ties|ty)|boob(s|ies)?'
    + '|(big|my|your|huge|small|tiny|suck)(cock|dick|ass|tits|boobs|penis)|.*penis.*|.*hitler.*|.*onlyfans.*|.*xvideo.*|.*xnxx.*|sex(y|i|o|ting)?|seksi*|anal|anus|cum(s|ming|med)?|wank(s|er|ers|ing)?|twats*|rap(e|ed|es|ing|ist|ists)|fags*'
    + '|retard(s|ed)?|(neo)?nazis*|horny|milfs*|nudes*|boners*|clit(s|oris)?|fap(ping)?|pedo(s|fil|phile|philes)?|incest|ensest|mofo|stfu|gtfo|kys|pricks*|skanks*|kunt|negros*|kikes*|spics*|gooks*|chinks*|tranny|homos*|bastards*|puss(i|y|ies)|azz|cuck(s|old)?'
    + '|am[kq]+|aq+|mk|ipne.*|pust(lar|luk|un|sun)?|bok(tan|lu|un|unu|una)?|suka|cyka|blya|blet|(na|po)(huy|hui|xuy|xui)|xui|huylo|[jz]h*opa';
  const KEPT = 'sik(im.*|in[ie]*|ik.*|iy(?!or*sa).*|ic[ea].*|iş.*|is|ise.*|isme.*|le(?!t).*|s[ie][nm].*|ti|ti[mnlkğg].*)?|amı(n.*)?|göt(?!ür|z|eb).*|piç.*|oç(lar|um|un|sun)?|kaşar(lar|sın)?';
  const CYR = '(na|po|o|do|ni|za|a)?xu(i|e|ya)|(za|na|po|do|u|vy|ot|raz|pod|pere|pro|iz|ob|o){0,2}eb[aeiounly]|s*pizd|blya([dt]|$)|suk(a|i|u|oi|in)$|suchk|mud(ak|il)|gandon|pid[oa]*r|pedik|zalup|shlyux|dolboeb|govn[oa]|zhop[aeuy]|droch|seks$|porn';
  const FINE = /scunthorpe|s+nigger|niggard|penistone|penisilin|shi+take|shiite|poorness|pussy(cat|foot|willow)|mishit|matsushita/g;
  const FINE2 = /^(bastard swords?|chinks? in|pussy (cats?|willow)|moby dick|homo sapiens|mk ata.*|cum laude|kasar (peynir|tost|ekmek|pizza|sandvi|dilim|rende).*|(eski|taze|rende|sucuklu|dilim) kasar|sik sik|(cok|daha|en|kadar) sik|sik dis.*|dis[a-z]* sik.*|can[a-z]+ sik(?!er|ey|ec|tir|im).*)$/;
  const RUDE2 = /^(amina (koy|kod|kor[au]m|sok).*|(jerk|jack)(ing)? off|(blow|hand) jobs?|kill (yo)?urself|31 cek.*)$/;
  /* the lists as patterns: every letter once or many times, every vowel also as a star */
  const rx = (list, a, b, whole) => new RegExp(a + '(?:' + list.replace(/\[[^\]]+\]|[a-zıöüşçğ]/g, (m, i) => {
    const v = /[aeiouyıöü]/.test(m), x = m.length > 1 ? (v ? '[*' + m.slice(1) : m) : v ? '[*' + m + ']' : m;
    return '*+?{'.includes(list[i + m.length] || ' ') ? x : whole && list[i - 1] !== m && list[i + 1] !== m ? x + '(?:' + x + x + '+)?' : x + '+';
  }) + ')' + b);
  const any = rx(ANY, '', ''), head = rx(HEAD, '^', ''), full = rx(FULL, '^', '$', true), keep = rx(KEPT, '^', '$', true), cyr = rx(CYR, '^', ''), torn = rx(ANY + '|' + HEAD, '^', '(?:s|ing|l[ae]r)?$');
  /* signs and letters that stand for a Latin letter */
  const pairs = (s) => { const o = {}, a = s.split(' '); for (let i = 0; i < a.length; i += 2) o[a[i]] = a[i + 1]; return o; };
  const SIGN = pairs('0 o 1 i 3 e 4 a 5 s 7 t 8 b 9 g @ a $ s € e ! i ¡ i | i + t ı i ə e ø o ł l α a ο o ε e ι i κ k υ u ρ p τ t'
    + ' а a б b в v г g д d е e ж zh з z и i к k л l м m н n о o п p р r с s т t у u ф f х x ц c ч ch ш sh щ sch ъ  ь  ы y э eh ю yu я ya і i є e ґ g ә e ө o ү u ғ g қ k һ h ѕ s ј j');
  const TWIN = pairs('в b н h р p с c у y х x г r');            // Cyrillic letters that only look like Latin ones, for words that mix both (fuсk)
  const few = (s) => s.replace(/(.)\1{2,}/gu, '$1$1$1$1');       // four of a kind say as much as twenty, and keep the patterns fast
  const flat = (w, mixed) => few([...w.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')].map((ch) => (mixed && TWIN[ch]) || (ch in SIGN ? SIGN[ch] : ch)).join(''));
  const kept = (w, tr) => few(w.replace(/İ/g, 'i').replace(/I/g, tr ? 'ı' : 'i').toLowerCase().replace(/[^ıöüşçğ]/gu, (ch) => flat(ch)));
  const bare = (w) => w.replace(/^[*!¡|+]+|[*!¡|+]+$/g, '');

  function rude(w, tr) {                                         // one word; tr: the text has Turkish letters, so a big I is an ı
    w = bare(w); const cut = w.replace(/^\p{N}+|\p{N}+$/gu, ''); // amk61
    for (let q of cut === w ? [w] : [w, cut]) {
      const l = (q.match(/\p{L}/gu) || []).length, n = (q.match(/\p{N}/gu) || []).length; if (!l) continue;
      if (n > l) q = q.replace(/\p{N}/gu, '#');                  // more digits than letters: they are digits (A55)
      const k = kept(q, tr); if (/^şıktı/.test(k)) continue;     // çok şıktır
      const cy = /[\u0400-\u04ff]/.test(q), la = /[a-zıöüşçğə]/i.test(q), f = flat(q, la).replace(FINE, '_');
      if (cy && !la ? cyr.test(f) : any.test(f) || head.test(f) || full.test(f) || keep.test(k)) return true;
    }
    return false;
  }
  const turk = (s) => /[ıİğĞşŞçÇöÖüÜ]/.test(s);
  function find(s) {                                             // where the rude words of a text are: [[from, to], ...]
    const tr = turk(s), W = [], bad = [], ok = [], re = /[\p{L}\p{M}\p{N}@$€!¡|+*]+/gu; let m;
    while ((m = re.exec(s))) W.push({ a: m.index, b: m.index + m[0].length, t: m[0], f: flat(bare(m[0])), n: [...m[0]].length });
    const mark = (i, j) => { for (; i <= j; i++) bad[i] = true; };
    for (let i = 0; i + 1 < W.length; i++) {
      const p = W[i].f + ' ' + W[i + 1].f; if (!/^[\s-]+$/.test(s.slice(W[i].b, W[i + 1].a))) continue;
      if (FINE2.test(p)) ok[i] = ok[i + 1] = true; else if (RUDE2.test(p) || RUDE2.test(W[i].t + ' ' + W[i + 1].f)) mark(i, i + 1);
    }
    W.forEach((w, i) => { if (!ok[i] && [w.t, ...w.t.split(/(?=\p{Lu}\p{Ll})/u)].some((q) => rude(q, tr))) bad[i] = true; });
    for (let i = 0; i < W.length; i++) {                         // words torn apart: f u c k, si-ktir, or os pu
      let t = W[i].t, one = W[i].n === 1, two = W[i].n < 3, tight = true;
      for (let j = i + 1; j < W.length && j < i + 14 && !ok[i] && !ok[j]; j++) {
        const g = s.slice(W[j - 1].b, W[j].a), near = /^[\s._\-–—~]+$/.test(g), n = j - i + 1; t += W[j].t;
        one = one && W[j].n === 1; two = two && near && W[j].n < 3; tight = tight && near && !/\s/.test(g); if (!one && !near) break;
        if (one) { if (n > 2 ? rude(t, tr) : /^(oç|aq)$/i.test(t)) mark(i, j); continue; }
        if (!two && !tight && n > 2) break;
        const f = flat(t); if (!bad[i] && !bad[j] && f.length >= (two || tight || f === 'fuck' ? 4 : 5) && torn.test(f)) mark(i, j);
      }
    }
    return W.filter((w, i) => bad[i]).map((w) => [w.a, w.b]);
  }
  /* no control signs, invisible or right-to-left marks, half letters and towers of accents */
  const plain = (s) => (typeof s === 'string' ? s : '').slice(0, 300).normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ')
    .replace(/[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u200b-\u200f\u202a-\u202e\u2060-\u206f\u2800\u3164\ufe00-\ufe0d\ufeff\uffa0\ufff0-\uffff]/g, '').replace(/[\ud800-\udfff]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1');
  const LINK = /(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+|discord\.gg\S*|bit\.ly\S*|[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*\.(?:(?:com|net|org|io|xyz|ru|tv|tr)(?![\p{L}\p{N}])(?:\/\S*)?|[a-z]{2,10}\/\S+)/giu;
  const noPhone = (s) => s.replace(/\p{Nd}{7,}/gu, (n) => (/000$/.test(n) ? n : '')).replace(/\+?\p{Nd}(?:[\s().\-/]*\p{Nd}){8,}/gu, (n) => (/^\p{Nd}+$/u.test(n) ? n : ''));   // 1000000 coins may stay
  const cutAt = (s, n) => (s.length <= n ? s : s.slice(0, /[\ud800-\udbff]/.test(s[n - 1]) ? n - 1 : n)).trim();
  return {
    cleanChat(text) {
      let s = cutAt(noPhone(plain(text).replace(LINK, ' ')).replace(/\s+/g, ' ').trim(), 80);
      for (const [a, b] of find(s)) s = s.slice(0, a) + '*'.repeat(b - a) + s.slice(b);
      return s;
    },
    cleanName(text) {
      const s = cutAt(plain(text).replace(/[\u{10000}-\u{10ffff}]/gu, '').replace(/[^\p{L}\p{M}\p{N} _.\-']/gu, '').replace(/\s+/g, ' ').trim(), 14), j = s.replace(/[^\p{L}\p{N}]/gu, '');
      return !j || find(s).length || (j.length > 2 && rude(j, turk(s))) || s.search(LINK) >= 0 || noPhone(s) !== s ? 'Knight' : s;
    }
  };
})();
