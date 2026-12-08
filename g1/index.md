# 一年級首頁回選擇頁

`g1/index.html` 底部按鈕文案改為「回選擇頁」，`href="../"` 指向根目錄選擇頁（不再寫「回四年級首頁」）。一年級內頁返回仍回一年級目錄／首頁，未改。

```mermaid
flowchart LR
  G1[g1/] -->|../| Select[根目錄選擇頁]
  G1 --> CN[g1/chinese/]
  CN --> G1
```
