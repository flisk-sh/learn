# The solution's own app on this machine takes the place of the one that a learner has on Ship.
# online <port>: builds and starts it, as Ship does, and puts its address into project.env. offline: stops it.
online() {
  npm ci --ignore-scripts --no-audit --no-fund --silent && npm run build > /dev/null || return 1
  APP_PASSWORD=right LEARN_CODE=A-CODE-FROM-LEARN PORT="$1" nohup node server/index.js > .online.log 2>&1 &
  echo $! > .online.pid
  sed -i.bak "s#^APP=.*#APP=http://127.0.0.1:$1#" project.env
  for _ in 1 2 3 4 5 6 7 8 9 10; do curl -fsS -o /dev/null "http://127.0.0.1:$1/" 2>/dev/null && return 0; sleep 0.5; done
  return 1
}
offline() { kill "$(cat .online.pid)"; }
