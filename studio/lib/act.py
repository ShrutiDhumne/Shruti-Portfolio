"""Speaks lines with feeling, using Qwen3-TTS (Apache 2.0) on this Mac.

    python act.py list.json      list: [{"text", "how", "speaker", "seed", "out"}, …]

"how" is a direction in plain words, like "Worried, talking a little too fast". The same seed always gives the same take.
The model lives in ~/.cache/portfolio-voice (see the README); it uses about 3 GB of memory while it runs.
"""
import json, os, sys, time, wave
os.environ.setdefault("HF_HUB_OFFLINE", "1"); os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
import numpy as np
import mlx.core as mx
from mlx_audio.tts.utils import load_model

model = load_model(os.path.expanduser("~/.cache/portfolio-voice/model"))
for line in json.load(open(sys.argv[1])):
    mx.random.seed(line["seed"]); began = time.time()
    parts = [np.array(r.audio, dtype=np.float32).reshape(-1) for r in model.generate(text=line["text"], voice=line["speaker"], instruct=line["how"], lang_code="english", temperature=line.get("heat", 0.9), max_tokens=400, verbose=False)]
    x = np.concatenate(parts); rate = getattr(model, "sample_rate", 24000)
    with wave.open(line["out"], "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(rate); f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    print("ok", f"{len(x) / rate:.1f}s in {time.time() - began:.1f}s", line["text"], flush=True); mx.clear_cache()
