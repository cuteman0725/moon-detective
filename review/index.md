# 複習頁（`review/index.html`）

`review/index.html` 靜態「← 首頁」與完成後程式產生的「← 回首頁」都改為 `../g4/`。不改 `srs.js`／`studyReviewV1` 的排程與星星規則。

## 本次：黏著度高優先（波次＋打怪反擊戰等）

1. **5 題一小波**：主進度固定為當輪原本張數；每 5 題存檔慶祝，再繼續下一波。答錯重考改到收尾「打怪反擊戰」，不拉長分母。
2. **簡化點擊／連對／收服櫃／音效**：答對主按鈕「下一張」；「用猜的」縮成旁側小按鈕；連對 3／5／10 歡呼；收服櫃用新鍵 `studyReviewCatchV1`；站內 Web Audio 音效開關。
3. **輪內打散**：`spiceTheme` 含英語關鍵字／label／「」／手寫語詞／正確答案；同組隔開；**科目輪流**；同科／同題型連 3 盡量拆；跨前／後段再拉開同語詞。plan 若本來有兩張同語詞相關卡（含 must 對），仍會出現兩次，只能隔開。**預告第一**；「先來」前段整段在前（段內 pick／spot 交錯）。反擊戰是重考。不改 `plan`／`bank`／id／`srs.js`。
4. **手寫自檢**：空白不能「寫對了」；看答案後可「擦掉重寫」回到可寫；勾自檢＋至少兩筆才解鎖「寫對了」。
5. **試玩回修**：打倒／收服用語一致；記牢不顯示 1437 總數；答錯不等待；配對以最後全對為準；波次輕量化＋`studyReviewRunV1` 可續作；結算即 `ack` 配件不重複宣告；390 結算標題不孤字斷行。

```mermaid
flowchart TD
  Card[卡片] --> En{英語卡？}
  En -->|是| EnW[w／listen／句子關鍵字]
  En -->|否| Lab{label 有冒號後文字？}
  EnW --> Stem[spiceStem]
  Lab -->|是| Stem
  Lab -->|否| Quote{題目有「」詞？}
  Quote -->|是| Stem
  Quote -->|否| Write{手寫 type=write 且 w≥3 字？}
  Write -->|是| LongW[取最長語詞]
  LongW --> Stem
  Write -->|否| Ans{短答案／opts.ai ≤8字？}
  Ans -->|是| Stem
  Ans -->|否| Fallback[科目+題型+label前8／手寫字]
  Stem --> Key["t:目不轉／t:sunny／t:除了…更…"]
  Key --> Greedy[diversifyByKey 先換科再換語詞／題型]
  Greedy --> Spread[穿插升級題]
  Spread --> Swap[avoidAdjacent 同組／同題型連3／同科連3]
  Swap --> Gaps[maximizeThemeGaps 同組均匀插入]
  Gaps --> Seam[easeThemeSeam 跨段接縫]
  Seam --> Note[做不到：plan 同語詞多張／先來前段全同科]
```

```mermaid
flowchart LR
  Fail[主線答錯] --> BossQ[進 bossQ]
  BossQ --> Rematch[打怪反擊戰]
  Rematch -->|答對| Catch[收服櫃 +1]
  Rematch -->|答對| NoBeat[不增加 st.beat]
  Rematch -->|明天再對| Beat[真正打倒 st.beat]
  Catch --> UI[首頁同時顯示真正打倒與收服次數]
```

```mermaid
erDiagram
  STUDY_REVIEW_V1 ||--o{ CARD_REC : cards
  STUDY_REVIEW_CATCH_V1 {
    int n
    list list
  }
  STUDY_REVIEW_RUN_V1 {
    int d
    int i
    string phase
    list ids
  }
  CARD_REC {
    int b
    string res
    int due
  }
```

```mermaid
flowchart TD
  Start[start 今日佇列] --> Pin{有昨天預告？}
  Pin -->|是| KeepTease[第一張釘住預告卡]
  Pin -->|否| Seg
  KeepTease --> Seg{有先來前段？}
  Seg -->|先打怪／動手／一科| KeepFront[前段整段保留<br/>段內 spiceSegment<br/>pick／spot 交錯]
  Seg -->|照排好的順序| Body[spiceSegment]
  KeepFront --> Seam[跨段接縫拉開同語詞]
  Body --> Seam
  Seam --> Main[主線作答]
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
