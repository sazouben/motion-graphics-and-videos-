# Musique originale n°5 (vidéo 5) : 108 BPM, la mineur, basse synthé en doubles croches, accords stabs, percussions métalliques (enclume) et caisse claire sèche.
# Usage : python3 outils/generer-musique-5.py sortie.wav <durée_en_secondes>
import numpy as np, wave, sys
SR = 44100; BPM = 108; beat = 60 / BPM; bar = 4 * beat
DUR = float(sys.argv[2]); N = int(SR * DUR); t = np.arange(N) / SR
out = np.zeros(N); rng = np.random.default_rng(5)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
def env(n, a, d): tt = np.arange(n) / SR; return np.minimum(1, tt / a) * np.exp(-tt * d)
def stab(ms, d=0.35):
    n = int(d * SR); tt = np.arange(n) / SR
    x = sum(2 * ((hz(m) * tt * (1 + dt)) % 1) - 1 for m in ms for dt in (-0.004, 0.004))
    return np.convolve(x, np.ones(6) / 6, "same") * env(n, 0.003, 7) / (2 * len(ms))
def enclume(f=1180, d=0.4):
    n = int(d * SR); tt = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * k) for r, k in ((1, 9), (2.76, 14), (5.4, 22))) / 3
prog = [(45, [69, 72, 76]), (41, [69, 72, 77]), (43, [67, 71, 74]), (40, [68, 71, 76])]  # Am F G E
for b in range(int(np.ceil(DUR / bar))):
    root, ch = prog[b % 4]; t0 = b * bar
    for k in range(16):
        n = int(0.12 * SR); tt = np.arange(n) / SR
        m = root - 12 + (12 if k % 4 == 2 else 0)
        add(np.tanh(2.5 * np.sin(2 * np.pi * hz(m) * tt)) * env(n, 0.003, 18), t0 + k * beat / 4, 0.13)
    for pos in (0.5, 1.75, 2.5, 3.75):
        add(stab(ch), t0 + pos * beat, 0.16)
    if b > 0:
        for k in range(4):
            n = int(0.28 * SR); tt = np.arange(n) / SR
            add(np.sin(2 * np.pi * np.cumsum(46 + 100 * np.exp(-tt * 38)) / SR) * np.exp(-tt * 11), t0 + k * beat, 0.42)
            if k in (1, 3):
                n = int(0.16 * SR); x = np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 26)
                tt = np.arange(n) / SR
                add(x * 0.7 + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 30), t0 + k * beat, 0.11)
        add(enclume(), t0 + 3.5 * beat, 0.07)
        if b % 2: add(enclume(1560), t0 + 2.25 * beat, 0.05)
        for k in range(8):
            n = int(0.035 * SR); x = np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 100)
            add(x, t0 + k * beat / 2, 0.035 if k % 2 else 0.02)
out *= np.minimum(1, t / 0.5) * np.minimum(1, (DUR - t) / 2.0)
out /= np.max(np.abs(out)) * 1.12
st = np.stack([out, np.roll(out, int(0.011 * SR))], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
