/* game/say.js: lets the knight, the cat or a boss say something */

/* ---------- messages ---------- */
function sayText(key, vars) {
  const arr = (save.lang === 'tr' && MESSAGES_TR[key]) || MESSAGES[key]; if (!arr || !arr.length) return '';   // Türkçe when chosen in Settings
  const base = G ? { n: G.li + 1, name: langName(G.L.name), boss: langName(G.L.bossName), arrows: G.hero.arrows, total: G.L.waves.length } : {};
  return fmt(pick(arr), Object.assign(base, vars || {}));
}
function say(key, vars) {
  const text = sayText(key, vars); if (!text || !G) return;
  const who = SPEAKER_OF[key] || 'knight';
  Msg.push(text, who === 'boss' ? G.L.boss : who, who === 'boss' ? G.L.bossName : SPEAKER_NAME[who]);
}
