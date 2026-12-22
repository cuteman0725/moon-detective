# 排程（`review/srs.js`）

步驟拼圖卡 `type: 'stepPuzzle'` 算動手題（`HANDS`），間隔／星星／盒子規則未改。

## 動手題集合

```mermaid
classDiagram
  class HANDS {
    drag
    spell
    order
    stepPuzzle
  }
  class plan {
    +handsWant(cap)
    +due 動手題優先
  }
  plan --> HANDS : 配方用
```

## 答錯排程（沿用既有 grade）

```mermaid
flowchart LR
  First[第一次作答] -->|ok| Box[往後一盒]
  First -->|fail| Back[回 1 號盒隔天]
  Retry[同卡再排對] -.->|不呼叫 grade| Stay[維持第一次判定]
```
