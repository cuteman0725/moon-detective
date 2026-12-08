# 國語第一冊第六課 `app.js`

課題：小路；破音字「長」在 `zyPick` 以片語情境出題（`ZY_PICK_EXTRA`）。

## 跨課題型

| 代號 | act id | 分頁 | 題數／輪 |
|------|--------|------|----------|
| C1 | `zyPick` | p-char | 6 生字 + 2 長情境 ≈ 8 |
| C2 | `quiz` | p-quiz | +2（向→四聲、句號句） |
| C3 | `strokes` | p-char | 6 |
| C4 | `fix` | p-sent | 5 |
| C6 | `fill` | p-word | 5 句 |

另保留開花小路、`chang` 多音活動。

```mermaid
flowchart TD
  Z6[zyPick 抽字] --> Extra{是「長」?}
  Extra -->|一般字| Q1[大字三注音]
  Extra -->|破音| Q2[顯示片語再選 ㄔㄤˊ/ㄓㄤˇ]
```

```mermaid
classDiagram
  class ZY_PICK_EXTRA {
    char 長
    phrase 情境句
    zy 正確注音
    alts 混淆音
  }
  class zyPickQuiz {
    G1.quiz()
    char + zyOnly
  }
  ZY_PICK_EXTRA ..> zyPickQuiz : concat
```