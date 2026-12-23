# Musique originale n°4 (vidéo 4) : 92 BPM, si bémol majeur, piano électrique doux (FM), kick feutré, claquements de doigts, nappe.
# Usage : python3 outils/generer-musique-4.py sortie.wav <durée_en_secondes>
import numpy as np, wave, sys
SR = 44100; BPM = 92; beat = 60 / BPM; bar = 4 * beat
DUR = float(sys.argv[2]); N = int(SR * DUR); t = np.arange(N) / SR
out = np.zeros(N); rng = np.random.default_rng(11)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
def epiano(m, d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR; f = hz(m)
    mod = 1.2 * np.exp(-tt * 5) * np.sin(2 * np.pi * f * tt)
    return np.sin(2 * np.pi * f * tt + mod) * np.exp(-tt * 2.2) * np.minimum(1, tt / 0.004)
def nappe(ms, d):
    n = int(d * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (d - tt) / 0.6)
    return sum(np.sin(2 * np.pi * hz(m) * tt) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.003 * tt) for m in ms) * env / len(ms)
prog = [(46, [58, 62, 65, 69]), (43, [55, 58, 62, 65]), (39, [55, 58, 63, 67]), (41, [57, 60, 65, 69])]  # Bbmaj7 Gm7 Ebmaj7 F
for b in range(int(np.ceil(DUR / bar))):
    root, ch = prog[b % 4]; t0 = b * bar
    add(nappe([m - 12 for m in ch[:3]], bar), t0, 0.10)
    for k, pos in enumerate((0, 1.5, 2.5, 3.5)):
        for m in ch: add(epiano(m), t0 + pos * beat, 0.07 if k == 0 else 0.045)
    for pos in (0, 2.5):
        n = int(0.6 * SR); tt = np.arange(n) / SR
        add(np.sin(2 * np.pi * hz(root - 12) * tt) * np.exp(-tt * 3) * np.minimum(1, tt / 0.01), t0 + pos * beat, 0.28)
    if b > 0:
        for k in (0, 2.5):
            n = int(0.3 * SR); tt = np.arange(n) / SR
            add(np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 14), t0 + k * beat, 0.35)
        for k in (1, 3):
            n = int(0.08 * SR); x = np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 55)
            add(x, t0 + k * beat, 0.09)
        for k in range(8):
            n = int(0.03 * SR); x = np.diff(rng.standard_normal(n), prepend=0) * np.exp(-np.arange(n) / SR * 120)
            add(x, t0 + k * beat / 2 + (0.02 if k % 2 else 0), 0.02)
out *= np.minimum(1, t / 1.0) * np.minimum(1, (DUR - t) / 2.0)
out /= np.max(np.abs(out)) * 1.12
st = np.stack([out, np.roll(out, int(0.014 * SR))], 1)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
