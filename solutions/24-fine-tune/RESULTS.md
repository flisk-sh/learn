# Did the training help?

The same 30 test rows for all three. Measured on a Mac with an M1 chip on 2026-12-22.

| Method | Accuracy |
| --- | --- |
| Word counts and logistic regression (lab 23) | 1.00 |
| Qwen2.5 0.5B, untuned | 0.27 |
| Qwen2.5 0.5B, tuned | 1.00 |

**Kept: step 100.** The validation loss went from 8.778 to 0.006 at step 50 and to 0.000 at step 100, and did not move after that.

**Was it worth it?** Not here. Training took 90 seconds and fixed the small model, but word counts were already perfect, are smaller, and answer faster. The emails of lab 23 are too easy to show more. Tune a model when the simple baseline misses.
