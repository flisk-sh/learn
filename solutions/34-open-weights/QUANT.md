# One model at two compression levels

`smollm2:135m`, measured with `speed.py` on a GitHub test machine on 2026-12-22.

| | 4-bit (q4_K_M) | 8-bit (q8_0) |
| --- | --- | --- |
| Size on disk | 105 MB | 144 MB |
| Memory in use | 218 MB | 257 MB |
| Speed | 74 tokens per second | 41 tokens per second |
| Your average score | fill in | fill in |

**What we learned:** the 4-bit model is smaller and faster. In an earlier try, with one short answer for each model, the 8-bit one looked faster. That is why `speed.py` asks three times.

**Which one to ship?** The scores decide, and they must be your own: run your five prompts from lab 12 on both, and score them without knowing which model wrote which answer. When the scores are equal, take the smaller one.
