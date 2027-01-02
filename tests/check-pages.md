# `tests/check-pages.js`

瀏覽器自動檢查：手寫卡須兩筆落筆＋勾易錯點自檢，才能按「寫對了」；看答案後擦掉要能再寫。作答中每 5 題波次畫面會按「繼續第 N 波」。另查預告第一、先來前段、390 標題、語詞同組不緊鄰（目不轉睛／除了……更……／三三兩兩／sunny）、must 對保留、先打怪前段 pick／spot 不連太長、配對最後全對算 ok、記憶樹不顯示「／共 1437」。

```mermaid
flowchart LR
  Keys[spiceKey 同組] --> Sep[與填料混排]
  Sep --> Adj{相鄰兩張同組？}
  Adj -->|否| Pass[通過]
  Adj -->|是| Fail[檢查失敗]
  Sunny[ens／enl／eno sunny] --> SameKey[同一 spiceKey]
  Front[先打怪前段] --> Mix[pick／spot 交錯]
  Drag[中途放錯後全對] --> Ok[res=ok]
  Write[看答案後擦掉] --> Rewrite[seeBtn 再出現]
```

```mermaid
flowchart TD
  W[write 題] --> Ink[在 #cv 模擬兩筆 pointer]
  Ink --> See[按 寫好了看答案]
  See --> Chk[勾 #inkChk]
  Chk --> Ok[按 寫對了]
  Ok --> Next[下一題]
  Next --> Wave{波次畫面？}
  Wave -->|是| Go[按 #waveGo]
  Go --> NextQ[下一題]
  Wave -->|否| NextQ
```

```mermaid
sequenceDiagram
  participant T as check-pages
  participant P as review 頁
  T->>P: pointer 兩筆 on #cv
  T->>P: click #seeBtn
  T->>P: check #inkChk
  T->>P: click #rateBox ok
  P-->>T: .fb.ok
  T->>P: click #nextBtn
  alt 滿 5 題
    T->>P: wait #waveGo enabled
    T->>P: click #waveGo
  end
```

```mermaid
classDiagram
  class CheckReview {
    +passWaveIfAny()
    +writeInkAndCheck()
  }
  class ReviewTest {
    +now() wave|card
    +start(ids)
  }
  CheckReview --> ReviewTest : 使用
```
