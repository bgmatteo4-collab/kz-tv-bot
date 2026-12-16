"""Transcribe a French voice-over with word timings (faster-whisper, runs on CPU).

Usage: python transcribe.py voice.wav words.json
The timings drive the animations, so each word can land on screen as it is said.
"""
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

pcm = subprocess.run(
    ["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ar", "16000", "-ac", "1", "-f", "s16le", "-"],
    check=True,
    capture_output=True,
).stdout
audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio, language="fr", word_timestamps=True, vad_filter=True)
out = [
    {
        "start": round(s.start, 2),
        "end": round(s.end, 2),
        "text": s.text.strip(),
        "words": [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in s.words],
    }
    for s in segments
]
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print("\n".join(f'{x["start"]:>6} {x["end"]:>6}  {x["text"]}' for x in out))
