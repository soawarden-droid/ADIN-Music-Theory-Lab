// Extracts the pure logic core from index.html and tests it.
// Run: node tests/run-tests.js
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.split("// CORE-START")[1].split("// CORE-END")[0];
const api = new Function(core + `
return {SHARP_NAMES,FLAT_NAMES,ROOTS,mod12,midiToFreq,freqToMidiFloat,centsBetween,
midiName,parseNote,spellNote,fmtFreq,wavelengthM,periodMs,SCALES,scaleNotes,scaleSteps,
CHORDS,chordNotes,INTERVALS,intervalInfo,FIFTHS,KEY_SIG,keySignature,diatonicChords,
transposeName,beatMs,noteDurations,harmonics,LEARN,QUIZ};`)();

let pass = 0, fail = 0;
function eq(actual, expected, name) {
  const a = String(actual), e = String(expected);
  if (a === e) { pass++; } else { fail++; console.log("FAIL:", name, "\n  got:", a, "\n  want:", e); }
}
function ok(cond, name) { eq(!!cond, true, name); }
function near(actual, expected, tol, name) {
  if (Math.abs(actual - expected) <= tol) { pass++; }
  else { fail++; console.log("FAIL:", name, "\n  got:", actual, "\n  want:", expected, "±", tol); }
}
const J = o => JSON.stringify(o);
const names = arr => arr.map(n => n.name).join(" ");

// --- frequencies: the physics underneath ---
near(api.midiToFreq(69), 440, 1e-9, "A4 = 440 Hz exactly");
near(api.midiToFreq(60), 261.6255653, 1e-6, "C4 = 261.626 Hz");
near(api.midiToFreq(72), 523.2511306, 1e-6, "C5 = 523.251 Hz");
near(api.midiToFreq(81), 880, 1e-9, "A5 = 880 Hz (octave doubles)");
near(api.midiToFreq(57), 220, 1e-9, "A3 = 220 Hz");
near(api.midiToFreq(21), 27.5, 1e-9, "A0, lowest piano key = 27.5 Hz");
near(api.midiToFreq(108), 4186.009, 0.01, "C8, highest piano key");
for (let m = 21; m <= 96; m++) {
  near(api.midiToFreq(m + 12) / api.midiToFreq(m), 2, 1e-12, `octave doubles at midi ${m}`);
  near(api.midiToFreq(m + 1) / api.midiToFreq(m), Math.pow(2, 1 / 12), 1e-12, `semitone ratio at ${m}`);
  near(api.freqToMidiFloat(api.midiToFreq(m)), m, 1e-9, `freq round-trip midi ${m}`);
}
near(api.centsBetween(440, 880), 1200, 1e-9, "octave = 1200 cents");
near(api.centsBetween(440, 440 * Math.pow(2, 1 / 12)), 100, 1e-9, "semitone = 100 cents");
near(api.wavelengthM(343), 1, 1e-12, "343 Hz wave is 1 m in air");
near(api.wavelengthM(440), 0.7795, 0.001, "A4 wavelength ~0.78 m");
near(api.periodMs(440), 2.2727, 0.001, "A4 period ~2.27 ms");
eq(api.fmtFreq(440), "440.0", "fmtFreq 440");
eq(api.fmtFreq(27.5), "27.50", "fmtFreq low note keeps 2 decimals");

// --- note names / parsing ---
eq(api.midiName(60), "C4", "60 = C4 (middle C)");
eq(api.midiName(69), "A4", "69 = A4");
eq(api.midiName(61), "C#4", "61 = C#4");
eq(api.midiName(61, true), "Db4", "61 flat spelling Db4");
eq(api.midiName(70, true), "Bb4", "70 = Bb4");
eq(api.parseNote("Eb").pc, 3, "Eb pitch class 3");
eq(api.parseNote("F#").pc, 6, "F# pitch class 6");
eq(api.parseNote("B#").pc, 0, "B# sounds as C");
eq(api.parseNote("Cb").pc, 11, "Cb sounds as B");
eq(api.parseNote("E#").pc, 5, "E# sounds as F");
eq(api.parseNote("A4").midi, 69, "A4 parses to midi 69");
eq(api.parseNote("C4").midi, 60, "C4 parses to midi 60");
eq(api.parseNote("H"), null, "H is not a note here");
eq(api.parseNote(""), null, "empty is not a note");
for (const r of api.ROOTS) ok(api.parseNote(r), `root ${r} parses`);

// --- spelling: letters must march in order ---
eq(api.spellNote("C", 2, 4), "E", "C major third spelled E");
eq(api.spellNote("C", 2, 3), "Eb", "C minor third spelled Eb, not D#");
eq(api.spellNote("F#", 6, 11), "E#", "F# major 7th spelled E#, not F");
eq(api.spellNote("Gb", 3, 5), "Cb", "Gb major 4th spelled Cb");

// --- scales: textbook spellings ---
eq(names(api.scaleNotes("C", "major")), "C D E F G A B", "C major all white keys");
eq(names(api.scaleNotes("G", "major")), "G A B C D E F#", "G major one sharp F#");
eq(names(api.scaleNotes("D", "major")), "D E F# G A B C#", "D major two sharps");
eq(names(api.scaleNotes("F", "major")), "F G A Bb C D E", "F major one flat Bb");
eq(names(api.scaleNotes("Eb", "major")), "Eb F G Ab Bb C D", "Eb major three flats");
eq(names(api.scaleNotes("A", "minor")), "A B C D E F G", "A natural minor all white keys");
eq(names(api.scaleNotes("E", "minor")), "E F# G A B C D", "E natural minor");
eq(names(api.scaleNotes("A", "harmonicMinor")), "A B C D E F G#", "A harmonic minor raised 7th");
eq(names(api.scaleNotes("C", "majorPent")), "C D E G A", "C major pentatonic");
eq(names(api.scaleNotes("A", "minorPent")), "A C D E G", "A minor pentatonic");
eq(names(api.scaleNotes("C", "blues")), "C D# F F# G A#", "C blues has the blue note");
eq(api.scaleNotes("C", "chromatic").length, 12, "chromatic = 12 notes");
eq(api.scaleNotes("C", "wholeTone").length, 6, "whole tone = 6 notes");
eq(J(api.scaleSteps("major")), "[2,2,1,2,2,2,1]", "major recipe W W H W W W H");
eq(J(api.scaleSteps("minor")), "[2,1,2,2,1,2,2]", "minor recipe W H W W H W W");
for (const type of Object.keys(api.SCALES)) {
  for (const root of api.ROOTS) {
    const notes = api.scaleNotes(root, type);
    eq(notes.length, api.SCALES[type].iv.length, `${root} ${type} length`);
    eq(new Set(notes.map(n => n.pc)).size, notes.length, `${root} ${type} no repeated pitch`);
    eq(notes[0].pc, api.parseNote(root).pc, `${root} ${type} starts on root`);
    eq(api.scaleSteps(type).reduce((s, v) => s + v, 0), 12, `${type} steps sum to octave`);
    if (api.SCALES[type].letters && notes.length === 7) {
      eq(new Set(notes.map(n => n.name[0])).size, 7, `${root} ${type} uses each letter once`);
    }
  }
}
// relative major/minor share notes: A minor = C major pitch set
eq(J(api.scaleNotes("A", "minor").map(n => n.pc).sort((a, b) => a - b)),
   J(api.scaleNotes("C", "major").map(n => n.pc).sort((a, b) => a - b)),
   "A minor and C major share the same seven notes");

// --- chords ---
eq(names(api.chordNotes("C", "major").notes), "C E G", "C major chord");
eq(names(api.chordNotes("C", "minor").notes), "C Eb G", "C minor chord spelled Eb");
eq(names(api.chordNotes("G", "dom7").notes), "G B D F", "G7 = G B D F");
eq(api.chordNotes("G", "dom7").name, "G7", "G dominant 7 name");
eq(names(api.chordNotes("F#", "dim").notes), "F# A C", "F# diminished");
eq(names(api.chordNotes("Bb", "maj7").notes), "Bb D F A", "Bbmaj7");
eq(names(api.chordNotes("C", "sus4").notes), "C F G", "Csus4");
eq(names(api.chordNotes("C", "add9").notes), "C E G D", "Cadd9");
eq(api.chordNotes("C", "major", 1).bass, "E", "C major 1st inversion bass E");
eq(api.chordNotes("C", "major", 2).bass, "G", "C major 2nd inversion bass G");
eq(api.chordNotes("C", "major", 3).bass, "C", "inversion wraps for triad");
eq(api.chordNotes("G", "dom7", 3).bass, "F", "G7 3rd inversion bass F");
for (const type of Object.keys(api.CHORDS)) {
  for (const root of api.ROOTS) {
    const ch = api.chordNotes(root, type);
    eq(ch.notes[0].pc, api.parseNote(root).pc, `${root} ${type} root`);
    eq(new Set(ch.notes.map(n => n.pc)).size, ch.notes.length, `${root} ${type} distinct pitches`);
    const semis = ch.voiced.map(n => n.semitones);
    ok(semis.every((v, i) => i === 0 || v > semis[i - 1]), `${root} ${type} voiced low to high`);
  }
}
// major vs minor differ by exactly one semitone in the middle note
eq(api.chordNotes("C", "major").notes[1].semitones -
   api.chordNotes("C", "minor").notes[1].semitones, 1, "major/minor middle note one key apart");

// --- intervals ---
eq(api.intervalInfo(0).name, "Unison", "0 semitones unison");
eq(api.intervalInfo(7).name, "Perfect 5th", "C to G perfect fifth");
eq(J(api.intervalInfo(7).justRatio), "[3,2]", "fifth pure ratio 3:2");
eq(api.intervalInfo(12).name, "Octave", "12 semitones octave");
eq(api.intervalInfo(6).name, "Tritone", "6 semitones tritone");
eq(api.intervalInfo(4).name, "Major 3rd", "4 semitones major third");
near(api.intervalInfo(4).diffCents, 13.69, 0.05, "piano major third ~14 cents sharp of pure 5:4");
near(api.intervalInfo(7).diffCents, -1.96, 0.05, "piano fifth only ~2 cents flat of pure 3:2");
near(api.intervalInfo(12).justCents, 1200, 1e-9, "octave pure = 1200 cents");
for (let s = 0; s <= 12; s++) {
  eq(api.intervalInfo(s).equalCents, s * 100, `interval ${s} equal cents`);
  ok(api.INTERVALS[s].feel.length > 10, `interval ${s} has plain-words feel`);
}

// --- keys, circle of fifths, diatonic chords ---
eq(J(api.FIFTHS), J(["C","G","D","A","E","B","F#","Db","Ab","Eb","Bb","F"]), "circle of fifths order");
for (let i = 0; i < 12; i++) {
  const a = api.parseNote(api.FIFTHS[i]).pc, b = api.parseNote(api.FIFTHS[(i + 1) % 12]).pc;
  eq(api.mod12(b - a), 7, `circle step ${api.FIFTHS[i]} up a fifth`);
}
eq(api.keySignature("C", "major").count, 0, "C major no sharps/flats");
eq(api.keySignature("G", "major").count, 1, "G major one sharp");
eq(J(api.keySignature("D", "major").accidentals), '["F#","C#"]', "D major F# C#");
eq(J(api.keySignature("Eb", "major").accidentals), '["Bb","Eb","Ab"]', "Eb major three flats");
eq(api.keySignature("A", "minor").count, 0, "A minor no sharps/flats");
eq(api.keySignature("A", "minor").relativeMajor, "C", "A minor relative major C");
eq(api.keySignature("E", "minor").count, 1, "E minor one sharp");
eq(api.keySignature("D", "minor").count, -1, "D minor one flat");
let dc = api.diatonicChords("C", "major");
eq(dc.map(c => c.chordName).join(" "), "C Dm Em F G Am B°", "C major diatonic chords");
eq(dc.map(c => c.roman).join(" "), "I ii iii IV V vi vii°", "C major roman numerals");
dc = api.diatonicChords("G", "major");
eq(dc.map(c => c.chordName).join(" "), "G Am Bm C D Em F#°", "G major diatonic chords");
dc = api.diatonicChords("A", "minor");
eq(dc.map(c => c.chordName).join(" "), "Am B° C Dm Em F G", "A minor diatonic chords");
for (const root of api.ROOTS) {
  for (const mode of ["major", "minor"]) {
    const chords = api.diatonicChords(root, mode);
    eq(chords.length, 7, `${root} ${mode} seven diatonic chords`);
    const scalePcs = new Set(api.scaleNotes(root, mode === "minor" ? "minor" : "major").map(n => n.pc));
    ok(chords.every(c => c.notes.every(n => scalePcs.has(api.parseNote(n).pc))),
       `${root} ${mode} chord notes all inside the scale`);
  }
}

// --- transpose ---
eq(api.transposeName("C", 2), "D", "C up 2 = D");
eq(api.transposeName("C", 7), "G", "C up a fifth = G");
eq(api.transposeName("B", 1), "C", "B up 1 wraps to C");
eq(api.transposeName("Eb", 3, true), "Gb", "Eb up 3 flat spelling Gb");
eq(api.transposeName("G", -7), "C", "G down a fifth = C");

// --- tempo ---
near(api.beatMs(120), 500, 1e-9, "120 BPM beat = 500 ms");
near(api.beatMs(60), 1000, 1e-9, "60 BPM beat = 1 second");
const durs = api.noteDurations(120);
eq(durs.length, 7, "seven note lengths");
near(durs[0].ms, 2000, 1e-9, "whole note at 120 = 2000 ms");
near(durs[3].ms, 375, 1e-9, "dotted eighth at 120 = 375 ms (delay time)");
near(durs[5].ms, 125, 1e-9, "sixteenth at 120 = 125 ms");
near(api.noteDurations(90)[2].ms, 666.67, 0.01, "quarter at 90 BPM");

// --- harmonics ---
const h = api.harmonics(60, 8);
eq(h.length, 8, "eight harmonics");
near(h[1].freq, h[0].freq * 2, 1e-9, "2nd harmonic doubles");
eq(h[1].nearestName, "C5", "2nd harmonic of C4 is C5");
near(h[1].centsOff, 0, 1e-6, "octave harmonic exact");
eq(h[2].nearestName, "G5", "3rd harmonic of C4 near G5");
near(h[2].centsOff, 1.96, 0.05, "3rd harmonic ~2 cents sharp of piano G");
eq(h[3].nearestName, "C6", "4th harmonic C6");
eq(h[4].nearestName, "E6", "5th harmonic near E6");
near(h[4].centsOff, -13.69, 0.05, "5th harmonic ~14 cents flat of piano E");
for (let n = 1; n <= 8; n++) near(h[n - 1].freq / h[0].freq, n, 1e-12, `harmonic ${n} ratio`);

// --- learn + quiz integrity, answers recomputed ---
eq(api.LEARN.length, 8, "eight learn cards");
ok(api.LEARN.every(x => x[0].length > 3 && x[1].length > 60), "learn cards have real text");
eq(api.QUIZ.length, 8, "eight quiz questions");
for (const q of api.QUIZ) {
  eq(q.choices.length, 4, "quiz has 4 choices: " + q.q.slice(0, 30));
  ok(q.answer >= 0 && q.answer < 4, "quiz answer in range");
  ok(q.why.length > 30, "quiz explains why");
}
eq(api.QUIZ[0].choices[api.QUIZ[0].answer], "12", "quiz: 12 notes");
eq(api.QUIZ[1].choices[api.QUIZ[1].answer], "880 Hz", "quiz: octave doubles to 880");
eq(api.QUIZ[2].choices[api.QUIZ[2].answer], "C – E – G", "quiz: C major chord notes");
eq(names(api.chordNotes("C", "major").notes), "C E G", "quiz chord answer recomputed");
eq(api.QUIZ[3].choices[api.QUIZ[3].answer], "F#", "quiz: G major sharp is F#");
ok(names(api.scaleNotes("G", "major")).includes("F#"), "quiz scale answer recomputed");
eq(api.QUIZ[4].choices[api.QUIZ[4].answer], "Perfect fifth", "quiz: C to G fifth");
eq(api.intervalInfo(7).name, "Perfect 5th", "quiz interval recomputed");
eq(api.QUIZ[5].choices[api.QUIZ[5].answer], "500 ms", "quiz: 120 BPM beat");
near(api.beatMs(120), 500, 1e-9, "quiz tempo recomputed");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
