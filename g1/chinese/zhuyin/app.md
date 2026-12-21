# `g1/chinese/zhuyin/app.js` 注音修正

「結束」的「束」由錯誤的 `ㄙㄨˋ` 改為 `ㄕㄨˋ`。

```mermaid
flowchart LR
  A["結(ㄐㄧㄝˊ)束(ㄙㄨˋ)"] --> B["結(ㄐㄧㄝˊ)束(ㄕㄨˋ)"]
```

```mermaid
sequenceDiagram
  participant Page as 注音練習頁
  participant Data as PHRASE 資料
  Page->>Data: 讀句子
  Data-->>Page: 結束了（束＝ㄕㄨˋ）
```
