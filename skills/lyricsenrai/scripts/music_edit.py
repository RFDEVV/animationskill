#!/usr/bin/env python3
"""TikTok Music Editor & Remixer (no copyrighted packs, pure FFmpeg DSP).
Slices chorus/hook, applies mood/tempo/reverb/bass presets, and exports 48kHz WAV + MP3.
Presets: original | slowed_reverb | nightcore | sped_up | bass_boost | lofi | random_theme
"""
import argparse, os, random, subprocess

PRESETS = {
    "original": "anull",
    "slowed_reverb": "asetrate=44100*0.86,aresample=48000,aecho=0.8:0.88:55|85:0.35|0.25",
    "nightcore": "asetrate=44100*1.20,aresample=48000,equalizer=f=120:width_type=h:width=100:g=3",
    "sped_up": "atempo=1.18",
    "bass_boost": "equalizer=f=65:width_type=h:width=80:g=7,acompressor=threshold=-16dB:ratio=3",
    "lofi": "lowpass=f=3600,highpass=f=140,aecho=0.7:0.6:35:0.18",
}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True)
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--duration", type=float, default=32.0)
    ap.add_argument("--preset", default="original", choices=list(PRESETS) + ["random_theme"])
    ap.add_argument("--fade", type=float, default=0.5)
    ap.add_argument("--out-wav", default="assets/edit.wav")
    ap.add_argument("--out-mp3", default="assets/edit.mp3")
    a = ap.parse_args()

    preset = random.choice(list(PRESETS)) if a.preset == "random_theme" else a.preset
    dsp = PRESETS[preset]
    fade_out_st = max(0.2, a.duration - a.fade)
    af = f"{dsp},afade=t=in:st=0:d=0.15,afade=t=out:st={fade_out_st:.2f}:d={a.fade:.2f},loudnorm=I=-14:TP=-1.0:LRA=9"

    os.makedirs(os.path.dirname(a.out_wav) or ".", exist_ok=True)
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-ss", str(a.start), "-t", str(a.duration), "-i", a.input,
        "-af", af, "-ar", "48000", "-ac", "2", a.out_wav
    ], check=True)
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-i", a.out_wav, "-c:a", "libmp3lame", "-b:a", "320k", a.out_mp3
    ], check=True)
    print(f"Music edit preset={preset} -> {a.out_wav}, {a.out_mp3}")

if __name__ == "__main__":
    main()
