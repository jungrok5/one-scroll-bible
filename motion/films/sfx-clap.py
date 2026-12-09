# Does an effect sound like what it should? — CLAP (LAION, text↔audio) scores each file against what it is for and against the
# sounds it is often mistaken for (관리자 2026-12-09 「kingdom」 #208: R03 "의자 밀리는 소리 같진 않음" passed every click check — what
# a sound IS can only be heard, so this is a filter for what to listen to first, never a verdict).
#   ~/.venvs/clap/Scripts/python motion/films/sfx-clap.py <list.json> [--json]
#     list.json  [{ "id", "file", "want": "a wooden stool creaking as a man stands up" }, …]
#   → per file: the score for `want`, the best wrong label and its score, and SUSPECT when a wrong label beats `want`.
# Model: laion/larger_clap_general (Hugging Face), 48 kHz mono via ffmpeg, the first 10 s.
import json, subprocess, sys
import numpy as np, torch
from transformers import ClapModel, ClapProcessor

WRONG = ["a fishing reel winding", "a clockwork mechanism ticking", "a ratchet clicking fast", "a rattling scrape",
         "a dull thud", "knocking on wood", "static noise", "a machine buzzing", "metal clanking", "footsteps",
         "water splashing", "wind blowing", "a door creaking", "paper rustling", "a bird chirping", "a crowd murmuring"]
# a wrong label is not wrong when the wanted sound names it (footsteps for "men walk off", water for "the net rises out of the lake")
OWN = {"a fishing reel winding": r"reel|line|rope", "a clockwork mechanism ticking": r"clock|tick", "a ratchet clicking fast": r"ratchet|click|crackl|coin",
       "a rattling scrape": r"scrap|rattl|drag|scratch|coin|cut", "a dull thud": r"thud|thump|drop|fall|land|boom", "knocking on wood": r"knock|tap|wood",
       "static noise": r"hiss|noise|air|room tone|rumble", "a machine buzzing": r"buzz|hum|drone", "metal clanking": r"metal|clank|coin|chain",
       "footsteps": r"step|walk|feet|foot|stride|run|hurr", "water splashing": r"water|splash|lake|wave|sea|drip|spray|shallow",
       "wind blowing": r"wind|breeze|air|whoosh|gust", "a door creaking": r"door|creak|hinge|wood", "paper rustling": r"paper|parchment|cloth|rustl|scroll|page|fabric|robe",
       "a bird chirping": r"bird|gull|chirp|sparrow|swallow", "a crowd murmuring": r"crowd|murmur|people|voices|whisper"}
import re

def load(f):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "48000", "-t", "10", "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(b, dtype=np.float32)

def main():
    items = json.load(open(sys.argv[1], encoding="utf-8"))
    M = "laion/larger_clap_general"
    model, proc = ClapModel.from_pretrained(M).eval(), ClapProcessor.from_pretrained(M)
    with torch.no_grad():
        wt = proc(text=WRONG, return_tensors="pt", padding=True); we = model.get_text_features(**wt); we = we / we.norm(dim=-1, keepdim=True)
        out = []
        for it in items:
            a = load(it["file"])
            ai = proc(audios=[a], sampling_rate=48000, return_tensors="pt"); ae = model.get_audio_features(**ai); ae = ae / ae.norm(dim=-1, keepdim=True)
            t = proc(text=[it["want"]], return_tensors="pt", padding=True); te = model.get_text_features(**t); te = te / te.norm(dim=-1, keepdim=True)
            s_want = float(ae @ te.T); sw = (ae @ we.T)[0].clone()
            for j, w in enumerate(WRONG):
                if re.search(OWN[w], it["want"], re.I): sw[j] = -1
            k = int(sw.argmax())
            r = {"id": it["id"], "want": round(s_want, 3), "wrong": WRONG[k], "wrong_s": round(float(sw[k]), 3), "suspect": float(sw[k]) > s_want}
            out.append(r)
            if "--json" not in sys.argv:
                print(f"{'SUSPECT' if r['suspect'] else 'ok     '} {it['id']:<14} want {r['want']:.3f} | best wrong {r['wrong_s']:.3f} {r['wrong']}  ({it['want']})")
    if "--json" in sys.argv: print(json.dumps(out, ensure_ascii=False))

if __name__ == "__main__": main()
