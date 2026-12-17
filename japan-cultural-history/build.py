#!/usr/bin/env python3
"""Build Japanese cultural-history exam site with source-backed image viewer."""
from pathlib import Path
import json, csv
base=Path(__file__).resolve().parent
entries=json.loads((base/'events.json').read_text(encoding='utf-8'))
questions=json.loads((base/'questions.json').read_text(encoding='utf-8'))
figures=json.loads((base/'figures.json').read_text(encoding='utf-8'))
template=(base/'template.html').read_text(encoding='utf-8')
css=(base/'site.css').read_text(encoding='utf-8')
js=(base/'site.js').read_text(encoding='utf-8')
replacements={'__COUNT__':str(len(entries)),'__QCOUNT__':str(len(questions)),'__CSS__':css,'__EVENTS__':json.dumps(entries,ensure_ascii=False,separators=(',',':')),'__QUESTIONS__':json.dumps(questions,ensure_ascii=False,separators=(',',':')),'__FIGURES__':json.dumps(figures,ensure_ascii=False,separators=(',',':')),'__APP_JS__':js}
for k in replacements:
 if k not in template:raise ValueError(f'Missing placeholder {k}')
 template=template.replace(k,replacements[k])
(base/'index.html').write_text(template,encoding='utf-8')
with (base/'timeline.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f)
 w.writerow(['文化区分','年代','主分野','関連分野','文化事項','人物','代表作品・史料','入試ポイント','ひっかけ','背景・変化','学習優先度'])
 for e in sorted(entries,key=lambda x:x['order']):w.writerow([e['period'],e['year'],e['theme'],' / '.join(e.get('themes',[e['theme']])),e['title'],e['person'],e['work'],e['exam'],e.get('trap',''),e.get('context',''),e['level']])
print(f'{len(entries)} culture entries, {len(questions)} questions, {len(figures)} fixed visual drills')