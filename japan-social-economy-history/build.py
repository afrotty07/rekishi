#!/usr/bin/env python3
"""Rebuild the standalone Japanese social-economic history timeline and CSV."""
import csv
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
events = json.loads((BASE/"events.json").read_text(encoding="utf-8"))
events.sort(key=lambda e: e["order"])
template = (BASE/"template.html").read_text(encoding="utf-8")
if template.count("__EVENTS__") != 1:
    raise ValueError("Invalid EVENTS placeholder count")
html = template.replace("__EVENTS__",json.dumps(events,ensure_ascii=False,separators=(",",":")))
(BASE/"index.html").write_text(html,encoding="utf-8")
with (BASE/"timeline.csv").open("w",encoding="utf-8-sig",newline="") as f:
    w=csv.writer(f)
    w.writerow(["時代","年号・時期","分野","重要度","出来事","概要","何が変わったか","大学受験のポイント","補足"])
    for e in events:
        w.writerow([e["era"],e["year"],e["theme"],"★"*e["level"],e["title"],e["summary"],e["change"],e["exam"],e.get("note","")])
print(f"Built {len(events)} events")
