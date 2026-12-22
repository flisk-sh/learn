# The bar

30 test rows that no model was trained on.

| Method | Accuracy | Cost |
| --- | --- | --- |
| Word counts and logistic regression | 1.00 | $0 |
| `qwen2.5:1.5b`, no training | 0.63 | $0, on our own machine |

**These emails are too easy.** They come from 15 sentence patterns in `make_data.py`, so the test rows look like the training rows and word counts get all of them right. With real emails, expect less.

The pattern sets the label here, so no label was corrected. If a model writes your emails, read 30 of them yourself and note how many labels were wrong.
