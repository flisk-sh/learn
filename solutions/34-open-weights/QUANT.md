# One model at two compression levels

`smollm2:135m`, measured on a GitHub test machine on 2026-12-22, with one short prompt and `ollama run --verbose`.

| | 4-bit (q4_K_M) | 8-bit (q8_0) |
| --- | --- | --- |
| Size on disk | 105 MB | 144 MB |
| Memory in use | 251 MB | 304 MB |
| Speed | 85 tokens per second | 130 tokens per second |
| Your average score | fill in | fill in |

**The surprise:** the 8-bit model was faster here. One short answer is a weak test, and other programs were running on the same machine. That is why `speed.py` asks three times.

**Which one to ship?** The scores decide, and they must be your own: run your five prompts from lab 12 on both, and score them without knowing which model wrote which answer. When the scores are equal, take the smaller one.
