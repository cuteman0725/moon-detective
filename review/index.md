# 複習頁（`review/index.html`）

`review/index.html` 靜態「← 首頁」與完成後程式產生的「← 回首頁」都改為 `../g4/`。不改 `studyReviewV1`／`studyBackupAt` 的意義。

## 步驟拼圖複習卡

`renderStepPuzzle`：第一次排錯呼叫既有 `grade(fail)`；之後再排只供看正確步驟，不改判定。獨立關卡 `math/step-puzzle/` 仍保留。

```mermaid
flowchart TD
  Draw[顯示線索＋槽位＋積木] --> Fill{槽位填滿?}
  Fill -->|是| Check{順序對且無干擾?}
  Check -->|第一次對| Ok[grade ok]
  Check -->|第一次錯| Fail[grade fail]
  Fail --> Retry[可再排一次]
  Retry -->|再對| Keep[不改排程／顯示說明]
  Ok --> Next[下一張]
  Keep --> Next
  Fail --> Next
```

```mermaid
classDiagram
  class renderStepPuzzle {
    +graded bool
    +check()
    +showRetry()
  }
  class result {
    +grade via SRS
  }
  renderStepPuzzle --> result : 僅第一次
```

## 先前修復

1. **放到對的位置**：手指微滑誤觸鄰近格會累積 `miss`，造成「全放對卻判錯」。改為微滑當點選、slot 用字串比對。
2. **手寫卡**：畫布尚未落筆時停用「寫對了」；清除後即時重置。

```mermaid
flowchart TD
  A[pointerdown 牌子] --> B{移動距離}
  B -->|小於 16px| C[點選／取消選取]
  B -->|大於等於 16px| D[出現拖曳幽靈]
  D --> E{放開時總距離}
  E -->|小於 28px| C
  E -->|大於等於 28px| F[elementFromPoint 找格子]
  F --> G[tryPlace]
  G -->|String slot 相符| H[placed++／必要時 finish]
  G -->|不相符| I[miss++／搖一下]
  H --> J{miss}
  J -->|0| K[ok 答對]
  J -->|1| L[hard 有一點錯]
  J -->|大於等於 2| M[fail 答錯]
```

```mermaid
flowchart LR
  W[手寫卡 setupPad] --> Ink{hasInk}
  Ink -->|false| Dis[寫對了 disabled]
  Ink -->|true| En[寫對了可按]
  Clr[擦掉重寫] --> Ink
  Next[下一張手寫卡] --> W
```

```mermaid
classDiagram
  class setupPad {
    +clear()
    +hasInk() bool
    +onInk(fn)
  }
  class renderWrite {
    +syncOkBtn()
    +seeBtn click
  }
  class renderDrag {
    +tryPlace(chip, slot)
    +finish()
  }
  renderWrite --> setupPad : 使用
```

```mermaid
sequenceDiagram
  participant Kid as 孩子
  participant Pad as setupPad
  participant Ok as 寫對了按鈕
  Kid->>Pad: pointerdown 落筆
  Pad->>Ok: onInk(true) 啟用
  Kid->>Pad: 擦掉重寫
  Pad->>Ok: onInk(false) 停用
```

```mermaid
erDiagram
  DRAG_Q ||--o{ SLOT : has
  DRAG_Q ||--o{ ITEM : has
  ITEM }o--|| SLOT : slot_id
  DRAG_Q {
    string mode
    int need
    int miss
    int placed
  }
  ITEM {
    int id
    string slot
  }
  SLOT {
    string id
  }
```
