# 國語第一冊第一課 `app.js`

一年級點選式學習頁：生字、語詞、句子、方向遊戲與小測驗；進度由 `G1.page` + `marks()` 寫入 localStorage。

## 跨課題型（C1～C6）

| 代號 | act id | 分頁 | 題數／輪 |
|------|--------|------|----------|
| C1 | `zyPick` | p-char | 7 題／次 |
| C2 | （併入 `quiz`） | p-quiz | +2 題 |
| C3 | `strokes` | p-char | 6 題／次 |
| C4 | `fix` | p-sent | 5 輪 |
| C6 | `fill` | p-word | 5 句 |

## 流程（完成分頁勾選）

```mermaid
flowchart TD
  A[p-char: 生字卡寫過] --> B[listen 聽音選字]
  B --> C[zyPick 看國字選注音]
  C --> D[strokes 幾畫]
  D --> E{p-char done}
  F[p-word: picword] --> G[fill 選詞填空]
  G --> H{p-word done}
  I[p-sent: order] --> J[fix 改錯字]
  J --> K{p-sent done}
```

## 用例（學童）

```mermaid
flowchart LR
  U((學童)) --> UC1[看大字選注音]
  U --> UC2[數筆畫三選一]
  U --> UC3[點錯字再選正確字]
  U --> UC4[點語詞填進句子]
  UC1 --> G1[G1.quiz / fixGame / fillGame]
  UC2 --> G1
  UC3 --> G1
  UC4 --> G1
  G1 --> P[page.finish → marks]
```