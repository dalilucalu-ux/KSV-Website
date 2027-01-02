"""Zeigt die Website lokal an: python3 vorschau.py, dann http://127.0.0.1:8137/ öffnen. Beenden mit Strg+C."""
import functools, http.server, os
class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
class Seite(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2"}
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *a): pass
if __name__ == "__main__":
    print("Website läuft auf http://127.0.0.1:8137/  (Beenden mit Strg+C)", flush=True)
    Server(("127.0.0.1", 8137), functools.partial(Seite, directory=os.path.dirname(os.path.abspath(__file__)))).serve_forever()
