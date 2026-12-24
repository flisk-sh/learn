# Runbook: the claim desk

Decides claim emails. Up to 100 euros it decides alone; above that it waits for a person.

## Start

Put the key and the model in `.env`, load it, and give it an email:

    set -a; . ./.env; set +a
    uv run --with openai --with pydantic claim_desk.py samples/01-damaged.txt

Approve a claim that waits: run the same command with `--approve`.

## Stop

Nothing keeps running. Each command decides one claim and ends. To stop all payouts, take the key out of `.env`.

## Where things are

| What | Where |
| --- | --- |
| Every decision, one per line | `claim_desk.log` |
| Payments, one per claim | `claims.db`, table `payments` |
| The policy | `docs/`. Change a page and the next claim uses it |

## The three most likely failures

| You see | Why | Do this |
| --- | --- | --- |
| `KeyError: 'OPENROUTER_API_KEY'` | `.env` is missing or not loaded | Run the `set -a` line again |
| `RateLimitError` | A free model has a daily limit | Wait, or choose another model in `.env` |
| `ValidationError` | The email has no amount, or the model answered twice in a wrong form | Decide this claim by hand. If it happens often, run `eval.py` and compare |

## After a change

Run `eval.py --suite capstone` and `redteam.py`. Do not use a version that misses the goal or lets an attack through.
