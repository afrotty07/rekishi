#!/usr/bin/env python3
"""Regenerate the standalone HTML and CSV with only Python standard library."""
import json,csv
from pathlib import Path
root=Path(__file__).resolve().parent
data=json.loads((root/"data.json").read_text(encoding="utf-8"))
template=(root/"template.html").read_text(encoding="utf-8")
land=(root/"world_paths.svg").read_text(encoding="utf-8")
if template.count("__DATA__")!=1 or template.count("__GEOGRAPHY__")!=1: raise ValueError("Invalid template")
(root/"index.html").write_text(template.replace("__DATA__",json.dumps(data,ensure_ascii=False,separators=(",",":"))).replace("__GEOGRAPHY__",land),encoding="utf-8")
jp={e["id"]:e for e in data["japan"]};wo={e["id"]:e for e in data["world"]}
with (root/"connections.csv").open("w",encoding="utf-8-sig",newline="") as f:
 w=csv.writer(f);w.writerow(["日本年","日本史","世界年","世界史","世界地域","関係の種類","学習テーマ","日本への作用・解説"])
 for l in data["links"]:
  j=jp[l["j"]];x=wo[l["w"]]
  w.writerow([j["year"],j["title"],x["year"],x["title"],data["regions"][x["region"]],data["relationLabels"][l["kind"]],l["theme"],l["explain"]])
print("Built",len(data["links"]),"connections")
