# 題庫檢查（`tests/check-bank.js`）

認得題型 `stepPuzzle`，並檢查遞等式行數、干擾步驟、積木內容。

```mermaid
flowchart TD
  Load[載入 bank.js] --> Type{type 認得?}
  Type -->|stepPuzzle| Make[make 出題]
  Make --> Kind{kind stepPuzzle}
  Kind --> Lines[lines ≥ 3]
  Lines --> Dist[有 distractor 且不在正確行]
  Dist --> Tiles[tiles = lines + 1]
```
