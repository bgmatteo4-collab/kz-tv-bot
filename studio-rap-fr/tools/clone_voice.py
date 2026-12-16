"""Read a French text with a cloned voice (Chatterbox Multilingual, MIT licence, CPU).

Usage: python clone_voice.py reference.wav "Texte à dire" out.wav [exaggeration] [cfg_weight]
The reference is 10 to 20 seconds of clean speech. Chatterbox adds an inaudible
watermark that marks the result as AI-generated.
"""
import sys

import torch
import torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, "map_location": torch.device("cpu")})
torch.set_num_threads(4)

ref, text, out = sys.argv[1:4]
exaggeration = float(sys.argv[4]) if len(sys.argv) > 4 else 0.55
cfg_weight = float(sys.argv[5]) if len(sys.argv) > 5 else 0.45
model = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu"))
wav = model.generate(text, language_id="fr", audio_prompt_path=ref, exaggeration=exaggeration, cfg_weight=cfg_weight)
torchaudio.save(out, wav, model.sr)
print(out, round(wav.shape[-1] / model.sr, 1), "s")
