"""Assemble the sentence clips of a voice-over and write the timing file for Remotion.

Usage: python build_voiceover.py lines.json display.json clips_dir out_wav out_timing_json

- lines.json: [[id, text_sent_to_the_voice, pause_after_seconds], ...]
- display.json: {id: text_shown_in_captions}  (correct spelling of names, titles…)
- each clip is clips_dir/<id>.wav

The script checks every clip by transcribing it (a low score means the voice
mispronounced or skipped words), trims silences, joins the clips with the
pauses, levels the result for TikTok, and aligns the caption words on the audio.
"""
import difflib
import json
import re
import subprocess
import sys
import unicodedata
import wave

import numpy as np
from faster_whisper import WhisperModel

SR = 48000
TEMPO = 1.08  # a slightly faster delivery suits TikTok


def norm(w: str) -> str:
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)


def load(path: str, rate: int) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", path, "-af", f"atempo={TEMPO}", "-ar", str(rate), "-ac", "1", "-f", "s16le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768


def trim(x: np.ndarray, thr: float = 0.012, pad: float = 0.04) -> np.ndarray:
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int(pad * 2 * SR))
    return x[a:b]


def align(display: list[str], heard: list[tuple[str, float, float]], dur: float):
    """Give each displayed word a start and end time taken from the transcription."""
    a = [norm(w) for w in display]
    b = [norm(w[0]) for w in heard]
    times: list = [None] * len(display)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (heard[blk.b + k][1], heard[blk.b + k][2])
    # Fill unmatched words between their neighbours, in proportion to their length.
    i = 0
    while i < len(times):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(times) else dur
        if t1 <= t0:
            t1 = t0 + 0.08 * (j - i)
        lens = [max(1, len(display[k])) for k in range(i, j)]
        tot, acc = sum(lens), t0
        for k, ln in zip(range(i, j), lens):
            d = (t1 - t0) * ln / tot
            times[k] = (acc, acc + d)
            acc += d
        i = j
    return times


def main() -> None:
    lines = json.load(open(sys.argv[1]))
    display = json.load(open(sys.argv[2]))
    clips, out_wav, out_json = sys.argv[3], sys.argv[4], sys.argv[5]
    model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
    parts, sentences, words_all, report = [], {}, [], []
    t = 0.25
    parts.append(np.zeros(int(t * SR), dtype=np.float32))
    for sid, spoken, pause in lines:
        x = trim(load(f"{clips}/{sid}.wav", SR))
        dur = len(x) / SR
        x16 = x[: len(x) // 3 * 3].reshape(-1, 3).mean(axis=1)
        # No prompt here on purpose: the check must hear what the voice really says.
        segs, _ = model.transcribe(x16, language="fr", word_timestamps=True)
        heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
        heard_text = " ".join(h[0] for h in heard)
        score = difflib.SequenceMatcher(None, norm(spoken), norm(heard_text)).ratio()
        report.append((sid, round(score, 2), heard_text))
        shown = []
        for tok in display[sid].replace("« ", "").replace(" »", "").split():
            if re.fullmatch(r"[:;?!…]+", tok) and shown:
                shown[-1] += tok  # keep punctuation with the word before it
            else:
                shown.append(tok)
        times = align(shown, heard, dur)
        for w, (a, b) in zip(shown, times):
            clean = re.sub(r"[,.:;]+$", "", w)
            words_all.append({"w": clean, "start": round(t + a, 3), "end": round(t + b, 3), "brk": bool(re.search(r"[,.:;?!…]$", w))})
        sentences[sid] = {"start": round(t, 3), "end": round(t + dur, 3)}
        parts.append(x)
        parts.append(np.zeros(int(pause * SR), dtype=np.float32))
        t += dur + pause
    tail = 1.4
    parts.append(np.zeros(int(tail * SR), dtype=np.float32))
    audio = np.concatenate(parts)
    raw = out_wav + ".raw.wav"
    with wave.open(raw, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(
        [
            "ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-af",
            "highpass=f=80,equalizer=f=3200:t=q:w=1.4:g=2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,"
            "loudnorm=I=-15:TP=-1.5:LRA=7",
            "-ar", str(SR), out_wav,
        ],
        check=True,
    )
    # Captions: 1 to 3 words, cut after punctuation or when the line gets long.
    caps, cur = [], []
    for w in words_all:
        cur.append(w)
        text = " ".join(c["w"] for c in cur)
        if w["brk"] or len(cur) == 3 or len(text) > 18:
            caps.append(cur)
            cur = []
    if cur:
        caps.append(cur)
    captions = [
        {"start": c[0]["start"], "end": c[-1]["end"], "words": [{"w": x["w"], "start": x["start"], "end": x["end"]} for x in c]}
        for c in caps
    ]
    total = t + tail
    json.dump(
        {"fps": 30, "durationInFrames": int(round(total * 30)), "audio": None, "sentences": sentences, "captions": captions},
        open(out_json, "w"),
        ensure_ascii=False,
        indent=1,
    )
    print(f"total {total:.1f} s")
    for sid, score, heard in report:
        flag = "  <-- à refaire" if score < 0.8 else ""
        print(f"{sid} {score:.2f} {heard}{flag}")


if __name__ == "__main__":
    main()
