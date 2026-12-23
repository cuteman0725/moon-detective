# 自動檢查

每個 PR 和每次合併到 `main`，GitHub 會自動跑這裡的七個檢查（設定在 `.github/workflows/check.yml`）。
PR 頁面下方會看到綠色勾勾或紅色叉叉；紅的就先不要合併，點進去看是哪一項。

| 檔案 | 要不要安裝東西 | 檢查什麼 |
|---|---|---|
| `check-files.js` | 不用 | 每個 `.js` 和網頁裡的 `<script>` 語法正確；站內連結、圖片、程式檔都找得到 |
| `check-bank.js` | 不用 | 複習題庫 `review/bank.js`：能執行、id 不重複、選項不重複、答案在選項裡、出題函式跑很多次都正常、`RENAMED` 和魔王塔指到的卡都存在、升級題的字卡拼得出答案 |
| `check-handwriting.js` | 不用 | 手寫批改 `handwriting/`：生字的字形和筆順檔都在；寫對的字不會被判錯；寫成別的字、亂畫不能過；數字和注音也一樣；注音拼成一個音節的時候，少一個音、沒寫聲調、聲調不對、寫成很像的音也不能過；孩子常寫的數字寫法（7 左邊有勾、9 分兩筆寫、1 斜斜的）和好幾位的數字（黏在一起、疊到一點也算）都要認得 |
| `check-paper.js` | 不用 | 字怪考卷 `paper/` 的出題和批改：每一科出很多張，題數、總分、選項都對，要考的字沒有印在同一張考卷上；要寫的字都有字形和筆順檔；寫對會過，空白、亂畫、寫成別的字不會過；同一個字換的句子、短文、排順序、造詞、照樣造句的資料都對得上（答案、選項、句子的號碼、詞庫） |
| `check-paper-play.js` | 要 playwright | 字怪考卷從頭寫到尾：寫字 → 重新整理（字還在）→ 交卷 → 批改 → 訂正 → 成績 → 隔天再打開；沒有程式錯誤、沒有超出畫面、紀錄有存到每日複習；同一張考卷按「跳到分數」和看完，分數和紀錄要一模一樣 |
| `check-g1-paper.js` | 要 playwright | 一年級寫字考卷從頭寫到尾：第一格亂畫不能過 → 一格一格寫 → 批改 → 寫錯的再寫一次 → 合照 → 隔天再打開；每個國字都有注音、只寫 `g1:` 的紀錄、一年級首頁的大牌子上有他寫的字 |
| `check-newday.js` | 要 playwright | 平板沒關網頁、隔天再打開：首頁和複習頁自己換成新的一天；同一天切出去再回來不會亂跳；別的分頁改過紀錄要重新打開；正在寫、正在複習的時候不能打斷 |
| `check-pages.js` | 要 playwright | 用瀏覽器（寬 390）開每一頁：沒有程式錯誤、沒有超出畫面、沒有連到外面；一年級每個國字都有注音、只寫 `g1:` 的紀錄；每日複習照正確答案作答都要判成答對；「其實是用猜的」的紀錄、每一張升級題都拼得出來；首頁每一種開始的選法都只換順序；全家罐在選擇頁看得到、選擇頁只讀不寫；考考爸媽從出題走到成績 |

## 在自己電腦上跑

```bash
node tests/check-files.js
```

```bash
node tests/check-bank.js
```

改到手寫批改（`handwriting/`）的時候：

```bash
node tests/check-handwriting.js
```

改到字怪考卷（`paper/`、`handwriting/`）或題庫的時候：

```bash
node tests/check-paper.js
```

和舊版題庫比（舊卡的 id 不能不見）：

```bash
git show origin/main:review/bank.js > /tmp/old-bank.js
```

```bash
node tests/check-bank.js --base /tmp/old-bank.js
```

瀏覽器的檢查（第一次要先安裝）：

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
node tests/check-pages.js
```

```bash
node tests/check-paper-play.js
```

```bash
node tests/check-g1-paper.js
```

```bash
node tests/check-newday.js
```

只跑一部分：`node tests/check-pages.js review`（只做複習作答）、`node tests/check-pages.js pages g1/`（只開路徑裡有 `g1/` 的頁面）。

## 這些檢查看不出來的事

檢查只能抓「程式壞掉」和「格式不對」。下面這些還是要人看：

- 題目的答案對不對、說明有沒有寫錯（例如部首、圖畫錯）
- 題目有沒有照抄課本或評量
- 有沒有放了人名（檢查程式裡不能列出真實人名，所以抓不到）
- 題目會不會太簡單、和現有的卡重複

`check-pages.js` 的一年級檢查會隨機點按鈕，所以偶爾會在不同次抓到不同的缺注音。抓到的都是真的問題，照訊息去補注音就好。

## 檢查沒過的時候

修內容，不要改檢查程式讓它變綠。如果是檢查本身判斷錯了，在 PR 說明寫清楚為什麼要改檢查。

`review/index.html` 最後面有一行 `window.__reviewTest`，只有網址加 `?selftest` 才會出現，是給 `check-pages.js` 作答用的，不要刪。
