# tests/check-bank.js — 題型穩定性檢查

## 新增條件

同一份 `review/bank.js` 載入兩次，每一張卡的 `type` 必須相同。抓的是「登記 type 時靠當下 `Math.random`」這類問題（例如數學 GEN 雙題型卡）。

```mermaid
flowchart LR
  A[load bank.js → B] --> C[再 load 一次 → B2]
  C --> D{每張卡 id 對上?}
  D -->|找不到| E[失敗]
  D -->|type 不同| E
  D -->|都一樣| F[繼續其他題庫檢查]
```

## 和字怪考卷的關係

```mermaid
classDiagram
  class CheckBank {
    +load(bank.js) B
    +load(bank.js) B2
    +compare type
  }
  class BankCards {
    +id
    +type
    +gen
  }
  CheckBank --> BankCards : 兩次載入必須一致
```
