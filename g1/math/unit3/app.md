# 第 3 單元 app.js（排順序、比多少）

## 方向（DIRS）

左右、前後（橫排 `u3-line`）；**上、下**（直排 `u3-vline`）。

| dir | 數法 |
|---|---|
| `up` | 從上往下數（第 1 個在最上面） |
| `down` | 從下往上數（第 1 個在最下面） |

`whoItem`／`nthItem` 與 `GEN.nth`、小測驗皆會抽到 `up`／`down`。

```mermaid
flowchart TB
  subgraph 橫排
    L[左] --- A1[動物列] --- R[右]
  end
  subgraph 直排
    U[上]
    V[動物直列]
    D[下]
    U --> V --> D
  end
```