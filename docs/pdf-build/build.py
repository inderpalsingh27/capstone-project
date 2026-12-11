#!/usr/bin/env python3
"""Build docs/01_Project_Documentation.pdf in the Welfare Monitor theme.

Usage: python3 docs/pdf-build/build.py
Needs: pandoc, Google Chrome.
"""
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
DOCS = HERE.parent
SRC = DOCS / "01_Project_Documentation.md"
HTML = HERE / "project_documentation.html"
PDF = DOCS / "01_Project_Documentation.pdf"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

md = SRC.read_text(encoding="utf-8")

# Pull the title block (everything before the first '---') into the cover.
head, body = md.split("\n---\n", 1)
# A numbered list right after a bold line must be separated by a blank line for GFM.
body = re.sub(r"(\*\*[^\n]*\*\*)\n(\d+\. )", r"\1\n\n\2", body)
meta = dict(re.findall(r"^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$", head, re.M)[2:])

html_body = subprocess.run(
    ["pandoc", "-f", "gfm", "-t", "html5", "--no-highlight"],
    input=body, capture_output=True, text=True, check=True,
).stdout

# Wide ASCII diagrams get a smaller font so they never overflow.
def tag_pre(m):
    longest = max(len(l) for l in m.group(0).splitlines())
    return m.group(0).replace("<pre>", '<pre class="wide">', 1) if longest > 95 else m.group(0)
html_body = re.sub(r"<pre>.*?</pre>", tag_pre, html_body, flags=re.S)

# API table: let long paths wrap.
html_body = re.sub(r"<table>(\s*<thead>\s*<tr>\s*<th>Module</th>)", r'<table class="api">\1', html_body)

def link(v):
    if v.startswith("http"):
        return f'<a href="{v}">{v.replace("https://", "")}</a>'
    return re.sub(r"_\((.*?)\)_", r"<em>(\1)</em>", v)

meta_html = "".join(f"<dt>{k}</dt><dd>{link(v)}</dd>" for k, v in meta.items())

LOGO = ('<span class="logomark"><svg viewBox="0 0 24 24" fill="none"><path d="M2 13h3l1.8-4.5L9.5 16l2.3-9L13.5 13H22" '
        'stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>')

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Welfare Monitor · Project Documentation</title>
<link rel="stylesheet" href="theme.css">
</head><body>
<section class="cover">
  <div class="brand">{LOGO}<span>Welfare Monitor</span></div>
  <div class="eyebrow">Project Documentation</div>
  <h1>AI-Based Predictive Personnel Stress &amp; Welfare Monitoring System</h1>
  <div class="subtitle">A voluntary, privacy-first wellbeing check-in platform for uniformed-force personnel, with aggregated insights for welfare teams.</div>
  <dl class="meta">{meta_html}</dl>
</section>
<main>
{html_body}
</main>
</body></html>"""

HTML.write_text(page, encoding="utf-8")

subprocess.run([
    CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
    f"--print-to-pdf={PDF}", HTML.as_uri(),
], check=True, capture_output=True)
print(f"Wrote {PDF}")
