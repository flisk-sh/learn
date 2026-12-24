"""The harness behind two routes: GET /health and POST /ask {"question": "..."}"""
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from harness import TOOLS, run

# Strangers can reach this, so it gets only the tools that read.
READ_ONLY = {name: tool for name, tool in TOOLS.items() if not tool[3]}


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body):
        data = json.dumps(body, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        self.reply(200, {"status": "ok"}) if self.path == "/health" else self.reply(404, {"error": "not found"})

    def do_POST(self):
        size = int(self.headers.get("content-length", 0))
        if self.path != "/ask" or not 0 < size <= 4000:
            return self.reply(400, {"error": "send a question of at most 4000 bytes to /ask"})
        try:
            question, meter, start = str(json.loads(self.rfile.read(size))["question"]), {}, time.time()
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": 'send JSON such as {"question": "..."}'})
        try:
            answer = run(question, tools=READ_ONLY, max_tokens=8000, meter=meter)
        except Exception as error:
            print(f"ask failed: {type(error).__name__}: {error}", flush=True)  # the details stay in the log
            return self.reply(502, {"error": "the model did not answer"})
        return self.reply(200, {"answer": answer, "seconds": round(time.time() - start, 2), **meter})


if __name__ == "__main__":
    # Plain HTTP on purpose: the platform in front of the container adds HTTPS.
    ThreadingHTTPServer(("", 8080), Handler).serve_forever()  # NOSONAR
