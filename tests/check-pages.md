# 頁面檢查（`tests/check-pages.js`）

每日複習作答測試支援 `stepPuzzle`：依 `Q.lines` 點積木（不點干擾步驟）。

```mermaid
flowchart LR
  Start[__reviewTest.start] --> Now[now Q.kind]
  Now -->|stepPuzzle| Click[依 lines 點 spTiles]
  Click --> Fb{fb.ok?}
  Fb -->|是| Next[nextBtn]
```
