# 第 6 單元 app.js（30 以內的數）

## 遊戲分頁

| id | 說明 |
|---|---|
| `game` | 1～30 連連看 |
| `sort` | 排排看：6 題，每題 3～5 張卡（0～30），由大到小或由小到大 |

```mermaid
sequenceDiagram
  participant 題目
  participant 空格列
  participant 卡池
  題目->>空格列: 顯示 N 格
  卡池->>空格列: 依序點對的數字
  Note over 空格列: 錯則唸出該格應為幾
```