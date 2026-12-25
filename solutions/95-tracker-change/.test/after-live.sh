here=$(dirname "${BASH_SOURCE[0]}")
. "$here/../../93-tracker-ship/.test/online.sh"
bun "$here/certificate.mjs" http://127.0.0.1:8195 A-CODE-FROM-LEARN
passed=$?
offline && [ "$passed" = 0 ]
