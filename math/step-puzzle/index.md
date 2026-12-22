# 步驟拼圖破案（`math/step-puzzle/`）

獨立破案關卡：把康軒第 8 單元「併式」的遞等式步驟（逐次減項）排回正確順序。
題目來自 `review/bank.js` 既有出題函式（`ordAS`／`ordMD`／`ordMix`／`ordMixP`），**不新增複習卡、不改卡片 id**。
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
  Chain --> Shuffle[打亂步驟積木]
  Shuffle --> Play[點積木排順序]
  Play -->|排完| Check{順序對嗎?}
  Check -->|對| Next[下一題／看成績]
  Check -->|錯| Retry[再排一次同一題]
  Retry --> Play
  Next -->|關卡結束| Clear[過關畫面]
  Clear --> Home
```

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
  subgraph 不動
    SRS[review/srs.js]
    BankCards[bank.js 卡片 id]
    Study[studyReviewV1]
    HomeG4[g4 今天的複習區塊]
  end
  subgraph 本頁
    Page[step-puzzle/index.html]
    Key[mathStepPuzzleV1]
    GenOnly[只用 GEN 出題函式]
  end
  Page --> GenOnly
  Page --> Key
  GenOnly -.->|讀| BankCards
  Page -.->|不寫| Study
  Page -.->|不改| SRS
```
