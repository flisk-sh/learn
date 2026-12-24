# Workers free plan limits

- Requests: 100,000 a day for the whole account. Resets at 00:00 UTC.
- Past it, a request that would run a Worker gets error 1027, or skips the Worker if the route fails open.
