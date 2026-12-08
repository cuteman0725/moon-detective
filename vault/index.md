# 錯題封印寶箱 (vault/index.html)

## 功能說明
「錯題封印寶箱」是一個視覺化成長紀錄頁面，讓孩子看見自己打倒並封印了哪些錯題小怪物，提供成長感與主動回想的視覺化回饋。

## 資料來源（只讀）
- `studyReviewV1`：今天的複習的 SRS 資料
- `mistakesV1`：錯題大挑戰的答題紀錄

## 設計原則
- **不隨機獎勵**：不做抽卡、不扣分或扣愛心
- **不重複發放星星**：星星只由 `srs.js` 計算
- **封印圖鑑風格**：「事後驚喜或成長紀錄」的風格，不是「事先公告做完幾題換獎品」的外在誘因
- **空狀態友善**：還沒有錯題紀錄時給友善引導，不空白、不報錯

## 類別圖

```mermaid
classDiagram
    class VaultPage {
        +studyData: Object
        +mistakesData: Object
        +analyze() AnalysisResult
        +loadMistakes() Object
        +getMistakeStatus(attempts) String
        +getSubjectEmoji(subject) String
        +render()
    }
    
    class AnalysisResult {
        +sealed: Array~SealedItem~
        +monsters: Array~MonsterItem~
    }
    
    class SealedItem {
        +id: String
        +type: String
        +subject: String
        +card: Object
    }
    
    class MonsterItem {
        +id: String
        +type: String
        +subject: String
        +card: Object
    }
    
    class SRSData {
        +cards: Object
        +days: Object
        +set: Object
    }
    
    class MistakesData {
        +v: Number
        +items: Object
    }
    
    VaultPage --> AnalysisResult : produces
    AnalysisResult --> SealedItem : contains
    AnalysisResult --> MonsterItem : contains
    VaultPage --> SRSData : reads
    VaultPage --> MistakesData : reads
```

## 流程圖

```mermaid
flowchart TD
    A[開啟寶箱頁面] --> B[載入 studyReviewV1]
    B --> C[載入 mistakesV1]
    C --> D[分析資料]
    
    D --> E{有任何紀錄？}
    E -->|沒有| F[顯示空狀態引導]
    F --> G[提供前往複習/錯題的按鈕]
    
    E -->|有| H[分析 studyReviewV1]
    H --> I[找出已精熟的卡片<br/>box >= 4 且 res != fail]
    H --> J[找出小怪物<br/>res == fail]
    
    C --> K[分析 mistakesV1]
    K --> L[找出「會了」的題目<br/>連續答對 >= 2 次]
    K --> M[找出「再練一次」的題目<br/>最後一次答錯]
    
    I --> N[合併為已封印清單]
    L --> N
    
    J --> O[合併為小怪物清單]
    M --> O
    
    N --> P[顯示已封印區塊]
    P --> Q[顯示封印數量統計]
    P --> R[顯示封印的卡片圖示]
    
    O --> S[顯示小怪物區塊]
    S --> T[顯示小怪物數量]
    S --> U[顯示小怪物清單]
    S --> V[提供前往複習/錯題的按鈕]
```

## 資料流程圖

```mermaid
flowchart LR
    A[(localStorage<br/>studyReviewV1)] -->|唯讀| B[分析模組]
    C[(localStorage<br/>mistakesV1)] -->|唯讀| B
    
    B --> D{卡片狀態判斷}
    
    D -->|box >= 4<br/>且 res != fail| E[已封印清單]
    D -->|res == fail| F[小怪物清單]
    D -->|連續答對 >= 2| E
    D -->|最後一次答錯| F
    
    E --> G[顯示模組]
    F --> G
    
    G --> H[已封印區塊<br/>⭐ 數量 + 圖示清單]
    G --> I[小怪物區塊<br/>👾 數量 + 清單 + 連結]
    G --> J[空狀態引導<br/>🌟 友善提示 + 連結]
```

## UseCase 圖

```mermaid
flowchart TD
    Actor[瑄瑄<br/>四年級學生]
    
    Actor --> UC1[檢視已封印的錯題]
    Actor --> UC2[檢視還沒封印的小怪物]
    Actor --> UC3[從寶箱前往複習頁]
    Actor --> UC4[從寶箱前往錯題大挑戰]
    
    UC1 --> Detail1[看到封印數量統計]
    UC1 --> Detail2[看到每題的科目圖示]
    UC1 --> Detail3[感受成長的視覺化回饋]
    
    UC2 --> Detail4[看到小怪物數量]
    UC2 --> Detail5[看到小怪物清單]
    UC2 --> Detail6[知道要去哪裡打倒它們]
    
    UC3 --> Action1[點擊「去今天的複習」按鈕]
    UC4 --> Action2[點擊「去錯題大挑戰」按鈕]
```

## 狀態圖

```mermaid
stateDiagram-v2
    [*] --> 載入中
    載入中 --> 分析資料
    
    分析資料 --> 完全空狀態: 沒有任何紀錄
    分析資料 --> 有資料狀態: 有錯題紀錄
    
    完全空狀態 --> 顯示引導訊息
    顯示引導訊息 --> 提供複習連結
    提供複習連結 --> [*]
    
    有資料狀態 --> 計算已封印數量
    有資料狀態 --> 計算小怪物數量
    
    計算已封印數量 --> 顯示已封印區塊: 數量 > 0
    計算已封印數量 --> 隱藏已封印區塊: 數量 = 0
    
    計算小怪物數量 --> 顯示小怪物區塊: 數量 > 0
    計算小怪物數量 --> 隱藏小怪物區塊: 數量 = 0
    
    顯示已封印區塊 --> 渲染完成
    隱藏已封印區塊 --> 渲染完成
    顯示小怪物區塊 --> 渲染完成
    隱藏小怪物區塊 --> 渲染完成
    
    渲染完成 --> [*]
```

## 資料結構 (ER Model)

```mermaid
erDiagram
    VAULT_PAGE ||--o{ SEALED_ITEM : "顯示"
    VAULT_PAGE ||--o{ MONSTER_ITEM : "顯示"
    
    SEALED_ITEM {
        string id PK "卡片ID"
        string type "來源類型(study/mistake)"
        string subject "科目代碼"
        object card "卡片物件(選填)"
    }
    
    MONSTER_ITEM {
        string id PK "卡片ID"
        string type "來源類型(study/mistake)"
        string subject "科目代碼"
        object card "卡片物件(選填)"
    }
    
    SRS_DATA ||--o{ CARD_RECORD : "包含"
    
    CARD_RECORD {
        string id PK "卡片ID"
        int b "盒子編號(1-6)"
        int due "到期日"
        int n "作答次數"
        int ok "答對次數"
        int ng "答錯次數"
        int last "最後作答日"
        string res "最後結果(ok/hard/fail)"
    }
    
    MISTAKES_DATA ||--o{ MISTAKE_ITEM : "包含"
    
    MISTAKE_ITEM {
        string id PK "題目ID"
        array a "作答紀錄[[時間,對錯],...]"
    }
    
    VAULT_PAGE }o--|| SRS_DATA : "唯讀"
    VAULT_PAGE }o--|| MISTAKES_DATA : "唯讀"
```

## 技術細節

### 判斷「已封印」的條件
1. **從 studyReviewV1**：
   - `card.b >= 4`（在4號盒以上）
   - `card.res !== 'fail'`（不是小怪物狀態）

2. **從 mistakesV1**：
   - 連續答對次數 >= 2（從最後一次答題往前數，連續答對的次數）

### 判斷「小怪物」的條件
1. **從 studyReviewV1**：
   - `card.res === 'fail'`（最後一次答錯或想不起來）

2. **從 mistakesV1**：
   - 連續答對次數 = 0（最後一次答錯）

### 科目圖示對應
- `cn`: 📖 (國語)
- `ma`: 🔢 (數學)
- `na`: 🔬 (自然)
- `so`: 🗺️ (社會)
- `en`: 🔤 (英語)
- 其他: ⭐ (預設)

## 整合點
- **四年級首頁 (`g4/index.html`)**：在「今天的複習」區塊外加入寶箱入口連結（根目錄改為瑄瑄／霈霈選擇頁後，入口改掛在 `g4/`）
- **錯題大挑戰 (mistakes/index.html)**：在地圖卡片下方加入寶箱入口連結
- **返回連結**：頁面「← 樂園」改為 `../g4/`，回到四年級首頁而非選擇頁
- **不改動的部分**：
  - `review/srs.js` 保持原樣
  - `studyReviewV1` 資料結構不變
  - `mistakesV1` 資料結構不變
  - 不寫入任何既有的 localStorage key

## 返回導覽

```mermaid
flowchart LR
  Vault[vault/index.html] -->|href ../g4/| G4[g4 四年級首頁]
```

