"""Builds one self-contained HTML file (dist/gps-site.html) from the same sources
GitHub Pages uses. Handy for previews, email, or opening from SharePoint.

Run: python scripts/build_standalone.py
"""
import json, pathlib, re, yaml

root = pathlib.Path(__file__).resolve().parent.parent
data = {p.stem: yaml.safe_load(p.read_text(encoding="utf-8")) for p in sorted((root / "_data").glob("*.yml"))}
html = (root / "index.html").read_text(encoding="utf-8")
html = re.sub(r"\A---.*?---\s*", "", html, flags=re.S)
payload = json.dumps(data, default=str, ensure_ascii=False).replace("</", "<\\/")
html = html.replace("{{ site.data | jsonify }}", payload)
css = (root / "assets/style.css").read_text(encoding="utf-8")
js = (root / "assets/app.js").read_text(encoding="utf-8").replace("</", "<\\/")
html = html.replace('<link rel="stylesheet" href="assets/style.css">', f"<style>\n{css}\n</style>")
html = html.replace('<script src="assets/app.js"></script>', f"<script>\n{js}\n</script>")
out = root / "dist" / "gps-site.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"Wrote {out.relative_to(root)} ({out.stat().st_size // 1024} KB)")
