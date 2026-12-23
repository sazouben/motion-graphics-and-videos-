# Musique originale n°6 (vidéo 6) : 84 BPM en demi-temps, do mineur, sub-basse, cloche (FM) en mélodie, caisse claire large, charleston en triolets.
# Usage : python3 outils/generer-musique-6.py sortie.wav <durée_en_secondes>
import numpy as np, wave, sys
SR = 44100; BPM = 84; beat = 60 / BPM; bar = 4 * beat
DUR = float(sys.argv[2]); N = int(SR * DUR); t = np.arange(N) / SR
out = np.zeros(N); rng = np.random.default_rng(21)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
def cloche(m, d=0.9):
    n = int(d * SR); tt = np.arange(n) / SR; f = hz(m)
    return np.sin(2 * np.pi * f * tt + 2.0 * np.exp(-tt * 6) * np.sin(2 * np.pi * f * 3.5 * tt)) * np.exp(-tt * 4) * np.minimum(1, tt / 0.002)
def pad(ms, d):
    n = int(d * SR); tt = np.arange(n) / SR
    e = np.minimum(1, tt / 0.8) * np.minimum(1, (d - tt) / 0.5)
    return sum(np.sin(2 * np.pi * hz(m) * tt + 0.4 * np.sin(2 * np.pi * 0.3 * tt)) for m in ms) * e / len(ms)
prog = [(36, [60, 63, 67]), (32, [60, 63, 68]), (39, [58, 63, 67]), (34, [58, 62, 65])]  # Cm Ab Eb Bb
mel = [[72, None, 75, 74, None, 72, 70, None], [72, None, 68, None, 67, None, 68, 70],
       [70, None, 67, None, 70, 72, None, 75], [74, None, 70, None, 65, None, 67, None]]
for b in range(int(np.ceil(DUR / bar))):
    root, ch = prog[b % 4]; t0 = b * bar
    add(pad(ch, bar), t0, 0.10)
    n = int(bar * SR); tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * hz(root - 12) * tt) * np.minimum(1, tt / 0.02) * np.exp(-tt * 0.6) * np.minimum(1, (bar - tt) / 0.1), t0, 0.30)
    for k, m in enumerate(mel[b % 4]):
        if m and b > 0: add(cloche(m), t0 + k * beat / 2, 0.08)
    if b > 0:
        for pos in (0, 2.5):
            n = int(0.4 * SR); tt = np.arange(n) / SR
            add(np.sin(2 * np.pi * np.cumsum(42 + 90 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 8), t0 + pos * beat, 0.45)
        n = int(0.35 * SR); x = np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 12)
        add(np.convolve(x, np.ones(3) / 3, "same"), t0 + 2 * beat, 0.12)
        for k in range(12):
            n = int(0.03 * SR); x = np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 110)
            add(x, t0 + k * beat / 3, 0.03 if k % 3 == 0 else 0.018)
out *= np.minimum(1, t / 0.8) * np.minimum(1, (DUR - t) / 2.0)
out /= np.max(np.abs(out)) * 1.12
st = np.stack([out, np.roll(out, int(0.013 * SR))], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
