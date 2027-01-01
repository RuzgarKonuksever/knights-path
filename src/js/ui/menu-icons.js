/* ui/menu-icons.js: the ways back to the menu, and its small icons */

function goMenu() { clearInterval(typeTimer); G = null; Msg.clear(); toMenu(); sfx('setSong', 'title'); sfx('setBoss', false); sfx('ambience', null); }
function backToMenu() { sfx('ui'); toMenu(); }
function openMap() { sfx('ui'); state = 'levels'; buildLevels(); showScreen('scr-levels'); }
const MENU_ICONS = {   // small pixel icons for the menu buttons
  play: () => pixIcon('menu-play', 14, 14, () => { line(5, 8, 12, 1, '#e6eaeb'); line(6, 8, 12, 2, '#9aa2a6'); line(2, 7, 6, 11, '#c9a24e'); line(1, 12, 4, 9, '#6b4f36'); dot(0, 13, '#c9a24e'); }),
  armory: () => pixIcon('menu-armory', 12, 14, () => { poly([0, 0, 12, 0, 12, 7, 6, 14, 0, 7], '#2a1e15'); poly([1, 1, 11, 1, 11, 7, 6, 12.6, 1, 7], '#8a3b33'); rect(5, 1, 2, 11, '#d4b05a'); rect(1, 4, 10, 2, '#d4b05a'); }),
  shop: () => pixIcon('menu-shop', 12, 14, () => { oval(6, 9, 5.6, 4.8, '#3a2a1e'); oval(6, 9, 4.6, 3.8, '#8a6a46'); rect(4, 2, 4, 3, '#8a6a46'); rect(3, 4, 6, 1, '#3a2a1e'); disc(6, 9.4, 2.2, '#d4b05a'); dot(5, 8, '#f6e2a0'); }),
  trophies: () => pixIcon('menu-troph', 12, 14, () => { poly([2, 0, 5, 0, 7, 6, 4, 6], '#8a3b33'); poly([10, 0, 7, 0, 5, 6, 8, 6], '#5e241d'); disc(6, 9.5, 4.4, '#6f5630'); disc(6, 9.5, 3.3, '#d4b05a'); dot(5, 8, '#f6e2a0'); }),
  story: () => pixIcon('menu-story', 14, 12, () => { rect(2, 2, 10, 8, '#e6d6ae'); rect(0, 1, 2, 10, '#6b4f36'); rect(12, 1, 2, 10, '#6b4f36'); rect(4, 4, 6, 1, '#8a7458'); rect(4, 6, 6, 1, '#8a7458'); rect(4, 8, 4, 1, '#8a7458'); }),
  endless: () => pixIcon('menu-endless', 15, 13, () => { ['..####...####..', '.######.######.', '##...#####...##', '##....###....##', '##...#####...##', '.######.######.', '..####...####..'].forEach((r, y) => { for (let x = 0; x < 15; x++) if (r[x] === '#') { dot(x, y + 4, '#4a3626'); dot(x, y + 3, y < 3 ? '#f0d890' : '#c9a24e'); } }); }),
  daily: () => pixIcon('menu-daily', 13, 14, () => { rect(0, 2, 13, 12, '#2a1e15'); rect(1, 3, 11, 10, '#e6d6ae'); rect(1, 3, 11, 3, '#8a3b33'); rect(3, 0, 2, 4, '#c9a24e'); rect(8, 0, 2, 4, '#c9a24e'); line(4, 9, 6, 11, '#5d6a44', 2); line(6, 11, 10, 7, '#5d6a44', 2); }),
  versus: () => pixIcon('menu-versus', 15, 14, () => { line(2, 1, 11, 10, '#e6eaeb'); line(3, 1, 11, 9, '#9aa2a6'); line(12, 1, 3, 10, '#e6eaeb'); line(11, 1, 3, 9, '#9aa2a6'); line(9, 12, 13, 8, '#c9a24e'); line(1, 8, 5, 12, '#c9a24e'); line(11, 10, 13, 13, '#6b4f36'); line(3, 10, 1, 13, '#6b4f36'); }),
  arena: () => pixIcon('menu-arena', 15, 14, () => { rect(1, 5, 13, 9, '#8e8c90'); rect(1, 5, 13, 1, '#b5b2b6'); for (let j = 0; j < 4; j++) rect(1 + j * 4, 3, 1 + (j % 1) + 1, 2, '#8e8c90'); for (const ax of [3, 7, 11]) { rect(ax - 1, 8, 3, 6, '#2a2420'); dot(ax, 7, '#2a2420'); } line(7, 3, 7, 0, '#4a3a2a'); rect(8, 0, 4, 2, '#8a3b33'); }),
  account: () => pixIcon('menu-acc', 12, 13, () => { disc(6, 4, 3.4, '#2a1e15'); disc(6, 4, 2.5, '#d8c39a'); poly([0, 13, 1, 8, 11, 8, 12, 13], '#2a1e15'); poly([1, 13, 2, 9, 10, 9, 11, 13], '#8a3b33'); }),
  settings: () => pixIcon('menu-set', 13, 13, () => { for (let a = 0; a < 8; a++) rect(Math.round(6.5 + Math.cos(a * 0.785) * 5 - 1.5), Math.round(6.5 + Math.sin(a * 0.785) * 5 - 1.5), 3, 3, '#8f887a'); disc(6.5, 6.5, 4.3, '#c9c2b2'); disc(6.5, 6.5, 1.8, '#3a2a1e'); })
};
