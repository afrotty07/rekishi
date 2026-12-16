#!/usr/bin/env python3
"""Refresh index.html after editing events.json."""
import json,re
from pathlib import Path
d=Path(__file__).resolve().parent
items=json.loads((d/"events.json").read_text(encoding="utf-8"))
page=(d/"index.html").read_text(encoding="utf-8")
pattern=r"(?<=const EVENTS=)\[[\s\S]*?\](?=;const PERIODS=)"
page,count=re.subn(pattern,lambda m:json.dumps(items,ensure_ascii=False,separators=(",",":")),page,count=1)
if count!=1: raise ValueError("Embedded EVENTS dataset not found")
(d/"index.html").write_text(page,encoding="utf-8")
print(f"Updated {len(items)} records")
