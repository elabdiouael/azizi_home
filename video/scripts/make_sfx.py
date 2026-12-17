#!/usr/bin/env python3
"""Synthesised sound-design kit (all original): soft UI clicks, keyboard
ticks, airy whooshes, a soft pop, a low riser and a shine chime.
Usage: make_sfx.py out_dir"""
import os, subprocess, sys
import numpy as np

SR = 48000
rng = np.random.default_rng(11)


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y


def hp(x, fc):
    return x - lp(x, fc)


def save(name, x, out, stereo_width=0.0):
    x = x / (np.abs(x).max() + 1e-9) * 0.85
    if stereo_width:
        d = int(0.004 * SR)
        r = np.concatenate([np.zeros(d), x[:-d]])
        st = np.stack([x, x * (1 - stereo_width) + r * stereo_width], 1)
    else:
        st = np.stack([x, x], 1)
    pcm = (st * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    os.path.join(out, name + ".wav")], input=pcm, check=True)


def t_(d):
    return np.arange(int(d * SR)) / SR


def click(pitch=1.0):
    t = t_(0.09)
    body = np.sin(2 * np.pi * 1900 * pitch * t) * np.exp(-t * 160)
    thump = np.sin(2 * np.pi * 180 * pitch * t) * np.exp(-t * 60) * 0.6
    n = hp(rng.uniform(-1, 1, len(t)), 3000) * np.exp(-t * 400) * 0.5
    return body * 0.5 + thump + n


def tick(pitch):
    t = t_(0.05)
    n = hp(rng.uniform(-1, 1, len(t)), 2500 * pitch) * np.exp(-t * 260)
    b = np.sin(2 * np.pi * 420 * pitch * t) * np.exp(-t * 120) * 0.5
    return n + b


def whoosh(d=0.75, up=True):
    t = t_(d)
    n = rng.uniform(-1, 1, len(t))
    env = np.sin(np.pi * (t / d) ** (0.6 if up else 1.4)) ** 2
    # sweep a band by blending two low-passes
    lo = lp(n, 500)
    hi = lp(n, 3200)
    mix = (t / d)[:, None] if False else (t / d)
    s = lo * (1 - mix) + hi * mix if up else hi * (1 - mix) + lo * mix
    return hp(s, 120) * env


def pop():
    t = t_(0.18)
    f = 520 * np.exp(-t * 18) + 240
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
    return s + hp(rng.uniform(-1, 1, len(t)), 4000) * np.exp(-t * 300) * 0.15


def riser(d=2.6):
    t = t_(d)
    f = 70 * (1 + 2.2 * (t / d) ** 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    n = lp(rng.uniform(-1, 1, len(t)), 900) * (t / d) ** 2 * 1.6
    env = (t / d) ** 1.6
    env[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))
    return (tone * 0.6 + n) * env


def shine():
    t = t_(1.4)
    s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in
            [(1568, 3.2, 0.5), (2093, 3.8, 0.35), (2637, 4.5, 0.25), (3136, 6, 0.15)])
    return s * (1 - np.exp(-t * 300))


def thud():
    t = t_(0.5)
    f = 55 + 60 * np.exp(-t * 20)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)


def main(out):
    os.makedirs(out, exist_ok=True)
    save("click", click(), out)
    save("click2", click(1.12), out)
    for i, p in enumerate([1.0, 1.15, 0.9, 1.3]):
        save(f"tick{i}", tick(p), out)
    save("whoosh", whoosh(0.7, True), out, 0.6)
    save("whoosh2", whoosh(0.55, False), out, 0.6)
    save("pop", pop(), out)
    save("riser", riser(), out, 0.4)
    save("shine", shine(), out, 0.5)
    save("thud", thud(), out)
    print("sfx ->", out, sorted(os.listdir(out)))


main(sys.argv[1])
