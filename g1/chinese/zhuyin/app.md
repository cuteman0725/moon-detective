# 注音符號樂園（app.js）— 句子活動 Z1～Z4

補測驗卷缺的首冊句子層級題型（基準 main `8db8f08`）。

## Use Case

```mermaid
usecaseDiagram
  actor 孩子
  package 句子分頁 {
    usecase Z1_讀句子
    usecase Z2_找含符號的圖
    usecase Z3_兩音配成詞
    usecase Z4_句中填音
  }
  孩子 --> Z1_讀句子
  孩子 --> Z2_找含符號的圖
  孩子 --> Z3_兩音配成詞
  孩子 --> Z4_句中填音
```

## 活動流程

```mermaid
flowchart TD
  A[選課次範圍] --> B{句子分頁}
  B --> C[Z1 看圖選句子]
  B --> D[Z2 多選含符號的圖]
  B --> E[Z3 左右音節配對]
  B --> F[Z4 三選一補音節]
  C --> G[page.finish sent]
  D --> H[page.finish find]
  E --> I[page.finish pair]
  F --> J[page.finish blank]
```

## 資料關係

```mermaid
classDiagram
  class SENT {
    +pic
    +ok 正確注音句
    +bad 干擾句
    +L 課次
    +blank 挖空索引
  }
  class FIND_SYMS {
    +sym
    +L
  }
  class PAIR_WORDS {
    +語詞注音
    +emoji
  }
  class WLIST {
    +chars
    +plain
    +L
  }
  SENT --> makeSent
  SENT --> makeBlank
  FIND_SYMS --> makeFind
  WLIST --> makeFind
  PAIR_WORDS --> makePair
```

## 循環（Z3 配對）

```mermaid
stateDiagram-v2
  [*] --> 等左卡
  等左卡 --> 等右卡: 點左邊音節
  等右卡 --> 等左卡: 配錯／再選左
  等右卡 --> 配對成功: 右卡正確
  配對成功 --> 等左卡: 還有未配
  配對成功 --> 結束: 全部配完
```
