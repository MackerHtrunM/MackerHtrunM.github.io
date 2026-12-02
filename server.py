"""Small Python content API and static server for the ENIGMA site.

Run with: python3 server.py
No third-party packages are required.
"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent
STATIC_ROOT = ROOT / "dist"
CONTENT_ROOT = STATIC_ROOT / "content"


class SiteHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC_ROOT), **kwargs)

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            page = STATIC_ROOT / "404.html"
            if page.is_file():
                payload = page.read_bytes()
                self.send_response(404)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
                return
        super().send_error(code, message, explain)

    def do_GET(self):
        parsed = urlsplit(self.path)
        if parsed.path.startswith("/api/content/"):
            relative = unquote(parsed.path.removeprefix("/api/content/")).strip("/")
            requested = (CONTENT_ROOT / relative).resolve()
            if requested.suffix != ".txt" or not requested.is_relative_to(CONTENT_ROOT):
                self.send_error(404)
                return
            if not requested.is_file():
                self.send_error(404)
                return
            payload = requested.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(payload)
            return
        if parsed.path == "/api/health":
            payload = b'{"status":"ok"}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        self.path = parsed.path + ("?" + parsed.query if parsed.query else "")
        super().do_GET()


if __name__ == "__main__":
    address = ("0.0.0.0", 8000)
    print(f"ENIGMA site ready at http://localhost:{address[1]}")
    ThreadingHTTPServer(address, SiteHandler).serve_forever()
