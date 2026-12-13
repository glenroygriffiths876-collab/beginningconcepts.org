"""Check the shared floating-controls rule and digital programme admin placement."""
import re
import subprocess
from pathlib import Path
pages = [Path(p) for p in subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0") if p and Path(p).suffix.lower() in (".html", ".htm")]
# These are separate service sources and a developer-only test fixture, not public main-site pages.
pages = [p for p in pages if not str(p).startswith("learning-deployment/") and str(p) != "universal-ai/test.html"]
errors = []
for p in pages:
    html = p.read_text(encoding="utf-8-sig")
    if not re.search(r'<link\b[^>]*href=["\']/assets/bc-floating\.css(?:\?[^"\']*)?["\']', html, re.I):
        errors.append(f"{p}: missing shared floating CSS")
    if not re.search(r'<script\b[^>]*src=["\']/assets/bc-floating\.js(?:\?[^"\']*)?["\']', html, re.I):
        errors.append(f"{p}: missing shared floating JS")
    admin = bool(re.search(r'<a\b[^>]*(?:bc-owner-admin|railway\.app/admin/)', html, re.I))
    if admin != (str(p) == "programmes/index.html"):
        errors.append(f"{p}: incorrect programme admin placement")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Floating controls and programme-only admin verified in {len(pages)} public HTML files.")
