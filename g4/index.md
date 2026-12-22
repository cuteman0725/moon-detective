# 四年級首頁（`g4/index.html`）

由原根目錄首頁搬來：內容與順序不變，拿掉「一年級入口」，上方加「回選擇頁」。

2026/12/11：三個錯題入口（10/31 考卷錯題複習、錯題大挑戰、錯題封印寶箱）收進一個「錯題專區」，平常收起來、點一下展開；三個連結和它們的 id 都還在。「今天的複習」區塊沒有動。

2026/12/22：最上面加「字怪考卷」的入口（`paper/`）。卡片上的小字會看 `paperV1`（只讀）：寫到一半、有字怪要回來報仇、今天考幾分。

## Use Case

```mermaid
flowchart LR
  Kid[瑄瑄] --> Home[g4 首頁]
  Home --> Paper[字怪考卷]
  Home --> Review[今天的複習]
  Home --> Tower[考卷魔王塔]
  Home --> Mistakes[錯題／寶箱]
  Home --> Subjects[自然／社會／數學／國語／英語]
  Home --> Select[根目錄選擇頁]
```

## 流程圖（相對路徑）

```mermaid
flowchart TD
  G4[g4/index.html] -->|../paper/| P[paper/]
  G4 -->|../review/| R[review/]
  G4 -->|../mistakes/| M[mistakes/]
  G4 -->|../vault/| V[vault/]
  G4 -->|../review-1031/| R31[review-1031/]
  G4 -->|../nature/ 等| S[各科目錄]
  G4 -->|../| Root[選擇頁]
  G4 -->|../review/srs.js + bank.js| LS[(studyReviewV1)]
  P -->|../review/srs.js + bank.js| LS
```

## 類別圖

```mermaid
classDiagram
  class G4Home {
    +SUBJECTS[]
    +renderSubjects()
    +loadTodayReviewPlan()
  }
  class SRS {
    +KEY studyReviewV1
    +load()
    +plan()
  }
  class ReviewBank {
    +REVIEW_BANK
  }
  G4Home --> SRS : script ../review/srs.js
  G4Home --> ReviewBank : script ../review/bank.js
```

## 導覽循環

```mermaid
stateDiagram-v2
  [*] --> G4
  G4 --> Select: 回選擇頁
  G4 --> Review
  Review --> G4: ← 首頁
  G4 --> SubjectIndex
  SubjectIndex --> G4: 回首頁
  SubjectIndex --> Unit
  Unit --> SubjectIndex: ← 科目
```

## 儲存 ER

```mermaid
erDiagram
  G4_HOME ||--|| STUDY_REVIEW_V1 : "SRS.load 讀寫"
  STUDY_REVIEW_V1 {
    string key "studyReviewV1 不變"
  }
  STUDY_BACKUP_AT {
    string key "studyBackupAt 不變"
  }
```

學習紀錄鍵名不改；搬到 `g4/` 後仍讀得到同一 origin 的 localStorage。
