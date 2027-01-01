# review/bank.js — 數學 GEN 卡片題型登記

## 問題

字怪考卷檢查「跳到分數」時，數學兩次開頁各載入一次 `bank.js`。`ma:barHoriz`、`ma:twoSeries` 等 GEN 同一支會隨機回傳 `pick` 或填空（`fields`）。舊寫法載入時只抽一次 `g().kind || 'num'` 當卡片 `type`，兩次載入題型池不同 → 出題不同 → 誤判 hop 與完整批改紀錄不一致。國語卡多半是固定 `type`，所以不會中招。

## 修正流程

```mermaid
flowchart TD
  A[載入 bank.js 登記數學 GEN 卡] --> B[genCardType 名稱]
  B --> C[用名稱算出固定種子<br/>暫時蓋掉 Math.random]
  C --> D[呼叫 GEN 約 16 次]
  D --> E{有沒有出過 fields?}
  E -->|有| F[type = num]
  E -->|沒有| G{看到 pick / spot / drag?}
  G -->|有| H[type = 該 kind]
  G -->|沒有| F
  F --> I[還原 Math.random<br/>寫入 cards]
  H --> I
```

## 和考卷檢查的關係

```mermaid
sequenceDiagram
  participant T as check-paper-play
  participant P1 as 頁面・看完批改
  participant P2 as 頁面・跳到分數
  participant Bank as bank.js 卡片 type
  T->>P1: 開 paper/（第一次載入 bank）
  T->>P2: 開 paper/（第二次載入 bank）
  Note over Bank: type 必須兩次一樣<br/>否則 Paper.build 出題池不同
  P1->>T: 每一題 / studyReviewV1 / 隊員
  P2->>T: 每一題 / studyReviewV1 / 隊員
  T->>T: 比對必須完全相同
```

## Use case

```mermaid
usecaseDiagram
  actor 檢查程式
  actor 孩子
  檢查程式 --> (兩次載入題庫 type 穩定)
  孩子 --> (寫數學字怪考卷)
  孩子 --> (按跳到分數或看完批改)
  (按跳到分數或看完批改) --> (寫回同一套 studyReviewV1)
```
