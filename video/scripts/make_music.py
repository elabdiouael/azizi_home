#!/usr/bin/env python3
"""PLACEHOLDER soundtrack generator (so the edit, beat-sync and mix can be
built before the real royalty-free track arrives). Warm 'atelier marocain'
groove: 100 BPM, D Hijaz plucks, soft pads, darbuka-style doum/tek.
Never overwrites an existing music.mp3.  Usage: make_music.py out.mp3"""
import os, subprocess, sys
import numpy as np

SR = 48000
BPM = 100.0
BEAT = 60 / BPM
BARS = 32  # 76.8 s
DUR = BARS * 4 * BEAT + 3.0
N = int(DUR * SR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    t = np.arange(n) / SR
    tot = n / SR
    e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s) * (t[m] - a) / d
    rel = t > tot - r
    e[rel] *= np.clip((tot - t[rel]) / r, 0, 1)
    return e


def lowpass(x, cutoff):
    # one-pole, applied forward/backward for 12 dB/oct, zero phase
    a = np.exp(-2 * np.pi * cutoff / SR)
    def run(v):
        y = np.empty_like(v); acc = 0.0
        for i in range(len(v)):
            acc = (1 - a) * v[i] + a * acc; y[i] = acc
        return y
    return run(run(x)[::-1])[::-1]


def pad(notes, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for m in notes:
        f = midi(m)
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            s += np.sin(2 * np.pi * ff * t + ph) * 0.5 + 0.18 * np.sin(4 * np.pi * ff * t + ph) + 0.06 * np.sin(6 * np.pi * ff * t)
    s *= env_adsr(n, a=1.2, d=0.5, s=0.85, r=1.4)
    s *= 1 + 0.08 * np.sin(2 * np.pi * 0.23 * t)
    return s / (len(notes) * 3)


def pluck(m, dur=1.6, bright=0.5):
    f = midi(m); n = int(dur * SR); p = int(SR / f)
    buf = rng.uniform(-1, 1, p) * 0.9
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        j = (i + 1) % p
        buf[i % p] = 0.5 * (buf[i % p] + buf[j]) * (0.994 + 0.004 * bright)
    out = out - lowpass(out, 90)
    return out * np.exp(-np.arange(n) / SR * 1.8)


def doum():
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 62 + 70 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5) * 0.9


def tek(bright=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n)
    hp = noise - lowpass(noise, 2500 * bright)
    body = np.sin(2 * np.pi * 820 * t) * 0.5
    return (hp * 0.7 + body) * np.exp(-t * 55) * 0.45


def shaker():
    n = int(0.07 * SR); t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n)
    hp = noise - lowpass(noise, 6000)
    return hp * np.sin(np.pi * np.clip(t / 0.07, 0, 1)) ** 2 * 0.12


def sub(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * midi(m) * t) * env_adsr(n, 0.02, 0.2, 0.8, 0.25) * 0.55


# D Hijaz: D Eb F# G A Bb C
chords = [  # (pad notes, bass)
    ([50, 57, 60, 65, 69], 38),   # Dm(add9)/
    ([46, 53, 57, 62, 65], 34),   # Bbmaj7
    ([43, 50, 55, 58, 62], 31),   # Gm9
    ([45, 52, 54, 61, 63], 33),   # A7(b9) hijaz colour
]
motif = [62, 63, 66, 67, 69, 67, 66, 63]  # D Eb F# G A G F# Eb
bar = 4 * BEAT

for b in range(BARS):
    t0 = b * bar
    ch, bass = chords[(b // 2) % 4]
    section = "intro" if b < 4 else "groove" if b < 12 else "lift" if b < 26 else "outro"
    if b % 2 == 0:
        add(pad(ch, 2 * bar + 1.2), t0, gain=0.55 if section != "outro" else 0.45)
    # plucks
    if section in ("intro", "outro"):
        steps = [0, 3, 6] if b % 2 == 0 else [0, 2, 5]
    else:
        steps = [0, 2, 3, 5, 6, 7]
    for k, s in enumerate(steps):
        note = motif[(b * 3 + k) % len(motif)] + (12 if section == "lift" and k % 3 == 2 else 0)
        add(pluck(note, bright=0.6), t0 + s * BEAT / 2, pan=0.35 * np.sin(b + k), gain=0.32)
    if section in ("groove", "lift"):
        add(sub(bass, bar * 0.95), t0, gain=0.7)
        # maqsum-ish: D T - T D - T -
        add(doum(), t0, gain=0.9)
        add(tek(), t0 + BEAT * 0.5, pan=-0.2)
        add(tek(1.3), t0 + BEAT * 1.5, pan=0.2, gain=0.8)
        add(doum(), t0 + BEAT * 2, gain=0.75)
        add(tek(), t0 + BEAT * 3, pan=-0.2)
        if section == "lift":
            add(doum(), t0 + BEAT * 2.5, gain=0.5)
            add(tek(1.5), t0 + BEAT * 3.5, pan=0.3, gain=0.6)
        for s16 in range(16):
            add(shaker(), t0 + s16 * BEAT / 4, pan=0.5, gain=0.9 if s16 % 2 else 0.55)
    elif section == "outro" and b < 28:
        add(doum(), t0, gain=0.6)

# ending chord
add(pad(chords[0][0], 5.0), BARS * bar, gain=0.6)
add(pluck(74, 3.0), BARS * bar, gain=0.35)

mix = np.stack([L, R], 1)
# gentle tape-ish saturation + normalise
mix = np.tanh(mix * 1.4) / 1.4
fade = np.clip((DUR - np.arange(N) / SR) / 2.5, 0, 1)
mix *= fade[:, None]
mix /= np.abs(mix).max() + 1e-9
mix *= 0.8

out = sys.argv[1]
if os.path.exists(out):
    print(f"{out} exists — not overwriting (this generator is only a placeholder)")
    sys.exit(0)
pcm = (mix * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-c:a", "libmp3lame", "-b:a", "320k", out], input=pcm, check=True)
print(f"placeholder music -> {out} ({DUR:.1f}s @ {BPM} BPM)")
