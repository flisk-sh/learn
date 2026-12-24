grep -qx "web server stopped" "$OUTPUT" && ! pgrep -f "[h]ttp.server 8090"
