# 題庫（`review/bank.js`）

步驟拼圖複習卡：`stepPuzzle-*`（第 8 單元），出題函式 `GEN.stepPuzzle`。既有卡片 id 不動。

## 類別圖

```mermaid
classDiagram
  class ReviewBank {
    +cards[]
    +GEN.stepPuzzle(card)
    +make(card)
  }
  class StepPuzzleQ {
    +kind stepPuzzle
    +expr
    +lines[]
    +distractor
    +tiles[]
    +rule
    +ex
  }
  class Card {
    +id stepPuzzle-as|md|mix|paren|boss
    +type stepPuzzle
    +u ma8
    +mode
  }
  ReviewBank --> Card : 新增 5 張
  ReviewBank --> StepPuzzleQ : make
  GEN.stepPuzzle --> makeStepPuzzle : 拆遞等式＋干擾
```

## 出題流程

```mermaid
flowchart TD
  Card[stepPuzzle 卡 mode] --> Gens[對應 ordAS/MD/Mix/MixP]
  Gens --> Expr[取出併式]
  Expr --> Chain[spBuildChain 各行]
  Chain --> Dist[spDistractor 錯誤中間步驟]
  Dist --> Shuffle[打亂：正確行＋干擾]
  Shuffle --> Q[kind stepPuzzle]
```

## Use Case

```mermaid
usecaseDiagram
  actor 孩子
  孩子 --> (每日複習抽到步驟拼圖卡)
  孩子 --> (把遞等式步驟排對、干擾不放)
  孩子 --> (第一次排錯走答錯排程)
```

## 資料

```mermaid
erDiagram
  CARD ||--|| STEP_PUZZLE_Q : make
  CARD {
    string id
    string type
    string mode
    string u
  }
  STEP_PUZZLE_Q {
    string kind
    string expr
    string distractor
    string rule
  }
```
