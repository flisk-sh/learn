# Nothing of the lab is left, and the last two commands printed nothing.
! docker ps -a --format '{{.Names}}' | grep -q '^learn-docker' && [[ -z "$(docker volume ls -q --filter name=learn-docker)" ]] && [[ -z "$(docker images -q learn-docker-web)" ]]
