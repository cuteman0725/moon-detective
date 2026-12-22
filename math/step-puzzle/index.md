# 步驟拼圖破案（`math/step-puzzle/`）

獨立破案關卡：把康軒第 8 單元「併式」的遞等式步驟（逐次減項）排回正確順序。
題目來自 `review/bank.js` 既有出題函式（`ordAS`／`ordMD`／`ordMix`／`ordMixP`）。本頁判定與紀錄不變。
每日複習另有 `stepPuzzle-*` 卡（見 `review/bank.md`）；本頁仍可單獨玩。
紀錄用新鍵 `mathStepPuzzleV1`，不碰 `studyReviewV1`／`studyBackupAt`／`g1:`。

## 類別圖

```mermaid
classDiagram
  class StepPuzzlePage {
    +KEY mathStepPuzzleV1
    +CASES[]
    +startCase(id)
    +makePuzzle(gens)
    +buildChain(expr)
  }
  class ReviewBank {
    +GEN.ordAS()
    +GEN.ordMD()
    +GEN.ordMix()
    +GEN.ordMixP()
  }
  class LocalStore {
    +stars
    +n
    +ok
    +clear
    +best
  }
  class ChainBuilder {
    +tok(expr)
    +nextOp(tokens)
    +apply(tokens, k)
    +buildChain(expr) lines
  }
  StepPuzzlePage --> ReviewBank : 出題
  StepPuzzlePage --> ChainBuilder : 拆遞等式
  StepPuzzlePage --> LocalStore : 讀寫
```

## 作答流程

```mermaid
flowchart TD
  Home[關卡一覽] -->|選關| Gen[用 bank GEN 出併式]
  Gen --> Chain[buildChain 拆成遞等式各行]
  Chain --> Dist[加一張錯誤中間步驟]
  Dist --> Shuffle[打亂積木：正確行＋干擾]
  Shuffle --> Play[點積木排順序／干擾不放]
  Play -->|槽位填滿| Check{正確行順序對且無干擾?}
  Check -->|對| Next[下一題／看成績]
  Check -->|錯| Retry[再排一次同一題]
  Retry --> Play
  Next -->|4 題都最後排對| Clear[破案章]
  Clear --> Home
```

破案條件（建錩決定）：看**最後排對**，中途排錯再改對仍算；一關 4 題都最後排對才給破案章。

## Use Case

```mermaid
usecaseDiagram
  actor 孩子
  actor 爸媽
  孩子 --> (選加減／乘除／先乘除／括號／綜合關)
  孩子 --> (把遞等式步驟排對)
  孩子 --> (看破案章與星星)
  爸媽 --> (確認只用課本併式範圍)
  爸媽 --> (決定是否之後併入每日複習)
```

## 資料（localStorage）

```mermaid
erDiagram
  mathStepPuzzleV1 {
    int stars
    int n
    int ok
    object clear
    object best
  }
```

## 和「今天的複習」的邊界

```mermaid
flowchart LR
  subgraph 本頁保留
    Page[step-puzzle/index.html]
    Key[mathStepPuzzleV1]
    GenOnly[只用 GEN 出題函式]
  end
  subgraph 每日複習另開
    Cards[stepPuzzle-* 卡]
    ReviewUI[review/index.html renderStepPuzzle]
    Study[studyReviewV1 經既有 grade]
  end
  Page --> GenOnly
  Page --> Key
  Cards --> ReviewUI
  ReviewUI --> Study
  Page -.->|不寫| Study
```
