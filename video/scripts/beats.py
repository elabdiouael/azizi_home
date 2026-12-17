#!/usr/bin/env python3
"""Beat tracker (no aubio needed): spectral-flux onset envelope, tempo by
autocorrelation, Ellis-style dynamic-programming beat placement, downbeat
phase from low-frequency energy.  Usage: beats.py music.mp3 out.json"""
import json, subprocess, sys
import numpy as np

SR = 22050
HOP = 256


def load(path):
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def onset_envelope(y):
    n_fft = 1024
    win = np.hanning(n_fft).astype(np.float32)
    frames = 1 + (len(y) - n_fft) // HOP
    idx = np.arange(n_fft)[None, :] + HOP * np.arange(frames)[:, None]
    spec = np.abs(np.fft.rfft(y[idx] * win, axis=1))
    # log-compressed, ~40 log-spaced bands
    freqs = np.fft.rfftfreq(n_fft, 1 / SR)
    edges = np.geomspace(40, SR / 2, 41)
    bands = np.stack([spec[:, (freqs >= a) & (freqs < b)].sum(1) for a, b in zip(edges[:-1], edges[1:])], 1)
    logb = np.log1p(100 * bands)
    flux = np.maximum(0, np.diff(logb, axis=0)).sum(1)
    flux = np.concatenate([[0], flux])
    low = np.maximum(0, np.diff(logb[:, :8], axis=0)).sum(1)
    low = np.concatenate([[0], low])
    # remove slow trend, normalise
    k = 16
    trend = np.convolve(flux, np.ones(k) / k, mode="same")
    env = np.maximum(0, flux - trend)
    env /= env.std() + 1e-9
    return env, low


def tempo(env):
    fps = SR / HOP
    ac = np.correlate(env, env, mode="full")[len(env) - 1:]
    lags = np.arange(len(ac))
    bpm = 60 * fps / np.maximum(lags, 1)
    # prefer 80-140 bpm (log-gaussian around 110)
    weight = np.exp(-0.5 * (np.log2(np.maximum(bpm, 1) / 110) / 0.9) ** 2)
    valid = (bpm >= 60) & (bpm <= 180)
    score = np.where(valid, ac * weight, 0)
    lag = int(np.argmax(score))
    # parabolic refinement
    if 1 <= lag < len(score) - 1:
        a, b, c = score[lag - 1], score[lag], score[lag + 1]
        lag = lag + 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
    return 60 * fps / lag, lag


def track(env, period, tightness=120):
    n = len(env)
    score = env.copy()
    back = -np.ones(n, dtype=int)
    for t in range(n):
        lo, hi = int(t - 2 * period), int(t - period / 2)
        if hi <= 0:
            continue
        lo = max(lo, 0)
        prev = np.arange(lo, hi)
        pen = -tightness * (np.log((t - prev) / period)) ** 2
        cand = score[prev] + pen
        j = int(np.argmax(cand))
        score[t] = env[t] + cand[j]
        back[t] = prev[j]
    # best end within last period
    tail = np.arange(max(0, n - int(period)), n)
    t = int(tail[np.argmax(score[tail])])
    beats = []
    while t >= 0:
        beats.append(t)
        t = back[t]
    return np.array(beats[::-1])


def main():
    src, out = sys.argv[1], sys.argv[2]
    y = load(src)
    env, low = onset_envelope(y)
    bpm, period = tempo(env)
    b = track(env, period)
    fps = SR / HOP
    times = b / fps
    # steady-tempo tracks: snap to the least-squares grid (removes hop jitter)
    i = np.arange(len(times))
    A = np.vstack([np.ones_like(i), i]).T
    coef, *_ = np.linalg.lstsq(A, times, rcond=None)
    fit = A @ coef
    if np.sqrt(np.mean((fit - times) ** 2)) < 0.03:
        times = fit
        bpm = 60 / coef[1]
    # downbeat phase: which of the 4 phases carries most low-end onset energy
    phase = int(np.argmax([low[b[p::4]].sum() for p in range(4)]))
    downbeats = times[phase::4]
    data = {
        "source": src.split("/")[-1],
        "bpm": round(float(bpm), 2),
        "duration": round(len(y) / SR, 3),
        "beats": [round(float(t), 4) for t in times],
        "downbeats": [round(float(t), 4) for t in downbeats],
    }
    with open(out, "w") as f:
        json.dump(data, f, indent=1)
    print(f"{len(times)} beats, {data['bpm']} BPM, first downbeat {downbeats[0]:.3f}s -> {out}")


if __name__ == "__main__":
    main()
