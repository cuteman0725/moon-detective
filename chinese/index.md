# 國語目錄返回連結

`chinese/index.html` 的「🏠 回首頁」改為 `../g4/`，回到四年級首頁，不是根目錄選擇頁。

```mermaid
flowchart LR
  CN[chinese/] -->|href ../g4/| G4[g4/]
  CN -->|單元頁 ../| Unit[各課]
  Unit -->|href ../| CN
```
