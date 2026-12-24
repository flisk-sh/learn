# What one question costs

An example. The tokens come from our run with a small local model. Put in yours, and the price of your own model.

| | |
| --- | --- |
| Tokens for one question (the average of 50, from `load.py`) | 279 |
| Price for one million tokens (made up) | $0.15 |
| One question | 279 x $0.15 / 1,000,000 = $0.00004 |
| 1,000 questions a day, for 30 days | $1.26 |

A question that needs tools calls the model more than once, and sends everything again each time. So measure your own questions before you promise a price.
