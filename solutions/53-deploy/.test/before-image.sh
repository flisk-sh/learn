# From inside a container, this machine has another address. The tiny model answers: this lab measures requests, not answers.
gateway=$(docker network inspect bridge --format '{{(index .IPAM.Config 0).Gateway}}')
printf 'OPENROUTER_API_KEY=%s\nMODEL=%s\nBASE_URL=%s\n' "$OPENROUTER_API_KEY" "${LAB_MODEL:-$MODEL}" "${BASE_URL/localhost/$gateway}" > .env
