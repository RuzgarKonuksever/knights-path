/* core/messages.js: what the knight, the cat and the bosses say, in English and Turkish */

/* =====================================================================
   KNIGHT'S PATH — texts, level setup and shared helpers
   ===================================================================== */

/* ---------- MESSAGES: change any text you like ----------
   Placeholders: {n} level number, {name} level name, {w} wave, {total} waves,
                 {boss} boss name, {arrows} arrows left
   Put several texts in one list and the game picks one at random.
   An empty list [] means nothing is said at that moment.                 */
const MESSAGES = {
  levelStart:    ["{name}."],
  tutorial:      ["Stick to move. Up to jump. Down to block."],
  tutorialKeys:  ["{left} and {right} to walk. {jump} to jump. {block} to block. {hit} to hit."],
  waveStart:     [],
  waveClear:     [],
  bossAppear:    [],
  dragonEgg:     ["An egg...?"],
  bossHalf:      [],
  struggle:      ["Careful..."],
  lowArrows:     [],
  noArrows:      ["No arrows left."],
  catHello:      ["Mrrp!"],
  catReturns:    ["Kitty!"],
  catBye:        ["Purrr..."],
  defeat:        ["I fell... but I'll rise again."],
  defeatAgain:   ["Block with the shield, then strike when they miss."],
  checkpoint:    [],
  checkpointBoss: [],
  levelComplete: ["The path is clear. On to the next land."],
  gameComplete:  ["The Shadow King is gone. Time to rest... with Kitty."],
  kingAppear:    ["So you beat my dragon... It couldn't handle you. I will."],   // the Shadow King's entrance (level 10)
  moveTip:       ["Jump and hit: punch the ground. Run and hit: stab."],   // once, before the second wave
  bowTip:        ["Drag the button to aim. Let go to shoot."],
  bowTipKeys:    ["Hold {hit} and point with the mouse. Let go to shoot."]
};
/* who says each message: 'knight' (default), 'cat' or 'boss' */
const SPEAKER_OF = { bossAppear: 'boss', kingAppear: 'boss', catHello: 'cat', catBye: 'cat' };
const SPEAKER_NAME = { knight: 'Sir Knight', cat: 'Kitty' };
/* the same messages in Türkçe, used when Settings > Language is Türkçe. A key missing here is said in English.
   (Menu texts and Turkish names of lands, bosses and items are in ui/language.js.) */
const MESSAGES_TR = {
  levelStart:    ["{name}."],
  tutorial:      ["Çubukla yürü. Yukarı: zıpla. Aşağı: kalkan."],
  tutorialKeys:  ["{left} ve {right}: yürü. {jump}: zıpla. {block}: kalkan. {hit}: vur."],
  waveStart:     [],
  waveClear:     [],
  bossAppear:    [],
  dragonEgg:     ["Bir yumurta...?"],
  bossHalf:      [],
  struggle:      ["Dikkat..."],
  lowArrows:     [],
  noArrows:      ["Okum kalmadı."],
  catHello:      ["Mrrp!"],
  catReturns:    ["Kitty!"],
  catBye:        ["Mırrr..."],
  defeat:        ["Düştüm... ama yine kalkacağım."],
  defeatAgain:   ["Kalkanla korun, ıskalayınca vur."],
  checkpoint:    [],
  checkpointBoss: [],
  levelComplete: ["Yol açıldı. Sıradaki diyara!"],
  gameComplete:  ["Gölge Kral yok oldu. Şimdi dinlenme zamanı... Kitty ile."],
  kingAppear:    ["Demek ejderhamı yendin... O seni durduramadı. Ben durduracağım."],
  moveTip:       ["Zıplayıp vur: yeri yumrukla. Koşarken vur: kılıcı sapla."],
  bowTip:        ["Nişan almak için düğmeyi sürükle. Atmak için bırak."],
  bowTipKeys:    ["{hit}: basılı tut, fareyle nişan al. Atmak için bırak."]
};
