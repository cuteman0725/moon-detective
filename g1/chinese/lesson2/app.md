# 國語第一冊第二課 `app.js`

課題：「這是誰的？」生字、語詞、句子與「我的／你的／他的」等遊戲。

## 跨課題型

| 代號 | act id | 分頁 | 題數／輪 |
|------|--------|------|----------|
| C1 | `zyPick` | p-char | 7 |
| C2 | `quiz` | p-quiz | +2（ㄚ 音、第四聲） |
| C3 | `strokes` | p-char | 6 |
| C4 | `fix` | p-sent | 5 |
| C6 | `fill` | p-word | 5 句 |

```mermaid
classDiagram
  class G1Page {
    +finish(id)
    +isDone(id)
    +count(group)
  }
  class Acts {
    listen
    zyPick
    strokes
    fill
    fix
    quiz
  }
  G1Page <-- Acts : marks() 彙整
```

```mermaid
sequenceDiagram
  participant 童 as 學童
  participant Q as G1.quiz
  participant PG as G1.page
  童->>Q: 點選注音/筆畫
  Q->>PG: finish(zyPick/strokes)
  PG->>童: 分頁打勾
```