# 國語第一冊第三課 `app.js`

課題：秋千；含部首合字遊戲 `join`（與 C1～C6 並存於生字分頁）。

## 跨課題型

| 代號 | act id | 分頁 | 題數／輪 |
|------|--------|------|----------|
| C1 | `zyPick` | p-char | 7 |
| C2 | `quiz` | p-quiz | +2（ㄢ 音、聲調） |
| C3 | `strokes` | p-char | 6 |
| C4 | `fix` | p-sent | 5 |
| C6 | `fill` | p-word | 5 句 |

`marks()` 的 p-char 另需 `join` 完成。

```mermaid
flowchart LR
  subgraph p-char
    W[寫生字] --> L[listen]
    L --> J[join 合字]
    J --> Z[zyPick]
    Z --> S[strokes]
  end
```

```mermaid
flowchart TD
  start[進入 fix] --> tap[點句子裡錯字]
  tap --> pick[三選一正確字]
  pick --> next{還有輪次?}
  next -->|是| tap
  next -->|否| done[page.finish fix]
```