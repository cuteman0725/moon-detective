# 公里單元（`math/kilometers/index.html`）

拿掉中國用語「千米」，改為台灣國小課本常用的「公里／km」說法。評量重點（1 公里＝1000 公尺、簡記 km／m）不變。

```mermaid
flowchart LR
  Before["「公里」也叫做「千米」"] --> After["「公里」簡記為 km"]
```

```mermaid
classDiagram
  class KilometersPage {
    +bubble 單位說明
    +km 公里
    +m 公尺／米
  }
```

```mermaid
erDiagram
  UNIT ||--o{ ALIAS : has
  UNIT {
    string name
    string symbol
  }
  ALIAS {
    string label
  }
  UNIT ||--|| TW_TERM : uses
  TW_TERM {
    string 公里
    string 公尺
  }
```
