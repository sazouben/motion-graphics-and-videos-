# Musique originale n°7 (vidéo 6, remplace la n°6) : 124 BPM, sol majeur, léger et entraînant.
# Guitare pincée (Karplus-Strong) en contretemps, basse au contretemps, kick régulier, claps, shaker.
# Usage : python3 outils/generer-musique-7.py sortie.wav <durée_en_secondes>
import numpy as np, wave, sys
SR = 44100; BPM = 124; beat = 60 / BPM; bar = 4 * beat
DUR = float(sys.argv[2]); N = int(SR * DUR); t = np.arange(N) / SR
out = np.zeros(N); rng = np.random.default_rng(17)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
cache = {}
def pince(m, d=0.45):
    if (m, d) in cache: return cache[(m, d)]
    p = int(SR / hz(m)); n = int(d * SR)
    buf = rng.uniform(-1, 1, p); y = np.empty(n)
    for k in range(0, n, p):
        buf = 0.994 * 0.5 * (buf + np.roll(buf, -1)); y[k:k + p] = buf[: min(p, n - k)]
    y *= np.minimum(1, (d - np.arange(n) / SR) / 0.04)
    cache[(m, d)] = y; return y
def bruit(d, dec):
    n = int(d * SR); return np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * dec)
prog = [(43, [67, 71, 74]), (40, [64, 67, 71]), (36, [64, 67, 72]), (38, [66, 69, 74])]  # G Em C D
lead = [79, 78, 76, 74, 76, 78, 79, 81]
for b in range(int(np.ceil(DUR / bar))):
    root, ch = prog[b % 4]; t0 = b * bar
    for k in range(4):  # accords pincés en contretemps
        for i, m in enumerate(ch): add(pince(m), t0 + (k + 0.5) * beat + i * 0.012, 0.13)
        n = int(0.22 * SR); tt = np.arange(n) / SR  # basse au contretemps
        add(np.sin(2 * np.pi * hz(root - 12) * tt) * np.exp(-tt * 8) * np.minimum(1, tt / 0.004), t0 + (k + 0.5) * beat, 0.30)
    if b % 2 == 1:
        for k, m in enumerate(lead): add(pince(m, 0.3), t0 + k * beat / 2, 0.09)
    if b > 0:
        for k in range(4):
            n = int(0.25 * SR); tt = np.arange(n) / SR
            add(np.sin(2 * np.pi * np.cumsum(52 + 100 * np.exp(-tt * 42)) / SR) * np.exp(-tt * 13), t0 + k * beat, 0.40)
            if k in (1, 3):
                for dl in (0, 0.009, 0.018): add(bruit(0.15, 24), t0 + k * beat + dl, 0.05)
        for k in range(16):
            add(bruit(0.04, 80), t0 + k * beat / 4, 0.03 if k % 2 else 0.015)
out *= np.minimum(1, t / 0.5) * np.minimum(1, (DUR - t) / 2.0)
out /= np.max(np.abs(out)) * 1.12
st = np.stack([out, np.roll(out, int(0.012 * SR))], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
