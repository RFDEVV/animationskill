#!/usr/bin/env python3
"""Cross-platform procedural SFX generator (Windows/macOS/Linux, zero downloads).
Generates: whoosh.wav, hit.wav, pop.wav, riser.wav, chime.wav, jumpscare.wav, scratch.wav
"""
import argparse, os, subprocess

SFX = {
    "whoosh.wav": ["-f", "lavfi", "-i", "anoisesrc=d=0.65:c=pink:a=0.6", "-af", "highpass=f=280,lowpass=f=6800,afade=t=in:d=0.22,afade=t=out:st=0.26:d=0.39,volume=1.9"],
    "hit.wav": ["-f", "lavfi", "-i", "aevalsrc='0.9*sin(2*PI*(140*t-120*t*t))*exp(-4.5*t)':d=0.65", "-af", "acompressor,volume=1.9"],
    "pop.wav": ["-f", "lavfi", "-i", "aevalsrc='0.6*sin(2*PI*(720+950*t)*t)*exp(-28*t)':d=0.16"],
    "riser.wav": ["-f", "lavfi", "-i", "aevalsrc='0.5*sin(2*PI*(180*t+260*t*t))':d=2.0", "-af", "afade=t=in:d=1.8,afade=t=out:st=1.85:d=0.15"],
    "chime.wav": ["-f", "lavfi", "-i", "aevalsrc='0.45*sin(2*PI*880*t)*exp(-5*t)+0.35*sin(2*PI*1318.5*t)*exp(-4.5*t)':d=0.6"],
    "jumpscare.wav": ["-f", "lavfi", "-i", "aevalsrc='0.7*sin(2*PI*(110+480*exp(-12*t))*t)+0.35*sin(2*PI*620*t)*exp(-6*t)':d=0.45", "-af", "acompressor,volume=1.5"],
    "scratch.wav": ["-f", "lavfi", "-i", "aevalsrc='0.6*sin(2*PI*(900-1400*t)*t)*exp(-7*t)':d=0.32", "-af", "highpass=f=350"],
}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="public/audio")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    for name, flags in SFX.items():
        dst = os.path.join(args.out, name)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *flags, dst], check=True)
        print("wrote", dst)

if __name__ == "__main__":
    main()
