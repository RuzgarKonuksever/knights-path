/* audio/songs.js: the tunes of the lands, written as notes and chords (part of Snd) */

  /* ---------- songs (hand-composed) ----------
     Melody: "note:steps" ("d5:2 c5 e5:2", default 1 step, r = rest), bars split by "|".
     Chords: one per bar. A step is an eighth note.                              */
  const SONGS = {
    // Great hall, D Dorian, 3/4: harp, lute bass, soft drone, recorder, frame drum
    title: { bpm: 84, beats: 3, div: 2, drone: { notes: [38, 45, 50], vol: 0.05, lp: 1300, buzz: 0 },
      sec: {
        A: ['d5:2 c5 d5 e5:2 | f5:4 e5:2 | d5:2 c5:2 e5:2 | a4:6 | d5:2 e5 f5 g5:2 | a5:3 g5 f5:2 | e5:2 d5:2 c5:2 | d5:6', 'Dm Dm C Am Dm F C Dm'],
        B: ['f5:2 g5:2 a5:2 | b5:3 a5 g5:2 | a5:2 e5:2 f5:2 | g5:4 e5:2 | f5:2 e5:2 d5:2 | e5:2 c5:2 a4:2 | c5:3 d5 e5:2 | d5:6', 'F G Am C Dm Am C Dm'] },
      form: [['A', 0], ['A', 1], ['B', 1], ['A', 2]] },
    // Misty Woods, E Aeolian, 4/4: hurdy-gurdy drone, lute, recorder, light frame drum
    meadow: { bpm: 72, beats: 4, div: 2, drone: { notes: [40, 47, 52], vol: 0.06, lp: 2000, buzz: 0.25 },
      sec: {
        A: ['e5:3 f#5 g5:2 f#5:2 | e5:4 b4:4 | d5:2 e5:2 f#5:2 a5:2 | g5:6 f#5:2 | e5:3 d5 c5:2 b4:2 | a4:2 b4:2 c5:2 a4:2 | d5:3 c5 b4:2 d5:2 | e5:8', 'Em Em D G C Am D Em'],
        B: ['b5:4 a5:2 g5:2 | a5:3 g5 f#5:4 | g5:2 f#5:2 e5:2 d5:2 | f#5:6 r:2 | e5:2 g5:2 f#5:2 e5:2 | d5:4 b4:4 | c5:2 d5:2 b4:2 d5:2 | e5:8', 'G D Em Bm C G D Em'] },
      form: [['A', 0], ['A', 1], ['B', 1], ['A', 2]] },
    // Harvest Village, G Mixolydian estampie in 6/8 with open / closed endings: shawm, tabor, tambourine
    sunset: { bpm: 70, beats: 2, div: 3, drone: { notes: [43, 50, 55], vol: 0.045, lp: 2600, buzz: 0.5 },
      sec: {
        P1o: ['g4 a4 b4 d5:2 b4 | c5:2 e5 d5:2 c5 | b4 c5 d5 g4:2 b4 | a4:2 c5 f5:2 e5 | d5 e5 f5 e5:2 d5 | c5 b4 c5 a4:3', 'G C G F Dm Am'],
        P1c: ['g4 a4 b4 d5:2 b4 | c5:2 e5 d5:2 c5 | b4 c5 d5 g4:2 b4 | a4:2 c5 f5:2 e5 | f5 e5 d5 c5:2 a4 | a4 f4 a4 g4:3', 'G C G F F G'],
        P2o: ['e5:2 f5 g5:2 e5 | f5 e5 d5 c5:2 a4 | g5:2 e5 c5:2 e5 | d5:3 b4:2 d5 | c5 d5 e5 f5:2 e5 | d5 c5 b4 a4:3', 'C F C G F Am'],
        P2c: ['e5:2 f5 g5:2 e5 | f5 e5 d5 c5:2 a4 | g5:2 e5 c5:2 e5 | d5:3 b4:2 d5 | a4 c5 f5 e5:2 d5 | c5 a4 f4 g4:3', 'C F C G F G'] },
      form: [['P1o', 0], ['P1c', 0], ['P2o', 0], ['P2c', 0], ['P1o', 1], ['P1c', 1], ['P2o', 1], ['P2c', 1]] },
    // Stone Keep at night, E Phrygian, 4/4: dark drone, low choir, war drums, low horn, distant bell
    castle: { bpm: 64, beats: 4, div: 2, drone: { notes: [40, 47], vol: 0.06, lp: 900, buzz: 0 },
      sec: {
        A: ['e4:4 f4:2 e4:2 | d4:2 e4:2 g4:4 | f4:4 e4:2 d4:2 | e4:8 | a4:4 g4:2 f4:2 | g4:2 f4:2 e4:2 d4:2 | f4:4 g4:2 f4:2 | e4:8', 'Em Em F Em Am Dm F Em'],
        B: ['g4:4 a4:2 b4:2 | c5:4 b4:2 a4:2 | d5:4 c5:2 b4:2 | b4:8 | c5:4 b4:2 a4:2 | a4:4 g4:2 f4:2 | f4:4 g4:2 f4:2 | e4:8', 'G Am G Em Am Dm F Em'] },
      form: [['A', 0], ['B', 1], ['A', 1], ['B', 1]] },
    // Frozen Pass and Ice Caves, A Aeolian, slow 3/4: wind drone, high harp, glass bells, breathy recorder
    ice: { bpm: 58, beats: 3, div: 2, drone: { notes: [45, 52], vol: 0.04, lp: 650, buzz: 0, wind: 8, windF: 900 },
      sec: {
        A: ['e5:2 a5:2 b5:2 | c6:4 b5:2 | a5:2 g5:2 e5:2 | e5:6 | d5:2 f5:2 a5:2 | g5:3 e5 c5:2 | d5:2 e5:2 g5:2 | a4:6', 'Am F G Am Dm C Em Am'],
        B: ['a5:2 c6:2 e6:2 | d6:3 c6 b5:2 | c6:2 b5:2 a5:2 | b5:6 | a5:2 g5:2 f5:2 | e5:2 g5:2 c6:2 | b5:3 a5 g5:2 | a5:6', 'F C Am Em F C G Am'] },
      form: [['A', 0], ['A', 1], ['B', 1], ['A', 2]] },
    // Haunted Crypt, D Phrygian, slow 4/4: low "oo" choir, low recorder, distant bells, sparse frame drum
    crypt: { bpm: 54, beats: 4, div: 2, drone: { notes: [38, 45], vol: 0.045, lp: 600, buzz: 0 },
      sec: {
        A: ['d5:4 eb5:2 d5:2 | c5:2 bb4:2 a4:4 | bb4:2 c5:2 d5:2 eb5:2 | d5:8 | g5:4 f5:2 eb5:2 | f5:2 eb5:2 d5:2 c5:2 | eb5:3 d5 c5:2 eb5:2 | d5:8', 'Dm Dm Eb Dm Gm Cm Eb Dm'],
        B: ['bb4:4 a4:2 g4:2 | a4:2 c5:2 f5:4 | g5:4 f5:2 eb5:2 | d5:6 r:2 | f5:2 eb5:2 d5:2 bb4:2 | c5:4 eb5:2 g4:2 | bb4:2 a4:2 g4:2 eb5:2 | d5:8', 'Gm F Eb Dm Bb Cm Eb Dm'] },
      form: [['A', 0], ['B', 0], ['A', 1], ['B', 1]] },
    // Misty Swamp, G Dorian, 4/4: murky drone, low lute ostinato, harp and recorder through the reeds, frogs
    swamp: { bpm: 76, beats: 4, div: 2, drone: { notes: [43, 50], vol: 0.06, lp: 480, buzz: 0.15 },
      sec: {
        A: ['d5:3 c5 bb4:2 a4:2 | g4:6 a4:2 | bb4:2 c5:2 e5:2 d5:2 | d5:6 r:2 | f5:3 e5 d5:2 c5:2 | d5:2 a4:2 c5:2 bb4:2 | e5:2 d5:2 c5:2 a4:2 | g4:8', 'Gm Gm C Gm F Dm C Gm'],
        B: ['f5:4 d5:2 f5:2 | c5:4 a4:2 c5:2 | d5:2 bb4:2 g4:2 bb4:2 | e5:6 r:2 | f5:3 e5 d5:2 a4:2 | c5:2 e5:2 a4:4 | a4:3 g4 f4:2 a4:2 | g4:8', 'Bb F Gm C Dm Am F Gm'] },
      form: [['A', 0], ['A', 1], ['B', 1], ['A', 2]] },
    // Burning Forest and Volcano Forge, A Phrygian (major at the cadences), driving 4/4: davul, tabor, shawm, horn
    fire: { bpm: 116, beats: 4, div: 2, drone: { notes: [45, 52], vol: 0.05, lp: 1500, buzz: 0.6 },
      sec: {
        A: ['a4:2 bb4 a4 g4:2 a4:2 | c5:2 bb4 a4 bb4:4 | d5:2 c5 bb4 c5:2 d5:2 | e5:6 r:2 | f5:2 e5 d5 e5:2 f5:2 | d5:2 c5 bb4 a4:2 d5:2 | bb4:3 a4 g4:2 bb4:2 | a4:6 r:2', 'Am Am Gm A F Dm Bb A'],
        B: ['a5:2 g5 f5 e5:2 d5:2 | f5:2 e5 d5 bb4:4 | c5:2 e5:2 g5:2 e5:2 | e5:4 c#5:2 e5:2 | f5:2 e5:2 d5:2 f5:2 | g5:3 f5 e5:2 d5:2 | d5:2 f5:2 d5 c5 bb4:2 | a4:8', 'Dm Bb C A Dm Gm Bb A'] },
      form: [['A', 0], ['B', 0], ['A', 1], ['B', 2]] },
    // Shadow Castle, the final keep, C Phrygian, 4/4: dark choir, horns, war drums, tolling bells, buzzing drone
    final: { bpm: 90, beats: 4, div: 2, drone: { notes: [36, 43, 48], vol: 0.05, lp: 800, buzz: 0.35 },
      sec: {
        A: ['c5:4 db5:2 c5:2 | eb5:3 db5 c5:2 ab4:2 | bb4:4 c5:2 db5:2 | c5:6 g4:2 | f5:4 eb5:2 db5:2 | db5:2 c5:2 ab4:4 | g5:3 f5 eb5:2 db5:2 | d5:4 b4:4', 'Cm Ab Bbm Cm Fm Db Eb G'],
        B: ['g5:3 f5 eb5:2 g5:2 | ab5:4 g5:2 f5:2 | g5:3 eb5 bb4:2 eb5:2 | f5:4 db5:4 | c5:2 f5:2 ab5:2 g5:2 | f5:3 eb5 db5:2 f5:2 | d5:2 f5:2 eb5:2 d5:2 | c5:8', 'Cm Ab Eb Bbm Fm Db G Cm'],
        C: ['c5:4 eb5:4 | f5:4 ab5:4 | g5:6 f5:2 | eb5:4 d5:4 | c5:4 eb5:4 | db5:4 f5:4 | eb5:3 db5 c5:2 b4:2 | c5:8', 'Ab Db Cm G Ab Db G Cm'] },
      form: [['A', 0], ['B', 0], ['A', 1], ['C', 1], ['B', 2]] }
  };
