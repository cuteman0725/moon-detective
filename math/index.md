# 數學目錄（`math/index.html`）

「🏠 回首頁」連到 `../g4/`。第八單元除了「算式小館」外，另有「步驟拼圖破案」入口。

```mermaid
flowchart LR
  Math[math/] -->|../g4/| G4[g4/]
  Math -->|mixed-ops/| U8[算式小館]
  Math -->|step-puzzle/| SP[步驟拼圖破案]
```

```mermaid
flowchart TB
  subgraph U8group [第八單元 整數四則計算]
    A[算式小館 mixed-ops]
    B[步驟拼圖破案 step-puzzle]
  end
  A -->|挑戰頁連結| B
```
