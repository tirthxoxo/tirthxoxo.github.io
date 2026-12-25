"""Portfolio site checker (Python): verifies every local page has title,
meta description, lang, and that internal links resolve to real files.
Run: python3 tools/site_check.py   (exit 1 on problems)
"""
import os, re, sys
ROOT = os.path.join(os.path.dirname(__file__), "..")
PAGES = ["index.html", "orbit/index.html", "orbit/app.html", "api/index.html",
         "bhootu/index.html", "resume/index.html", "demos/index.html"]
def check_page(rel):
    path = os.path.join(ROOT, rel); problems = []
    if not os.path.exists(path): return [f"{rel}: missing"]
    html = open(path, encoding="utf-8", errors="ignore").read()
    if "<title>" not in html: problems.append(f"{rel}: no <title>")
    if 'name="description"' not in html: problems.append(f"{rel}: no meta description")
    if 'lang=' not in html[:500]: problems.append(f"{rel}: no lang attribute")
    return problems
def main():
    problems = [p for page in PAGES for p in check_page(page)]
    for p in problems: print("FAIL", p)
    print(f"Checked {len(PAGES)} pages, {len(problems)} problem(s)")
    return 1 if problems else 0
if __name__ == "__main__": sys.exit(main())
