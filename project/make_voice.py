import subprocess, os, time

proj = r"C:\Users\HP\videos\never-sleep"
beats = [l.strip() for l in open(os.path.join(proj, "beats.txt"), encoding="utf-8") if l.strip()]
voice = "en-IN-PrabhatNeural"
tmp = os.path.join(proj, "tmp"); os.makedirs(tmp, exist_ok=True)
wavs = []
for i, b in enumerate(beats):
    mp3 = os.path.join(tmp, f"beat{i}.mp3")
    wav = os.path.join(tmp, f"beat{i}.wav")
    for attempt in range(6):
        r = subprocess.run(["edge-tts", "--voice", voice, "--rate=+18%", "--text", b, "--write-media", mp3])
        if r.returncode == 0 and os.path.exists(mp3) and os.path.getsize(mp3) > 1000:
            break
        print(f"beat {i}: retry {attempt + 1}")
        time.sleep(2)
    else:
        raise SystemExit(f"beat {i} failed after retries")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-ar", "24000", "-ac", "1", wav], check=True)
    wavs.append(wav)
    print("beat", i, "ok")
sil = os.path.join(tmp, "sil.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.45", sil], check=True)
order = []
for i, w in enumerate(wavs):
    order.append(w)
    if i < len(wavs) - 1:
        order.append(sil)
lst = os.path.join(tmp, "list.txt")
open(lst, "w", encoding="utf-8").write("\n".join("file '" + p.replace("\\", "/") + "'" for p in order) + "\n")
out = os.path.join(proj, "voice.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)
print("wrote", out)
