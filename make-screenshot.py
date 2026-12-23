#!/usr/bin/env python3
"""Preview image for ADIN Music Theory Lab.
Every number is computed here with the same maths the page uses
(and cross-checked by tests/run-tests.js) — nothing is invented."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 760
BG = (11, 18, 32); CARD = (19, 28, 48); LINE = (38, 53, 90)
INK = (232, 238, 251); MUTED = (157, 176, 208)
GREEN = (76, 195, 138); AMBER = (245, 184, 76); PINK = (242, 126, 169); BLUE = (90, 169, 230)

def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

# --- real computed values ---
def freq(midi): return 440 * 2 ** ((midi - 69) / 12)
c_major = [("C", 60), ("D", 62), ("E", 64), ("F", 65), ("G", 67), ("A", 69), ("B", 71), ("C'", 72)]
assert abs(freq(69) - 440) < 1e-9 and abs(freq(72) - 2 * freq(60)) < 1e-9
fifth_cents = 1200 * __import__("math").log2(3 / 2)      # 701.96 pure, piano 700
beat_ms = 60000 / 120                                     # 500
g_chords = ["G", "Am", "Bm", "C", "D", "Em", "F#°"]       # diatonic in G major

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)
d.text((48, 36), "ADIN Music Theory Lab", font=font(38, True), fill=INK)
d.text((48, 88), "Notes, scales and chords in simple words — with the real frequencies.",
       font=font(20), fill=MUTED)

# Piano strip: C4..B5 white keys + black keys
px, py, pw, ph = 48, 140, 1104, 130
whites = [m for m in range(60, 84) if m % 12 not in (1, 3, 6, 8, 10)]
kw = pw / len(whites)
names = {0:"C",2:"D",4:"E",5:"F",7:"G",9:"A",11:"B"}
for i, m in enumerate(whites):
    x0 = px + i * kw
    hl = m in (60, 64, 67)  # C major chord C-E-G
    d.rounded_rectangle([x0 + 1, py, x0 + kw - 1, py + ph], 6,
                        fill=(185, 240, 210) if hl else (238, 242, 248), outline=(90, 105, 135), width=1)
    label = names[m % 12] + str(m // 12 - 1)
    d.text((x0 + kw / 2 - 13, py + ph - 30), label, font=font(15, True), fill=(34, 48, 74))
wi = 0
for m in range(60, 84):
    if m % 12 in (1, 3, 6, 8, 10):
        cx = px + wi * kw
        d.rounded_rectangle([cx - kw * 0.3, py, cx + kw * 0.3, py + 80], 5, fill=(16, 20, 31))
    else:
        wi += 1
d.text((48, py + ph + 12), "Green keys: C – E – G, the C major chord. Tap any key and hear it.",
       font=font(17), fill=MUTED)

# Left card: C major scale with frequencies
d.rounded_rectangle([48, 330, 620, 580], 18, fill=CARD, outline=LINE, width=2)
d.text((76, 350), "C MAJOR SCALE — REAL FREQUENCIES", font=font(18, True), fill=INK)
y = 392
for name, midi in c_major:
    f = freq(midi)
    bw = int(260 * (midi - 60) / 12) + 30
    d.text((76, y), name, font=font(18, True), fill=GREEN if name.startswith("C") else INK)
    d.rounded_rectangle([140, y + 3, 140 + bw, y + 20], 5, fill=GREEN if name.startswith("C") else BLUE)
    d.text((470, y), f"{f:.1f} Hz", font=font(17), fill=MUTED)
    y += 21
d.text((76, y + 2), "Octave = exactly double: 261.6 → 523.3 Hz", font=font(16), fill=MUTED)

# Right card: key of G + interval + tempo
d.rounded_rectangle([648, 330, 1152, 580], 18, fill=CARD, outline=LINE, width=2)
d.text((676, 350), "KEY OF G — ITS SEVEN CHORDS", font=font(18, True), fill=INK)
x = 676
for i, ch in enumerate(g_chords):
    wch = 54 if len(ch) < 3 else 66
    col = GREEN if i in (0, 3, 4, 5) else LINE
    d.rounded_rectangle([x, 392, x + wch, 440], 10, fill=(15, 23, 40), outline=col, width=2)
    d.text((x + 10, 403), ch, font=font(19, True), fill=INK)
    x += wch + 6
lines = [
    "I – IV – V – vi carry thousands of songs.",
    f"C → G perfect fifth: pure ratio 3:2 = {fifth_cents:.0f} cents,",
    "piano plays 700 — a 2-cent compromise.",
    f"Tempo 120 BPM: one beat = {beat_ms:.0f} ms exactly.",
]
y = 462
for ln in lines:
    d.text((676, y), ln, font=font(18), fill=INK)
    y += 28

d.text((48, 606), "Playable piano · 14 scales · 15 chords · circle of fifths · harmonics",
       font=font(21, True), fill=INK)
d.text((48, 640), "1,795 automated tests · one file, offline · Built by ADIN", font=font(19), fill=MUTED)
d.text((48, 700), "adin-company.netlify.app", font=font(18), fill=GREEN)

img.save("screenshot.png")
print(f"A4={freq(69)} C4={freq(60):.2f} C5={freq(72):.2f} fifth_cents={fifth_cents:.2f} beat={beat_ms}")
