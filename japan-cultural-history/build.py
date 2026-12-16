#!/usr/bin/env python3
"""Rebuild the Japanese cultural-history static site from the editable JSON files.

Only Python's standard library is required. `events.json` is the canonical data.
"""
from __future__ import annotations
import csv
import json
from pathlib import Path

P = Path(__file__).resolve().parent

def json_text(filename: str):
    return json.loads((P / filename).read_text(encoding="utf-8"))

items = json_text("events.json")
questions = json_text("questions.json")
figures = json_text("figures.json")
items.sort(key=lambda x: (x["order"], x["title"]))
html = (P / "template.html").read_text(encoding="utf-8")
subs = {
    "__EVENTS__": json.dumps(items, ensure_ascii=False, separators=(",", ":")),
    "__QUESTIONS__": json.dumps(questions, ensure_ascii=False, separators=(",", ":")),
    "__FIGURES__": json.dumps(figures, ensure_ascii=False, separators=(",", ":")),
    "__COUNT__": str(len(items)),
    "__QCOUNT__": str(len(questions)),
    "__CSS__": (P / "site.css").read_text(encoding="utf-8"),
    "__APP_JS__": (P / "site.js").read_text(encoding="utf-8"),
}
for token, value in subs.items():
    if token not in html:
        raise ValueError(f"Missing template placeholder: {token}")
    html = html.replace(token, value)
(P / "index.html").write_text(html, encoding="utf-8")
with (P / "timeline.csv").open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["文化区分", "目安年代", "分野", "文化事項", "人物", "作品・史料", "入試ポイント", "ひっかけ対策", "歴史的文脈", "学習優先度"])
    for e in items:
        writer.writerow([e["period"], e["year"], e["theme"], e["title"], e["person"], e["work"], e["exam"], e.get("trap", ""), e.get("context", ""), e["level"]])
print(f"Built {len(items)} cultural events, {len(questions)} exam questions, {len(figures)} illustrated examples")