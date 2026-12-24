# The tag names the address that the app has here.
sed -i.bak 's#data-domain="[^"]*"#data-domain="127.0.0.1:8194"#' index.html
. "$(dirname "${BASH_SOURCE[0]}")/../../93-tracker-ship/.test/online.sh" && online 8194
