# From inside a container, the model on this machine has another address.
printf 'OPENROUTER_API_KEY=%s\nMODEL=%s\nBASE_URL=http://172.17.0.1:11434/v1\n' "$OPENROUTER_API_KEY" "$MODEL" > .env
