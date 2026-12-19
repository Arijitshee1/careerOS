"""Zero-dependency local server for CareerOS (supports ES modules, PWA manifest, and SPA routing)."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import mimetypes
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4173

mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/svg+xml", ".svg")


class CareerOSHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if self.path == "/api/health":
            body = b'{"status":"ok","app":"CareerOS","mode":"local-first"}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        clean = self.path.split("?")[0].split("#")[0]
        target = os.path.join(ROOT, clean.lstrip("/"))
        if clean != "/" and not os.path.exists(target) and not os.path.splitext(clean)[1]:
            self.path = "/index.html"
        return super().do_GET()

    def log_message(self, format, *args):
        print(f"[CareerOS] {args[0]}")


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), CareerOSHandler)
    print(f"CareerOS running at http://127.0.0.1:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down CareerOS server.")
        server.server_close()
