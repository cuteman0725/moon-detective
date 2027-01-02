# 瑄瑄跟霈霈的學習樂園

純靜態互動學習網頁（單一 HTML 檔、無外部相依），以 GitHub Pages 發布。
根目錄先選瑄瑄（四年級）或霈霈（一年級）；四年級各科在 `g4/` 進門。
數學第 7～10 單元和社會第四、五單元的頁面，練習題直接讀 `review/bank.js`，和「今天的複習」用同一套題目。

導覽結構圖：見 [`index.md`](index.md)、[`g4/index.md`](g4/index.md)。

**要改網站（不管是人還是 AI 工具）先看 [`AGENTS.md`](AGENTS.md)**：不放人名、不照抄課本、複習卡 id 不能變、一年級要有注音。
每個 PR 會自動檢查，說明在 [`tests/README.md`](tests/README.md)。

## 結構

```
/                         選擇頁：瑄瑄（四年級）／霈霈（一年級）；下面「給爸媽」一次看兩個孩子今天寫了什麼（程式在 paper/glance.js，只讀紀錄）
/g4/                      四年級首頁（字怪考卷、今天的複習、考卷魔王塔、錯題、各科入口；SUBJECTS 在 g4/index.html）
/g1/                      一年級區（康軒版；國語、數學）。共用元件 g1.js／g1.css，頁面清單 pages.js，說明在 g1/README.md。
                          紀錄一律存在 localStorage 的 g1: 開頭的鍵，和四年級分開。整理筆記在 docs/g1/。
                          g1/math/practice1/、g1/chinese/practice1/ 是「加強練習」：照評量裡容易錯的題型自己出題；
                          首頁的「今天練習這些」會從做過的頁面挑今天該回去練的。
                          g1/paper/ 是「寫字考卷」：每天一張（一天國字、一天算數），寫對的字會站起來；
                          還有數字擂台和三格小漫畫。角色和批改共用 paper/、handwriting/。
                          注音修正流程圖：g1/g1.md、g1/chinese/zhuyin/app.md、g1/chinese/lesson2～6/app.md。
/handwriting/             手寫批改：看孩子在螢幕上寫的字像不像、播教育部的筆順（全部在平板上算，不傳出去）。
                          用在一年級的描寫板（G1.pad）、一年級的寫字考卷、四年級課文頁的描寫板（trace.js）和字怪考卷。說明和資料授權看 handwriting/README.md。
/paper/                   字怪考卷：四年級的「寫考卷」，國語、數學、自然、社會都用手寫，交卷以後紅筆批改、馬上訂正。
                          題目讀 review/bank.js，進度寫回每日複習的紀錄。有月考的短文和造詞、期末考的月曆，也有給爸媽的小卡。說明看 paper/README.md。
/chinese/                 國語（南一版，第 1～12 課、1～6 課總複習、語文天地三・四）
                          第 8～12 課 (2026-11-18 新增)：
                          • 第八課 四季的頭髮（已對照課本）- 13 生字、多音字、疊字詞、時間順序
                          • 第九課 阿白觀察記（已對照課本）- 15 生字、不得不句型、靜態和動態描寫
                          • 第十課 老鼠嫁女兒（已對照課本）- 15 生字、多音字強／哄、既然……就……
                          • 第十一課 豆粥婆婆（已對照課本）- 15 生字、多音字橫、先……接著……最後……
                          • 第十二課 戴斗笠的地藏（已對照課本）- 15 生字、多音字傍、不但沒有……反而……
/english/                 英語（Lesson 1～4、Review 1、Review 2＋Let's Write、Halloween）
/nature/                  自然（在 LESSONS 陣列新增課程）
  moon-detective/         月亮小偵探（第一單元 閃亮的天空・月相）
  moon-phases/            月亮探險隊（第一單元 閃亮的天空・月相）
  matter-changes/         物質變化實驗室（第三單元 物質變變變；小測驗讀 review/bank.js 的 na3 卡片）
  sound-light/            聲光實驗室（第四單元 聲光世界真有趣：4-1 聲音的產生與傳播、4-2 光的直進與反射、4-3 聲音和光的應用；小測驗讀 review/bank.js 的 na4 卡片）
/social/                  社會（翰林版，在 LESSONS 陣列新增課程）
  reading-maps/           地圖探險王（第一單元 第1課 閱讀生活中的地圖）
  map-life/               地圖生活家（第一單元 第2課 善用地圖好生活）
                          tw-shapes.js 是臺灣 22 個縣市的外形，這一頁的拼圖和「今天的複習」的縣市地圖卡共用
  landforms/              地形探險家（第二單元 第1課 高低起伏的地形）
  climate/                氣候觀測站（第二單元 第2課 千變萬化的氣候）
  population/             人口觀察家（第三單元 第1課 家鄉的人口組成）
  population-change/      人口變化偵探（第三單元 第2課 人口變化與發展）
  multicultural/          多元文化博覽會（第四單元 家鄉的多元文化）
  festivals/              節慶禮俗月曆（第五單元 家鄉的節慶與禮俗）
  hometown-stories/       家鄉故事導覽員（探究與實作，課本 p.86～97）
/math/                    數學（康軒版，第 1～10 單元）
  big-numbers/ multiplication/ angles/ division/ kilometers/ triangles/   第 1～6 單元
                          kilometers/ 說明與用語修正圖：math/kilometers/index.md
  decimals/               小數積木工廠（第 7 單元 小數）
  mixed-ops/              算式小館（第 8 單元 整數四則計算）
  step-puzzle/            步驟拼圖破案（第 8 單元：併式遞等式排順序／逐次減項；獨立紀錄 mathStepPuzzleV1）
                          流程圖：math/step-puzzle/index.md
  fractions/              分數烘焙坊（第 9 單元 分數）
  charts/                 統計圖小記者（第 10 單元 統計圖）
/phases/                  舊網址，自動轉到 /nature/moon-phases/
/review/                  今天的複習（國語、數學、自然、社會、英語的間隔＋交錯複習；題庫在 bank.js、排程在 srs.js）
                          pal.js 是孩子自己選的夥伴（樣子、顏色、用努力換的配件），複習頁和 g4/ 首頁都會用到
                          jar.js 是「全家罐」（兩個孩子各自做完一天就加一格），複習頁和根目錄選擇頁都會用到；只讀紀錄
                          newday.js：平板沒關網頁、隔天再打開（或按「上一頁」回來）時，把頁面重新打開；只讀紀錄
                          裡面還有「考卷魔王塔」：照單元卷、隨堂卷的題型自己出題的闖關（考卷本身不放上網站）
                          拖曳／手寫判定流程圖：review/index.md
                          最新更新 (2026-11-10)：新增氣/棄形近字、英語 half past、數學角度題型（量角器、分類、拖曳籃子）
/review-1031/ /mistakes/  考卷錯題複習
/vault/                   錯題封印寶箱（唯讀顯示 studyReviewV1 與 mistakesV1 的精熟與小怪物狀態，視覺化成長紀錄）
/docs/learning-design.md  學習設計說明（給爸媽和 Grok，改網站前先看）
/tests/                   自動檢查（題庫、檔案、用瀏覽器開每一頁）；每個 PR 由 .github/workflows/check.yml 自動跑
/AGENTS.md                給所有 AI 工具的共用規則（CLAUDE.md 只是指過來）
```

所有連結都是相對路徑，可放在任何子路徑下（例如 `/moon-detective/`）。
`.nojekyll` 讓 GitHub Pages 直接提供檔案。
