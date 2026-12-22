# Smaller chunks

20 questions, with the model `nomic-embed-text`.

| Setup | Recall at 4 | Mean reciprocal rank |
| --- | --- | --- |
| Before: chunks of about 60 words | 1.00 | 0.967 |
| After: chunks of about 25 words | 1.00 | 1.000 |

**Decision: keep the smaller chunks.** The right page was always found, and now it is always first. The gain is small: 20 questions over six short pages cannot show more. Harder questions come next.
