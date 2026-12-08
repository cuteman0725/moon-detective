# 國語第一冊第四課 `app.js`

課題：大個子小個子、量詞青蛙跳；含 **C5 標點** 與 **C7 量詞「片」**。

## 跨課題型

| 代號 | act id | 分頁 | 題數／輪 |
|------|--------|------|----------|
| C1 | `zyPick` | p-char | 7 |
| C2 | `quiz` | p-quiz | +2 |
| C3 | `strokes` | p-char | 6 |
| C4 | `fix` | p-sent | 5 |
| C5 | `punc` | p-sent | 6 題（。，？！） |
| C6 | `fill` | p-word | 5 句 |
| C7 | `frog` 資料 | p-frog | `MW.pian`、葉子／餅乾 |

```mermaid
flowchart TB
  MW[MW 量詞表] --> TH[THINGS 青蛙題]
  MW --> Cards[MW_CARDS 說明卡]
  pian[片 pian] --> MW
  pian --> TH
```

```mermaid
usecaseDiagram
  actor 學童
  學童 --> (選句尾標點)
  學童 --> (改錯字)
  學童 --> (選一片葉子)
  (選句尾標點) ..> punc : G1.quiz
  (選一片葉子) ..> frog : 量詞遊戲
```