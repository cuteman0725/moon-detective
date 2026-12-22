# 複習頁（`review/index.html`）

`review/index.html` 靜態「← 首頁」與完成後程式產生的「← 回首頁」都改為 `../g4/`。不改 `srs.js`／`studyReviewV1` 的排程與星星規則。

## 本次：黏著度高優先（波次＋打怪反擊戰等）

1. **5 題一小波**：主進度固定為當輪原本張數；每 5 題存檔慶祝，再繼續下一波。答錯重考改到收尾「打怪反擊戰」，不拉長分母。
2. **簡化點擊／連對／收服櫃／音效**：答對主按鈕「下一張」；「用猜的」縮成旁側小按鈕；連對 3／5／10 歡呼；收服櫃用新鍵 `studyReviewCatchV1`；站內 Web Audio 音效開關。
3. **輪內打散**：開始前 `spiceQueue` 打散重複語詞／句型，並穿插既有升級題（不改 `plan` 選卡）。步驟拼圖／找錯破案關卡見 PR 可行性說明，本版未擴題。
4. **手寫自檢**：空白仍不能按「寫對了」；看答案後須勾通用易錯點自檢，且至少兩筆，才解鎖「寫對了」。

```mermaid
flowchart TD
  Start[start 今日佇列] --> Spice[spiceQueue 打散／穿插升級題]
  Spice --> Main[主線作答]
  Main --> Ans{答對？}
  Ans -->|否| BossQ[放入 bossQ<br/>SRS 已 grade]
  Ans -->|是| Combo[連對／音效／歡呼]
  BossQ --> WaveChk
  Combo --> WaveChk{滿 5 題且未結束？}
  WaveChk -->|是| Wave[波次慶祝約 2 秒]
  Wave --> Main
  WaveChk -->|否| More{主線還有卡？}
  More -->|是| Main
  More -->|否| HasBoss{bossQ 有怪？}
  HasBoss -->|是| Boss[打怪反擊戰<br/>血條／打中特效]
  Boss --> Finish[完成畫面]
  HasBoss -->|否| Finish
```

```mermaid
flowchart LR
  W[手寫卡 setupPad] --> Ink{hasInk 且 strokes≥2}
  Ink -->|false| Dis[寫對了 disabled]
  See[看答案] --> Chk[勾選易錯點自檢]
  Chk --> Ink2{ink + strokes + checked}
  Ink2 -->|true| En[寫對了可按]
  Ink2 -->|false| Dis
```

```mermaid
classDiagram
  class RunSession {
    +phase main|boss
    +mainTotal int
    +mainDone int
    +waveSize 5
    +bossQ[]
    +boss hp
    +combo int
  }
  class CatchCabinet {
    +key studyReviewCatchV1
    +list[]
    +n int
  }
  class Sfx {
    +key studyReviewSfxV1
    +playOkSound()
  }
  RunSession --> CatchCabinet : 打倒／反擊戰答對
  RunSession --> Sfx : 答對
```

```mermaid
sequenceDiagram
  participant Kid as 孩子
  participant UI as review 頁
  participant SRS as srs.js
  participant Catch as studyReviewCatchV1
  Kid->>UI: 答錯
  UI->>SRS: grade fail（排程不變）
  UI->>UI: bossQ.push（不拉長主進度）
  Kid->>UI: 主線做完
  UI->>Kid: 打怪反擊戰
  Kid->>UI: 答對重考卡
  UI->>Catch: catchMonster
```

```mermaid
erDiagram
  STUDY_REVIEW_V1 ||--o{ CARD_REC : stores
  CATCH_V1 ||--o{ CATCH_ITEM : stores
  SFX_V1 ||--|| SFX_FLAG : stores
  CARD_REC {
    string id
    int b
    int due
    string res
  }
  CATCH_ITEM {
    string id
    int d
    string n
    string s
  }
  SFX_FLAG {
    string on_off
  }
```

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
