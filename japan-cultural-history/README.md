# 大学受験日本文化史（作品画像と複数選択フィルター対応）

393件の文化史事項・87問の四択演習・図版判別・文化比較を収録する静的Webサイト。

## 今回の更新

- 文化区分24種類と分野13種類を**それぞれチェックボックス複数選択**できる。
- 同じフィルター内はOR、文化区分×分野をまたぐとAND。チェックなしは全件。
- 寺院・仏堂・仏塔・寺院庭園（19件）に`宗教・思想`の兼用タグを付け、主分野は建築・庭園に維持。
- 仏像・仏教絵画・仏教工芸にも`宗教・思想`タグを追加。
- 仏像・絵画・建築・工芸・史料等のカードに「作品・建築の図版を見る」を設置。
- 画像ダイアログではMet公開図版（既存4作品）とWikimedia CommonsのAPIから、**Public Domain / CC0 / CC BY / CC BY-SA等の許諾表示がある画像**を選択時のみ取得。画像名・作者・ライセンス・ソースリンクを表示。
- Commonsは機械検索のため、一致を保証せず「候補画像」と表示。無関係な画像を確定画像として表示しない。画像を確認できない項目には文化遺産オンライン・e国宝・Commonsへの検索リンクを表示。

## 編集とビルド

`events.json`に`theme`（従来の主分類）と`themes`（兼用分類）、`hasVisual`、任意の`imageQuery`を保存。`questions.json`と`figures.json`は別ファイル。コードは`template.html`, `site.js`, `site.css`に分離。

```bash
python3 build.py
```

生成：`index.html`, `timeline.csv`。CSVはMicrosoft Excel等で文字化けしにくいUTF-8 BOM形式。

## 出典とライセンス

- Wikimedia Commons https://commons.wikimedia.org/ — APIの`imageinfo.extmetadata`で利用条件を確認し候補を表示。
- The Metropolitan Museum of Art Open Access https://www.metmuseum.org/about-the-met/policies-and-documents/open-access — 既存の4作品の公開図版。
- 文化遺産オンライン https://bunka.nii.ac.jp/ — 作品の所蔵・制作年代などの照合用。**同サイトの画像を許諾なくコピー／転載しない**。
- e国宝 https://emuseum.nich.go.jp/ — 作品照合用。

画像の多くは外部サーバーから読み込むためオフラインでは取得できない。検索結果が正しい作品の画像かは必ず出典ページで確認すること。受験重要度は編集判断であり出題頻度の定量値ではない。