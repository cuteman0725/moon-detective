# 根目錄選擇頁（`index.html`）

網站入口改為先選孩子，再進各自年級首頁。

## Use Case

```mermaid
flowchart LR
  User[孩子／爸媽] --> Select[根目錄選擇頁]
  Select -->|瑄瑄| G4[g4/ 四年級首頁]
  Select -->|霈霈| G1[g1/ 一年級首頁]
  G4 -->|回選擇頁| Select
  G1 -->|回選擇頁| Select
```

## 流程圖

```mermaid
flowchart TD
  A[打開網站根目錄] --> B{選誰？}
  B -->|瑄瑄 四年級| C[g4/]
  B -->|霈霈 一年級| D[g1/]
  C --> E[今天的複習／各科／錯題]
  D --> F[一年級國語／數學]
```

## 類別圖（頁面職責）

```mermaid
classDiagram
  class RootSelectPage {
    +title 瑄瑄跟霈霈的學習樂園
    +linkXuanxuan g4/
    +linkPeipei g1/
  }
  class Grade4Home {
    +path g4/index.html
    +todayReview
    +subjects
  }
  class Grade1Home {
    +path g1/index.html
    +g1StorageKeys
  }
  RootSelectPage --> Grade4Home : 瑄瑄
  RootSelectPage --> Grade1Home : 霈霈
```

## 導覽循環

```mermaid
stateDiagram-v2
  [*] --> Select
  Select --> G4: 瑄瑄
  Select --> G1: 霈霈
  G4 --> Select: 回選擇頁
  G1 --> Select: 回選擇頁
  G4 --> Subject: 各科／複習
  Subject --> G4: 回首頁
  G1 --> G1Lesson: 單元
  G1Lesson --> G1: 回一年級
```

## 資料庫／儲存（ER）

```mermaid
erDiagram
  DEVICE ||--o{ STUDY_REVIEW_V1 : "四年級 localStorage"
  DEVICE ||--o{ G1_KEYS : "一年級 localStorage g1:*"
  DEVICE ||--o| STUDY_BACKUP_AT : "備份時間"
  STUDY_REVIEW_V1 {
    string key "studyReviewV1"
    object cards
    object set
  }
  G1_KEYS {
    string keyPrefix "g1:"
  }
  STUDY_BACKUP_AT {
    string key "studyBackupAt"
  }
```

選擇頁本身不讀寫學習紀錄；四年級紀錄仍由 `g4/` → `../review/srs.js` 讀 `studyReviewV1`。
