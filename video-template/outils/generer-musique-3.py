# Musique originale n°3 (vidéo 3) : 122 BPM, mi mineur, cordes pincées (Karplus-Strong), rimshot, charleston ouvert/fermé, basse pulsée.
# Usage : python3 outils/generer-musique-3.py sortie.wav <durée_en_secondes>
import numpy as np, wave, sys
SR = 44100; BPM = 122; beat = 60 / BPM; bar = 4 * beat
DUR = float(sys.argv[2]); N = int(SR * DUR); t = np.arange(N) / SR
out = np.zeros(N); rng = np.random.default_rng(3)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
cache = {}
def pince(m, d=0.6):
    if (m, d) in cache: return cache[(m, d)]
    p = int(SR / hz(m)); n = int(d * SR)
    buf = rng.uniform(-1, 1, p); y = np.empty(n)
    for k in range(0, n, p):  # Karplus-Strong vectorisé par période
        buf = 0.996 * 0.5 * (buf + np.roll(buf, -1)); y[k:k + p] = buf[: min(p, n - k)]
    y *= np.minimum(1, (d - np.arange(n) / SR) / 0.05)
    cache[(m, d)] = y; return y
def bruit(d, dec, hp=True):
    n = int(d * SR); x = rng.standard_normal(n)
    if hp: x = np.diff(x, prepend=0)
    return x * np.exp(-np.arange(n) / SR * dec)
prog = [(40, [64, 67, 71, 76]), (36, [64, 67, 72, 76]), (43, [62, 67, 71, 74]), (38, [62, 66, 69, 74])]  # Em C G D
arp = [0, 2, 1, 3, 2, 1, 3, 2]
for b in range(int(np.ceil(DUR / bar))):
    root, ch = prog[b % 4]; t0 = b * bar
    for k, idx in enumerate(arp):
        add(pince(ch[idx]), t0 + k * beat / 2, 0.22)
    for k in range(8):  # basse pulsée en croches
        n = int(0.2 * SR); tt = np.arange(n) / SR
        add(np.tanh(3 * np.sin(2 * np.pi * hz(root - 12) * tt)) * np.exp(-tt * 9) * np.minimum(1, tt / 0.004), t0 + k * beat / 2, 0.16)
    if b > 0:
        for k in range(4):
            n = int(0.25 * SR); tt = np.arange(n) / SR
            add(np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-tt * 40)) / SR) * np.exp(-tt * 12), t0 + k * beat, 0.45)
            if k in (1, 3):
                n = int(0.06 * SR); tt = np.arange(n) / SR
                add(np.sin(2 * np.pi * 1700 * tt) * np.exp(-tt * 70) * 0.5 + bruit(0.06, 60), t0 + k * beat, 0.12)
        for k in range(8):
            add(bruit(0.22 if k % 2 else 0.04, 14 if k % 2 else 90), t0 + k * beat / 2, 0.04 if k % 2 else 0.03)
out *= np.minimum(1, t / 0.6) * np.minimum(1, (DUR - t) / 2.0)
out /= np.max(np.abs(out)) * 1.12
st = np.stack([out, np.roll(out, int(0.012 * SR))], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
