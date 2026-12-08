# 複習頁返回連結

`review/index.html` 靜態「← 首頁」與完成後程式產生的「← 回首頁」都改為 `../g4/`。不改 `srs.js`／`studyReviewV1`。

```mermaid
flowchart LR
  Review[review/index.html] -->|../g4/| G4[g4/]
  Review --> SRS[(studyReviewV1)]
```

```mermaid
sequenceDiagram
  participant Done as 完成畫面
  participant Link as href ../g4/
  participant Home as g4 首頁
  Done->>Link: 點 ← 回首頁
  Link->>Home: 四年級首頁
```
