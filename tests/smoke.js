// Smoke test: runs the page's whole script against a minimal DOM stub.
// Catches syntax errors and crashes in first paint. It does NOT replace
// opening the page in a real browser (audio and clicks need a real browser).
// Run: node tests/smoke.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

// Default input values, mirroring the HTML defaults.
const defaults = {
  "scale-root": "C", "scale-type": "major",
  "chord-root": "C", "chord-type": "major", "chord-inv": "0",
  "int-a": "60", "int-b": "67",
  "key-root": "G", "key-mode": "major",
  "bpm": "120", "harm-note": "60"
};
function makeEl(id) {
  return {
    id, value: defaults[id] !== undefined ? defaults[id] : "",
    textContent: "", innerHTML: "", className: "", style: {}, dataset: {},
    classList: { add() {}, remove() {} },
    addEventListener() {},
    getAttribute() { return "0"; }
  };
}
const els = {};
const sandbox = {
  console, setTimeout,
  document: {
    getElementById: id => (els[id] = els[id] || makeEl(id)),
    querySelectorAll: () => []
  }
};
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

const checks = [
  ["piano renders 24 keys (14 white + 10 black)",
    (els["piano"].innerHTML.match(/data-midi/g) || []).length === 24],
  ["piano info shows A4 = 440.0 Hz", els["piano-info"].innerHTML.includes("440.0")],
  ["C major scale shows all white keys + frequencies",
    els["scale-out"].innerHTML.includes("<b>C</b>") && els["scale-out"].innerHTML.includes("261.6")],
  ["scale plain words give the W W H recipe",
    els["scale-plain"].innerHTML.includes("whole · whole · half")],
  ["C major chord shows C E G", ["<b>C</b>", "<b>E</b>", "<b>G</b>"]
    .every(t => els["chord-out"].innerHTML.includes(t))],
  ["interval C to G is a perfect 5th, ratio 3:2",
    els["int-out"].innerHTML.includes("Perfect 5th") && els["int-out"].innerHTML.includes("3:2")],
  ["circle of fifths renders 12 keys",
    (els["circle-out"].innerHTML.match(/<span/g) || []).length === 12],
  ["G major key table shows F#° and one sharp",
    els["key-out"].innerHTML.includes("F#°") && els["key-plain"].innerHTML.includes("1 sharps (F#)")],
  ["tempo table at 120 BPM shows 500 ms beat and 375 ms dotted eighth",
    els["bpm-out"].innerHTML.includes("500 ms") && els["bpm-out"].innerHTML.includes("375 ms")],
  ["harmonics table shows 3rd harmonic near G5",
    els["harm-out"].innerHTML.includes("G5") && els["harm-out"].innerHTML.includes("784.9")],
  ["learn section rendered 8 cards",
    (els["learn-list"].innerHTML.match(/class="plain"/g) || []).length === 8],
  ["quiz rendered 8 questions",
    (els["quiz"].innerHTML.match(/quiz-q/g) || []).length === 8]
];
let fail = 0;
checks.forEach(([name, ok]) => { console.log((ok ? "ok  " : "FAIL") + " " + name); if (!ok) fail++; });
console.log(fail ? "\nSMOKE FAILED" : "\nSMOKE OK (" + checks.length + " checks, zero errors)");
process.exit(fail ? 1 : 0);
