# ADIN Music Theory Lab

Music theory is usually taught as rules to memorize: "G major has one sharp",
"minor is sad", "the circle of fifths". Underneath, it is simple counting —
twelve notes, repeated higher and higher, with real frequencies behind every
name. This lab shows the counting, spells every scale and chord the correct
way, and lets you hear each one.

![ADIN Music Theory Lab](screenshot.png)

## What is inside

1. **Playable piano** — two octaves (C4–B5), tap any key to hear it and read
   its real frequency, its octave (exactly double), and the length of its
   sound wave in air. Sound is generated in your browser (Web Audio); no
   audio files, nothing downloaded.
2. **Scales** — 14 scales (major, natural/harmonic/melodic minor, all seven
   modes, major/minor pentatonic, blues, whole tone, chromatic) from any of
   12 roots, spelled correctly: G major gets F#, Eb major gets Bb–Eb–Ab,
   F# major gets E# (not F), because each letter must appear once. Shows the
   step recipe (whole/half), every note's frequency, and a play button.
3. **Chords** — 15 chord types (major, minor, diminished, augmented, sus2/4,
   maj7, m7, dominant 7, m7♭5, dim7, add9, 6, m6, 9) from any root, with
   inversions and the bass note named. Played together so you hear the
   feeling the page describes.
4. **Intervals** — the distance between two notes in simple words, with the
   pure frequency ratio (fifth = 3:2, major third = 5:4) and the honest
   compromise: a piano's major third is about 14 cents sharp of pure, its
   fifth only about 2 cents flat — equal temperament explained, not hidden.
5. **Keys and the circle of fifths** — key signature for major and natural
   minor keys, relative major, and the seven diatonic chords of the key with
   roman numerals and each chord's job (home, tension, the sad twin…).
6. **Tempo** — BPM slider to exact note lengths in milliseconds, including
   the dotted-eighth delay time producers actually set.
7. **Harmonics** — the hidden notes inside one note (2×, 3×, 4×… the
   frequency), nearest piano note and cents off, explaining why octaves and
   fifths sound natural and why instruments have different timbres.
8. **Learn + quiz** — eight simple-words ideas and an 8-question quiz whose
   answers are recomputed from the music core in the test suite.

## How to use

Open `index.html` in any browser. That is all — one file, fully offline, no
build, no account. Nothing you tap leaves the page. Works on phones; sound
starts after your first tap (browsers require that).

## Tests

```
node tests/run-tests.js   # 1,795 assertions on the pure logic core
node tests/smoke.js       # 12 first-paint checks against a DOM stub
```

The core tests check textbook values end to end: A4 = 440 Hz, C4 = 261.626 Hz,
octaves doubling and semitone ratios across the whole piano, correct scale
spellings (G major F#, Eb major three flats, F# major E#), every scale from
every root using each letter once, chord spellings and inversions (G7 =
G–B–D–F, 3rd inversion bass F), interval ratios and equal-temperament
compromises in cents, the circle of fifths stepping by seven semitones,
diatonic chords of C/G major and A minor with all notes inside the scale,
120 BPM = 500 ms per beat, harmonics of C4 (3rd near G5, +2 cents), and every
quiz answer recomputed rather than trusted. The smoke test is a DOM stub, not
a real browser — stated honestly; audio needs a real browser tap.

## Honest status

Working educational tool. Frequencies assume A4 = 440 Hz equal temperament,
the standard tuning; historical tunings differ and the interval section says
where the compromise sits. The piano sound is a simple generated tone for
hearing pitch, not a sampled piano. No users, clients, or results are claimed.

## License

MIT — see `LICENSE`.

Built by ADIN — https://adin-company.netlify.app
