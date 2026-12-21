# `tests/check-pages.js`

瀏覽器自動檢查：手寫卡必須先在畫布落筆，才能按「寫對了」（與複習頁空白停用規則一致）。

```mermaid
flowchart TD
  W[write 題] --> Ink[在 #cv 模擬 pointer 落筆]
  Ink --> See[按 寫好了看答案]
  See --> Ok[按 寫對了]
  Ok --> Next[下一題]
```

```mermaid
sequenceDiagram
  participant T as check-pages
  participant P as review 頁
  T->>P: pointerdown/move/up on #cv
  T->>P: click #seeBtn
  T->>P: click #rateBox ok
  P-->>T: .fb.ok
```
