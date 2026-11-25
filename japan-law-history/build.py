#!/usr/bin/env python3
"""Rebuild Japanese legal history timeline HTML and CSV."""
import csv
import json
from pathlib import Path
base=Path(__file__).resolve().parent
items=json.loads((base/"events.json").read_text(encoding="utf-8"))
template=(base/"template.html").read_text(encoding="utf-8")
if "__EVENTS__" not in template:
    raise ValueError("Missing EVENTS placeholder")
items.sort(key=lambda e:e["order"])
(base/"index.html").write_text(template.replace("__EVENTS__",json.dumps(items,ensure_ascii=False,separators=(",",":"))),encoding="utf-8")
with (base/"timeline.csv").open("w",encoding="utf-8-sig",newline="") as f:
    writer=csv.writer(f)
    writer.writerow(["時代","年号","法令・制度名","区分","分野","重要度","概要","入試ポイント","補足"])
    for e in items:
        writer.writerow([e["era"],e["year"],e["title"],e["kind"],e["theme"],"★"*e["level"],e["summary"],e["point"],e.get("note","")])
print(f"Built {len(items)} items")
