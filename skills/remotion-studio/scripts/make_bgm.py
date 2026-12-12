#!/usr/bin/env python3
"""Procedural seamless copyright-free BGM loop generator (upbeat | chill | dramatic | dark | retro)."""
import argparse, os, subprocess, wave
import numpy as np

PRESETS = {
    "upbeat": (120, [[185.0, 220.0, 277.18, 329.63], [146.83, 220.0, 277.18, 369.99], [220.0, 277.18, 329.63, 440.0], [164.81, 246.94, 329.63, 415.3]]),
    "chill": (92, [[130.81, 164.81, 196.0, 246.94], [110.0, 130.81, 164.81, 196.0], [174.61, 220.0, 261.63, 329.63], [146.83, 174.61, 220.0, 261.63]]),
    "dramatic": (105, [[110.0, 130.81, 164.81, 220.0], [87.31, 130.81, 174.61, 220.0], [98.0, 146.83, 196.0, 246.94], [82.41, 123.47, 164.81, 207.65]]),
    "dark": (96, [[110.0, 130.81, 164.81, 207.65], [103.83, 130.81, 155.56, 196.0], [98.0, 123.47, 146.83, 196.0], [82.41, 123.47, 155.56, 196.0]]),
    "retro": (118, [[146.83, 174.61, 220.0, 261.63], [116.54, 146.83, 174.61, 233.08], [130.81, 164.81, 196.0, 261.63], [110.0, 138.59, 164.81, 220.0]]),
}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mood", default="upbeat", choices=list(PRESETS))
    ap.add_argument("--out", default="public/audio/music.mp3")
    args = ap.parse_args()

    sr = 44100
    bpm, chords = PRESETS[args.mood]
    bar_sec = 4 * (60.0 / bpm)
    dur = bar_sec * len(chords)
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    pad, arp, bass, kick = np.zeros_like(t), np.zeros_like(t), np.zeros_like(t), np.zeros_like(t)

    for b, chord in enumerate(chords):
        s, e = int(b * bar_sec * sr), int((b + 1) * bar_sec * sr)
        tb = t[s:e] - b * bar_sec
        env = np.sin(np.pi * tb / bar_sec) ** 0.35
        for f in chord:
            pad[s:e] += 0.06 * np.sin(2 * np.pi * f * tb) * env
        bass[s:e] += 0.16 * np.sin(2 * np.pi * (chord[0] * 0.5) * tb) * (0.4 + 0.6 * np.exp(-6.0 * (tb % (60.0 / bpm))))
        step_sec = bar_sec / 8.0
        for st in range(8):
            si = s + int(st * step_sec * sr)
            ei = min(e, si + int(0.32 * sr))
            dt = t[si:ei] - (b * bar_sec + st * step_sec)
            note = chord[st % len(chord)] * 2.0
            arp[si:ei] += 0.08 * np.exp(-10.0 * dt) * np.sin(2 * np.pi * note * dt)

    beat_sec = 60.0 / bpm
    for bi in range(int(round(dur / beat_sec))):
        bt0 = bi * beat_sec
        si, ei = int(bt0 * sr), min(len(t), int((bt0 + 0.16) * sr))
        dt = t[si:ei] - bt0
        kick[si:ei] += 0.2 * np.sin(2 * np.pi * (55 + 90 * np.exp(-32 * dt)) * dt) * np.exp(-14 * dt)

    mix = pad + arp + bass + kick
    mix = np.clip(mix / (np.max(np.abs(mix)) + 1e-6) * 0.72, -0.95, 0.95)
    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    wav_tmp = args.out + ".tmp.wav"
    with wave.open(wav_tmp, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes((mix * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", wav_tmp, "-af", "lowpass=f=8500,loudnorm=I=-18:TP=-2", "-c:a", "libmp3lame", "-b:a", "192k", args.out], check=True)
    os.remove(wav_tmp)
    print("wrote", args.out)

if __name__ == "__main__":
    main()
