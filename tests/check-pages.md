# `tests/check-pages.js`

瀏覽器自動檢查：手寫卡須兩筆落筆＋勾易錯點自檢，才能按「寫對了」；作答中每 5 題會出現波次畫面，測試會按「繼續第 N 波」。另查 `spice` 後預告卡仍第一、先來前段集合仍在前面，以及 390 寬標題不被音效開關截斷。另確認「目不轉睛」「除了……更……」相關卡同組，且填料夠時打散後不緊鄰。

```mermaid
flowchart LR
  Keys[spiceKey 同組] --> Sep[與填料混排]
  Sep --> Adj{相鄰兩張同組？}
  Adj -->|否| Pass[通過]
  Adj -->|是| Fail[檢查失敗]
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
