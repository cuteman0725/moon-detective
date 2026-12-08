# 國語第一冊第五課 `app.js`

課題：王子與下午茶；部首加一加遊戲保留於其他分頁。

## 跨課題型

| 代號 | act id | 分頁 | 題數／輪 |
|------|--------|------|----------|
| C1 | `zyPick` | p-char | 7 |
| C2 | `quiz` | p-quiz | +2（ㄣ 音、第三聲） |
| C3 | `strokes` | p-char | 6 |
| C4 | `fix` | p-sent | 5 |
| C6 | `fill` | p-word | 5 句 |

```mermaid
stateDiagram-v2
  [*] --> fill_idle
  fill_idle --> fill_pick: 點語詞 chip
  fill_pick --> fill_place: 點句子空格
  fill_place --> fill_idle: 未填完
  fill_place --> [*]: 全對 → finish fill
```

```mermaid
flowchart LR
  CHARS --> zyPick
  CHARS --> strokes
  WORDS --> fill
  SENTS --> fix
```