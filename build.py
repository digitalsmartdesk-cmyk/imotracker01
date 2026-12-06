#!/usr/bin/env python3
"""Build dist/index.html from src/. No dependencies (standard library only).

    python3 build.py

Inlines src/style.css and src/app.js into src/template.html, and injects the two
JSON data files where app.js has the /*QA*/[] and /*META*/[] placeholders.
dist/images/ is referenced by relative path and is not touched.
"""
import json, pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
qa = json.loads((src / "data/assessment-a-questions.json").read_text(encoding="utf-8"))
meta = json.loads((src / "data/assessments-meta.json").read_text(encoding="utf-8"))
js = (src / "app.js").read_text(encoding="utf-8")
assert "/*QA*/[]" in js and "/*META*/[]" in js, "data placeholders missing in src/app.js"
js = js.replace("/*QA*/[]", json.dumps(qa, ensure_ascii=False)).replace("/*META*/[]", json.dumps(meta, ensure_ascii=False))
css = (src / "style.css").read_text(encoding="utf-8")
html = (src / "template.html").read_text(encoding="utf-8").replace("/*CSS*/", css).replace("/*JS*/", js)
out = root / "dist" / "index.html"
out.write_text(html, encoding="utf-8")
print(f"wrote {out} ({len(html):,} bytes)")
