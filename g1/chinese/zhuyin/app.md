# 注音句子分頁／前半句接後半句

## UseCase

```mermaid
usecaseDiagram
  actor Kid as 孩子
  Kid --> UC1 : 讀句子
  Kid --> UC2 : 找符號
  Kid --> UC3 : 兩音配詞
  Kid --> UC4 : 前半接後半
  Kid --> UC5 : 句中缺音
```

## 半句配對流程

```mermaid
flowchart TD
  S[開始 half] --> L[點左邊前半句]
  L --> R[點右邊後半句]
  R --> M{b 是否配對？}
  M -->|否| T[右邊 try 搖晃]
  T --> L
  M -->|是| OK[顯示整句與朗讀]
  OK --> N{全部配完？}
  N -->|否| L
  N -->|是| F[看結果]
```

## 資料關係

```mermaid
erDiagram
  HALF_SENTS ||--o{ ROUND : pick
  HALF_SENTS {
    string a
    string b
    string pic
    string say
    int L
  }
```
