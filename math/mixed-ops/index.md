# 算式小館（`math/mixed-ops/`）

挑戰區加了一條連到「步驟拼圖破案」的入口；學習／練習／既有挑戰與 `mathMixedOpsV1` 紀錄都沒改。

```mermaid
flowchart LR
  Mixed[mixed-ops 挑戰] -->|../step-puzzle/| Step[步驟拼圖破案]
  Mixed -->|../| MathIdx[數學目錄]
```

```mermaid
sequenceDiagram
  participant K as 孩子
  participant M as 算式小館
  participant S as 步驟拼圖
  K->>M: 練遞等式步驟機／找錯
  K->>M: 點挑戰區連結
  M->>S: 開啟步驟拼圖破案
  K->>S: 排併式第一步、第二步
```
