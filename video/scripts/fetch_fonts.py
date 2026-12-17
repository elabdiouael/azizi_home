#!/usr/bin/env python3
"""Downloads the brand fonts (Cormorant Garamond, Manrope, Tajawal) into
public/fonts so renders never depend on network access at render time."""
import json, re, subprocess, sys, os

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
URL = ("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600"
       "&family=Manrope:wght@400;500;600;700&family=Tajawal:wght@500;700&display=block")
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, "public/fonts")
os.makedirs(out, exist_ok=True)
css = subprocess.run(["curl", "-sf", "-A", UA, URL], capture_output=True, text=True, check=True).stdout
faces = []
for subset, body in re.findall(r"/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}", css, re.S):
    if subset not in ("latin", "latin-ext", "arabic"):
        continue
    fam = re.search(r"font-family: '([^']+)'", body).group(1)
    style = re.search(r"font-style: (\w+)", body).group(1)
    weight = re.search(r"font-weight: (\d+)", body).group(1)
    src = re.search(r"url\((https://[^)]+)\)", body).group(1)
    rng = re.search(r"unicode-range: ([^;]+);", body).group(1)
    fname = f"{fam.replace(' ', '')}-{style}-{weight}-{subset}.woff2"
    path = os.path.join(out, fname)
    if not os.path.exists(path):
        subprocess.run(["curl", "-sf", "-o", path, src], check=True)
    faces.append({"family": fam, "style": style, "weight": weight, "file": f"fonts/{fname}", "unicodeRange": rng})
with open(os.path.join(root, "src/data/fonts.json"), "w") as f:
    json.dump(faces, f, indent=1)
print(len(faces), "font faces ->", out)
