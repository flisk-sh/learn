! docker ps --format "{{.Names}}" | grep -qE "^(pd|learn-pg|learn-qdrant)$"
