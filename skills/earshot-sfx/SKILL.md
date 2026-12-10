---
name: earshot-sfx
description: Generate sound effects for AEYDAM videos/games with earshot (Leonxlnx/earshot) — text request to WAV, CPU-only, catalogue of 922 designs, no audio model.
---

# Earshot SFX

Installed 2026-12-08 at Adam's request for future sound effects.

- Binary: `~/workspace/tools/earshot-venv/bin/earshot` (earshot 1.0.0, Python venv, installed from GitHub — PyPI name belongs to another project)
- Source: https://github.com/Leonxlnx/earshot

## Use

```bash
~/workspace/tools/earshot-venv/bin/earshot make "a fast crisp whoosh"
~/workspace/tools/earshot-venv/bin/earshot sounds        # catalogue
~/workspace/tools/earshot-venv/bin/earshot recipe --example
~/workspace/tools/earshot-venv/bin/earshot build "a whale singing"   # needs listen extra for tuning
```

- `make` writes the WAV into the current directory with its own filename (e.g. `whoosh_fast.wav`); `--out` may be ignored — check the printed filename and probe that file.
- Output line reports duration, peak position (align peak to the cut/impact frame), LUFS, and near alternatives.
- Verified 2026-12-08: "a fast crisp whoosh" → whoosh_fast.wav, 0.30s, peak 0.04s, -18 LUFS, ffprobe-valid.
- Making sounds needs no model/network/GPU. Listening commands (describe/match/critique) need the `listen` extra (~1.1 GB model download) — not installed; install only when needed:
  `~/workspace/tools/earshot-venv/bin/pip install "earshot[listen,mcp] @ git+https://github.com/Leonxlnx/earshot"`
- Sounds generated are free to use commercially per project README. Still QC by ear/measure before publishing; catalogue picks are guesses when the exact sound is missing — the tool says so, believe it.
