"""Find narration times for phrases. Usage: cue.py "phrase1" "phrase2" ... [--after SECONDS]
Prints the start time of the first word and end of the last word of each match."""
import json, sys, re
words = []
for s in json.load(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "docs", "kt", "narration.transcript.json"), encoding="utf-8")):
    for w in s["words"]:
        words.append((re.sub(r"[^\w֐-׿'\-]", "", w["w"]).strip("-"), w["s"], w["e"]))
args = sys.argv[1:]
after = 0.0
if "--after" in args:
    i = args.index("--after"); after = float(args[i + 1]); del args[i:i + 2]
norm = lambda t: re.sub(r"[^\w֐-׿'\-]", "", t).strip("-")
for ph in args:
    toks = [norm(t) for t in ph.split() if norm(t)]
    hits = []
    for i in range(len(words) - len(toks) + 1):
        if words[i][1] < after: continue
        if all(toks[j] == words[i + j][0] or (len(toks[j]) > 3 and words[i + j][0].startswith(toks[j])) for j in range(len(toks))):
            hits.append((words[i][1], words[i + len(toks) - 1][2]))
    print(f"{ph}: " + ", ".join(f"{a:.2f}-{b:.2f}" for a, b in hits[:4]) if hits else f"{ph}: --")
