# review/bank.js - 複習卡片資料庫

## 檔案說明

此檔案為 moon-detective 學習網站的複習卡片資料庫，儲存所有複習題目的資料。

## 最近更新（2024-12）

補充四年級自然科學與社會科複習卡片共 219 張。

## 資料結構

### 自然科學卡片
使用 `N(unit, id, question, correct_answer, [wrong_options], explanation)` 函數：

```javascript
N('na2', 'rootIn', '下面哪一種水生植物的根「不是」長在土裡？', '大萍', ['蓮', '睡蓮'], '大萍是漂浮性植物...');
```

### 社會科卡片
使用陣列格式：

```javascript
["so5","人口分布很平均，每個地方住的人都差不多多。",["⭕ 對","❌ 錯"],1,"錯！人口分布不平均..."]
```

## 類別圖

```mermaid
classDiagram
    class FlashcardDatabase {
        +Array~NatureCard~ natureCards
        +Array~SocialCard~ socialCards
        +N(unit, id, question, correct, wrong, explanation)
        +SO array
    }
    
    class NatureCard {
        +string id
        +string subject
        +string unit
        +string type
        +string label
        +string question
        +string correct
        +Array~string~ wrong
        +string explanation
    }
    
    class SocialCard {
        +string unit
        +string question
        +Array~string~ options
        +number correctIndex
        +string explanation
    }
    
    class Unit {
        +string code
        +string name
        +boolean later
        +Array~Card~ cards
    }
    
    FlashcardDatabase "1" --> "*" NatureCard : contains
    FlashcardDatabase "1" --> "*" SocialCard : contains
    Unit "1" --> "*" NatureCard : groups
    Unit "1" --> "*" SocialCard : groups
    
    note for NatureCard "使用 N() 函數建立\n例：na2, na3, na4"
    note for SocialCard "使用陣列格式\n例：so5, so6, so7-so12"
```

## 資料流程圖

```mermaid
flowchart TD
    A[開始：讀取補充清單] --> B{確認單元}
    B -->|na2-na4| C[自然科學]
    B -->|so5-so12| D[社會科]
    
    C --> E[使用 N 函數格式]
    D --> F[使用陣列格式]
    
    E --> G[檢查課本內容]
    F --> G
    
    G --> H[撰寫題目]
    H --> I[撰寫解釋]
    I --> J{檢查題型}
    
    J -->|選擇題| K[設定選項與答案]
    J -->|是非題| L[設定對錯]
    
    K --> M[插入 bank.js]
    L --> M
    
    M --> N[提交程式碼]
    N --> O[結束]
    
    style C fill:#e1f5ff
    style D fill:#fff4e1
    style M fill:#e8f5e9
```

## 補充卡片統計（2024-12）

```mermaid
pie title 自然科學補充卡片分布
    "na2 水生動物" : 20
    "na3 物質變化" : 41
    "na4 聲光世界" : 36
```

```mermaid
pie title 社會科補充卡片分布
    "so5 人口" : 13
    "so6 人口變遷" : 14
    "so7 飲食" : 18
    "so8 服飾" : 15
    "so9 語言命名" : 19
    "so10 傳統節慶" : 15
    "so11 現代節日" : 15
    "so12 生命禮俗" : 13
```

## 單元結構

```mermaid
graph TD
    Root[review/bank.js]
    
    Root --> NA[自然科學]
    Root --> SO[社會科]
    
    NA --> NA1[na1 生物生存環境]
    NA --> NA2[na2 水生動物 ⭐新增20張]
    NA --> NA3[na3 物質變化 ⭐新增41張]
    NA --> NA4[na4 聲光世界 ⭐新增36張]
    
    SO --> SO1[so1-so4 已教完]
    SO --> SO5[so5 人口 ⭐新增13張]
    SO --> SO6[so6 人口變遷 ⭐新增14張]
    SO --> SO7[so7 飲食 later ⭐新增18張]
    SO --> SO8[so8 服飾 later ⭐新增15張]
    SO --> SO9[so9 語言命名 later ⭐新增19張]
    SO --> SO10[so10 傳統節慶 later ⭐新增15張]
    SO --> SO11[so11 現代節日 later ⭐新增15張]
    SO --> SO12[so12 生命禮俗 later ⭐新增13張]
    SO --> SO13[so13 探究實作 later]
    
    style NA2 fill:#a8e6cf
    style NA3 fill:#a8e6cf
    style NA4 fill:#a8e6cf
    style SO5 fill:#ffd3b6
    style SO6 fill:#ffd3b6
    style SO7 fill:#ffd3b6
    style SO8 fill:#ffd3b6
    style SO9 fill:#ffd3b6
    style SO10 fill:#ffd3b6
    style SO11 fill:#ffd3b6
    style SO12 fill:#ffd3b6
```

## 題型分布

```mermaid
graph LR
    A[題型] --> B[選擇題 pick]
    A --> C[是非題 判斷]
    A --> D[情境題]
    A --> E[推理題]
    A --> F[找錯題 spot]
    
    B --> B1[3選1]
    B --> B2[課本對照]
    
    C --> C1[對/錯]
    C --> C2[概念澄清]
    
    D --> D1[生活情境]
    D --> D2[應用判斷]
    
    E --> E1[因果關係]
    E --> E2[推論分析]
    
    style B fill:#e3f2fd
    style C fill:#f3e5f5
    style D fill:#fff3e0
    style E fill:#e8f5e9
    style F fill:#fce4ec
```

## 資料庫 ER Model

```mermaid
erDiagram
    FLASHCARD-DATABASE ||--o{ NATURE-CARD : contains
    FLASHCARD-DATABASE ||--o{ SOCIAL-CARD : contains
    UNIT ||--o{ NATURE-CARD : groups
    UNIT ||--o{ SOCIAL-CARD : groups
    
    FLASHCARD-DATABASE {
        string version
        datetime lastUpdate
        int totalCards
    }
    
    NATURE-CARD {
        string id PK
        string subject
        string unit FK
        string type
        string question
        string correct
        array wrong
        string explanation
    }
    
    SOCIAL-CARD {
        string unit FK
        string question
        array options
        int correctIndex
        string explanation
    }
    
    UNIT {
        string code PK
        string name
        string subject
        boolean later
        int cardCount
    }
```

## 開發注意事項

### ✅ 可以做
1. 新增卡片（使用新 ID）
2. 修正明顯錯誤
3. 更新解釋文字

### ❌ 不可做
1. 修改現有卡片 ID
2. 刪除現有卡片
3. 修改 studyReviewV1 或 studyBackupAt
4. 修改 SRS 相關設定
5. 修改 later:true 設定（需配合教學進度）

## 相關檔案

- `review/bank.js` - 卡片資料庫（本檔案說明）
- `review/srs.js` - 間隔重複學習系統
- `docs/learning-design.md` - 學習設計規範
- `moon-sci-soc-buti-list.md` - 補充清單

## 補充紀錄

### 2024-12 - 第一次大規模補充
- **自然科學**：97 張（na2: 20, na3: 41, na4: 36）
- **社會科**：122 張（so5-so12 各單元）
- **總計**：219 張新卡片
- **來源**：依據補充清單和課本內容
- **品質**：所有內容對照課本，無額外延伸
