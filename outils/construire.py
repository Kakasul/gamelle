"""Assemble source/ en un seul index.html. Usage : python3 outils/construire.py
Change aussi VERSION dans sw.js, sinon les téléphones gardent l'ancienne version."""
import base64
from pathlib import Path

racine = Path(__file__).resolve().parent.parent
source = racine / "source"
page = (source / "index.html").read_text(encoding="utf-8")
police = base64.b64encode((source / "police.woff2").read_bytes()).decode()
page = page.replace("url(police.woff2)", f"url(data:font/woff2;base64,{police})")
for nom in ("liquide.js", "app.js"):
    code = (source / nom).read_text(encoding="utf-8")
    page = page.replace(f'<script src="{nom}"></script>', f"<script>{code}</script>")
(racine / "index.html").write_text(page, encoding="utf-8")
print("index.html :", len(page) // 1024, "Ko")
