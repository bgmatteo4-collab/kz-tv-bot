"""Rebuild a WAV file from the PCM-in-PNG copy that the dashboard stores.

The dashboard decodes the uploaded voice memo, mixes it to mono 16-bit PCM and
packs the bytes into the RGB channels of a PNG (header: b"SRFV", version 1,
sample rate and sample count as little-endian uint32 at bytes 8 and 12, audio
from byte 48). Usage: python3 voice_from_png.py input.png output.wav
"""
import struct
import subprocess
import sys
import wave


def main(src: str, dst: str) -> None:
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        check=True,
        capture_output=True,
    ).stdout
    if raw[:4] != b"SRFV" or raw[4] != 1:
        sys.exit("Not a studio voice image")
    rate, count = struct.unpack_from("<II", raw, 8)
    pcm = raw[48 : 48 + count * 2]
    if len(pcm) != count * 2:
        sys.exit("Truncated audio data")
    with wave.open(dst, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)
    print(f"{dst}: {count / rate:.2f} s at {rate} Hz")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
