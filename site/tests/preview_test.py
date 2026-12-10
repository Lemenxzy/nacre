import http.client
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import urlsplit


class PortablePreviewTest(unittest.TestCase):
    def test_replace_an_archive_on_the_same_origin(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            script = root / "preview.py"
            shutil.copyfile(Path(__file__).resolve().parents[1] / "distribution/preview.py", script)

            def publish(path, content):
                file = root / "site" / path
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_bytes(content)
                os.utime(file, (0, 0))  # package-site.py gives every archive member the same mtime.

            css = "_astro/common.abc12345.css"
            publish(css, b".catalog-layout { display: grid }")
            publish("runtime/nsh.1234567890.wasm", b"wasm")
            publish("components/index.html", b"old catalog")
            publish("pagefind/pagefind-entry.json", b"old index")
            with subprocess.Popen([sys.executable, str(script), "--port", "0", "--no-browser"],
                                  stdout=subprocess.PIPE, text=True) as server:
                try:
                    origin = urlsplit(server.stdout.readline().split()[-1])

                    def request(path, headers=None, method="GET"):
                        conn = http.client.HTTPConnection(origin.hostname, origin.port, timeout=5)
                        try:
                            conn.request(method, path, headers=headers or {})
                            response = conn.getresponse()
                            return response.status, response.headers, response.read()
                        finally:
                            conn.close()

                    for url, file, old, new in [
                        ("/components/", "components/index.html", b"old catalog", b"new catalog"),
                        ("/pagefind/pagefind-entry.json", "pagefind/pagefind-entry.json", b"old index", b"new index"),
                    ]:
                        status, headers, body = request(url)
                        self.assertEqual((status, body), (200, old))
                        publish(file, new)
                        since = {"If-Modified-Since": headers["Last-Modified"]}
                        status, headers, body = request(url, since)
                        self.assertEqual((status, body), (200, new))
                        self.assertEqual(headers["Cache-Control"], "no-store")
                        self.assertEqual(request(url + "?lang=zh", since, "HEAD")[0], 200)

                    for path in ["/" + css, "/runtime/nsh.1234567890.wasm"]:
                        status, headers, _ = request(path)
                        self.assertEqual(status, 200)
                        self.assertIn("immutable", headers["Cache-Control"])
                        status, headers, _ = request(path, {"If-Modified-Since": headers["Last-Modified"]})
                        self.assertEqual(status, 304)
                        self.assertIn("immutable", headers["Cache-Control"])
                    status, headers, _ = request("/_astro/missing.abc12345.css")
                    self.assertEqual(status, 404)
                    self.assertEqual(headers["Cache-Control"], "no-store")
                finally:
                    server.terminate()


if __name__ == "__main__":
    unittest.main()
