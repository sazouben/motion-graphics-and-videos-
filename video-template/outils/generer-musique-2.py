# Musique originale n°2 (vidéo 2) : 100 BPM, ré majeur, marimba, claps, shaker, basse ronde.
# Usage : python3 outils/generer-musique-2.py sortie.wav <durée_en_secondes>
import numpy as np, wave, sys
SR = 44100; BPM = 100; beat = 60 / BPM; bar = 4 * beat
DUR = float(sys.argv[2]); N = int(SR * DUR); t = np.arange(N) / SR
out = np.zeros(N); rng = np.random.default_rng(7)
def hp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = x[i] - acc
    return y
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
def marimba(m, d=0.5):
    n = int(d * SR); tt = np.arange(n) / SR; f = hz(m)
    return (np.sin(2*np.pi*f*tt)*np.exp(-tt*7) + 0.35*np.sin(2*np.pi*4*f*tt)*np.exp(-tt*28)) * np.minimum(1, tt/0.002)
prog = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]  # D A Bm G
pattern = [0, 2, 1, 2, 0, 1, 2, 1]  # croches
for b in range(int(np.ceil(DUR / bar))):
    root, ch = prog[b % 4]; t0 = b * bar
    for k, idx in enumerate(pattern):
        add(marimba(ch[idx] + (12 if k in (3, 7) else 0)), t0 + k * beat / 2, 0.16)
    for k in (0, 1.5, 2, 3.5):  # basse syncopée
        n = int(0.45 * SR); tt = np.arange(n) / SR
        add(np.sin(2*np.pi*hz(root-12)*tt) * np.exp(-tt*4) * np.minimum(1, tt/0.005), t0 + k*beat, 0.32)
    if b > 0:
        for k in range(4):
            n = int(0.3 * SR); tt = np.arange(n) / SR
            f = 45 + 80 * np.exp(-tt * 35)
            add(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt * 10), t0 + k*beat, 0.4 if k in (0, 2) else 0.0)
            if k in (1, 3):
                n = int(0.18 * SR); cl = hp(rng.standard_normal(n), 0.15) * np.exp(-np.arange(n)/SR*22)
                for d in (0, 0.008, 0.017): add(cl, t0 + k*beat + d, 0.06)
        for k in range(16):
            n = int(0.05 * SR); sh = hp(rng.standard_normal(n), 0.6) * np.exp(-np.arange(n)/SR*60)
            add(sh, t0 + k*beat/4, 0.05 if k % 2 else 0.025)
out *= np.minimum(1, t / 0.8) * np.minimum(1, (DUR - t) / 2.0)
out /= np.max(np.abs(out)) * 1.12
st = np.stack([out, np.roll(out, int(0.015 * SR))], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
