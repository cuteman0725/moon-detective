/* =====================================================================
   字怪考卷：考卷上的空格，是被「字怪」吃掉的字。孩子把字寫回去，那個字就活起來，變成他的隊員。
   考卷有正面和背面（flip.js）：正面 write → grade（交正面，馬上改、入隊）→ 隊伍翻面 → 背面 write → grade（背面決戰）→ 分數一次揭曉 → fix → end

   隊員＝孩子自己的筆跡（長相在 crew.js、招式在 moves.js）。隊員住在首頁的桌上，會長大：
     等級＝每日複習的盒子（st.cards[id].b 1～6，只讀不改）→ 頭帶、披風、拳套、盔甲、閃電靴、發光皇冠，每一級多兩招
     等級只會往上，寫錯不會把裝備拿走。到期的（快忘記的）隊員在桌上蓋棉被睡覺，今天考卷寫對他就醒過來升級

   一張考卷怎麼玩（phase）
     home   第一次打開先寫一個「小」（hello）：寫對了，自己的筆跡長出手腳，變成隊長（亂畫不會活）。
            之後隊員在桌上走來走去；點一下會念語詞、打開他的名片（第一次和現在的筆跡、出招給你看）
            隔天第一眼是昨天那張真的考卷：寫錯的隊員睡在自己的紅圈裡。換一種問法再寫一次，紅圈一筆變成紅勾、分數往上跳，
            全部叫醒就蓋章、收進考卷夾，再來才是信和今天的考卷（yester.js）。考卷夾留最近 12 張，100 分的釘在牆上（folder.js）
            今天還沒寫考卷的時候，首頁只有一件事、一顆大按鈕（one.js：拆信、接著寫，或推薦的那一張），其他的收在抽屜「我想自己選」
            桌子前面有兩樣東西：先發的三個位子（把喜歡的隊員拖進去，或點位子挑）、我的筆盒（點一枝就換筆，看得到下一枝還差幾個字）
     write  每個格子蹲一隻字怪，每寫一筆擠牠一下。寫好一格：字會偷偷睜開眼睛做個小動作（peek，每次不一樣，不管對錯都會），隊長在下面陪跑；
            寫完一大題，字怪頭目從上面探頭（nosy）。全程不透露對錯
            先發坐在下面陪寫（快忘記的、這張考得到的會蓋著棉被，不洩漏答案），手上的筆跟著手指走，下面的顏色也跟著筆換
            三張星星貼在「我一定會」的題目旁（star.js）：先貼，交卷才知道說中幾題
     grade  交卷決戰：先發先登場。寫對的字站起來，用自己等級的招式把字怪打進瓶子，跑到畫面下面排隊（squad）。
            今天叫醒的隊員第一個衝出去；旁邊的分數條一題一題往上爬，超過「上次的你」那一刻才有反應（yester.js）。
            寫錯的字也會站起來，可是少一隻手、被戴上假鬍子……（kindOf 決定哪裡怪怪的），請孩子幫忙
     fix    去救他們：先當偵探，自己找出「我寫的」和「正確的」差在哪裡（spot.js，每種錯玩法不一樣）→ 蓋起來自己寫（寫一筆，板子上的他就長一筆）→ 補好以後由他親手打扁字怪。
            每一種錯，補的方法和打法都不一樣（CURE）
     teach  隔天一來，打輸的頭目拿著自己寫的爛考卷來求教（teach.js、pupil.js）：孩子拿紅筆圈錯、打勾、寫正確的給他看，他照著孩子的筆跡抄。
            教四次就畢業（20、45、70、100 分），以後決戰會跑出來幫忙打一下。不想教可以直接選科目考試
            錯很多的那天（easy.js）：批改時對的錯的交錯，最後大家一起喊「幫幫我們！」；先救最容易的 3 個，其他人蓋棉被明天再來，想多救一個自己點。
            寫的時候卡住 15 秒，隊長小聲說先跳過，或看第一筆（一張 3 次）。出題會照最近的分數調整，不告訴孩子
     像月考 （read.js、read-data.js）國語小考卷、大考卷輪流多一種大題：短文、排順序、造詞、照樣造句。同一個生字每次回來換一句（lines.js）。
            想安靜地考，打開考卷上面的「像學校那樣考」（quiet.js）：沒有字怪、沒有提示，只有往上數的時鐘
     敷衍   一半以上空白或亂塗、又沒有救回來：Game.lazy() 是 true，頭目沒有走，不演漫畫、不開擂台、不算進大考卷的張數。新的獎勵要先問它
     手感（feel.js、feel.css）：鉛筆有粗細和收筆的尖、沙沙聲跟著筆的快慢；寫好一格字自己動一下、下一格亮起來（看不到才捲，手一碰就停）；點橡皮擦一筆一筆收回去、按住就一筆一筆退；
            按鈕按下去凹、放開彈一下；改錯字可以用手指圈。沒有多存資料。寫到一半的草稿改成停手 0.4 秒才存（flush：離開、交卷、切走以前一定先存）
     （救完以後）合體密碼：最多 4 個字，不看答案再寫一次，寫對一個巨人就長出一隻手或腳；一次全對，收尾變成「完全體」。沒有字可以再寫的日子，隊長考你一個最久沒寫的字（code.js、recall.js）
     （頭目搞鬼）每天的考卷一打開都被當天的頭目動過手腳，用手指弄好才寫；寫完第二大題他再伸手一次；合體巨人用他的東西還他。全部在 prank.js
     punch  擂台（punch.js）：合體以前頭目還站著，寫一個答案就出一拳。數學 10 拳口算（先考今天的弱點），停筆就自動批改；國語是一筆一招（slash.js）：在大格子裡默寫，每寫一筆就是一招；
            五種場地一場換一個，最後一拳是大絕招。沒有倒數、不會輸、可以不打。收尾前的大場面一張考卷只出一種：數學一定是擂台，國語和合體密碼輪流（rota.js）
     master 黑色的考卷（master.js）：最近兩張同一科都 90 分以上、或今天第一次就 90 分以上的孩子，桌上最左邊的位子會多一封捲起來的黑色信，隱藏頭目「遺忘之王」寫的（G.seat）。不會自己打開；其他孩子在首頁看不到他，名冊最下面有一個小黑卷
            5 題都是最可能忘記的、沒有注音。錯一題，他補回一塊盔甲、當場訂正、多一題，錯到第 3 題才算今天打不倒；打贏一次學會一個奧義（共 6 個），以後決戰的最後一擊就用它（換掉原本的拳頭，收尾沒有多一段）。打贏後隔三、四天再來
     end    全員到齊：排成合體巨人打飛字怪頭目（最後一擊用他今天搞鬼的東西；滿分是金色的，再多一個流星）→ 升到 Lv.3 的隊員請孩子親手寫綽號
            （出招時用那個筆跡喊）→ 自己按快門拍團體照、貼進相簿 → 頭目留下一封明天的信、明天誰會醒來升級
     膠囊   （capsule.js）每天第一張寫完、按「回桌上」以後，隊長抱著空膠囊站在土盆旁邊：選一個今天寫對的字，猜過幾天還會不會寫，它就跳進洞裡（3、7、14、30 天）。
            到了那天小芽發光：挖出來，不看答案寫對才打得開，變成刻著自己筆跡的記得石。還埋著的字哪裡都不能露出來，要寫出國字以前先問 Game.buried(隊員、鍵或文字)
     漫畫   （story.js）每天寫完考卷看下一集四格漫畫《考卷下面的祕密》，一季 14 集。主角是隊長和今天考卷上的隊員；第四格空白，孩子自己畫東西、選門、寫咒語，
            明天那一集真的用到。收尾最上面「今天的漫畫」或右下「看第幾集」→ 看完才接晚上的事。首頁右上角是漫畫書，可以翻回去看、再演一次
     考試   （exam.js）首頁便條紙「要考試了嗎？」→ 選科目、日期、範圍 → 首頁變成一座山（還沒練、快好了、準備好了，一天一小批），考卷只考範圍裡的、最容易忘的先考；
            前一天只有 5 題＋寫一張小抄（代替擂台），當天全隊加油、不能寫，考完選表情、把錯的字寫給隊長、放煙火。沒設考試就只有那張便條紙
     晚上   （night.js）按「回桌上」→ 關燈，小偷抓走一個隊員、掉了線索，孩子圈一圈猜是誰 → 隔天拆信揭曉 → 在考卷上寫對，劃斷繩子救他回來 → 7 塊照片拼成大魔王，大決戰
     給爸媽 （tonight.js）收尾下面那條的「隊員名冊」換成一張紙條，首頁左上角也有：爸媽看隔一天還記得哪幾個字、今晚可以做的一件事，一起玩手心寫字、抓錯小老師；孩子自己按進來先看「隔一天還記得」；
            爸媽手寫回一張，隔天一打開由隊長送來；孩子也可以寫一張給爸媽。考試範圍、聲音、清掉紀錄（按住 3 秒、當天可以還原）、印一張真的考卷也在裡面
     紙考卷 （print.js）入口在「給爸媽」那一頁下面和「換個玩法」的櫃子裡：頭目把考卷塞進印表機，印成真的 A4，用鉛筆寫，大人照答案頁改。寫完回來，把紙蓋著，
            隊長從那一張抽 5 題在平板上再寫一次，平板自己改，走平常的決戰和訂正（沒有自己按「對」的地方，也沒有抄在本子上）。抽考寫對的隊員有紙帽、紙盾，合體巨人射紙飛機
   隔很久還記得（evolve.js）：首頁先看到今天誰快忘記、寫對會長出什麼；升到 Lv.3、5、6 有進化畫面；改錯字和選字的對手是戴假鬍子的冒牌字；名冊用月亮記「最久隔幾天還記得」。
     每天的考卷種類不一樣（聽寫、抓錯字、生字簿、小考、大考；直式、應用題、小考）：出題、樣子、寫的時候的玩法都在 kinds.js
   我來出題（maker.js）：首頁第四格點開，自己當出題老師：桌上的紙片拖到白紙上 → 教務處釘 2 題該複習的 → 桌上的 +10、+5 全部貼完剛好 100 分
     → 取名字、蓋章 → 馬上自己考（分數真的照自己配的算，最高分那一題當壓軸），或換家人寫。留最近 6 張，過幾天可以再考同一張
   數學：答案是一條數字龍（一個數字一節身體），算式是他的滑板、單位是他的帽子，三樣都有才完整。
     算錯的時候（dragon.js）：紅筆只圈錯的那一位，龍只掉那一節，其他節還撐著；訂正用直式（vert.js）只重算那一位，
     補好一位就接回一節，全部接好用尾巴打飛字怪（加、減、乘、除打法不同）。答案 3 位或對過 2 天長角，5 位或對過 3 天長翅膀
   數學會算錯，常常是同一隻怪在搞鬼（trap.js，七隻：忘記借位、忘記進位、九九背錯、小數點、單位、少算一步、看錯題目）：批改時當場揪出來、說牠怎麼騙人，
     抓到就換一張海報、蓋章，訂正好自動釘住。牠會站上擂台當跟班，牠那種題目寫對就扣一顆愛心，三顆扣完關進瓶子；又被騙，牠會越獄。下次考卷牠會躲的題目有腳印，全對就是「被你擋掉了」。
     出題多一條規則：數學考卷至少兩題直式，通緝中的那隻至少有一題（Game.first）。
         先射一箭（guess.js）：一張考卷有一題（大考兩題）旁邊有一條數線，先憑感覺把箭射到「大概在這裡」，再認真算。自己寫的和自己射的差很多，隊長會小聲問要不要再看一次；
         批改時靶心落下來，射得準又算對，箭變成火箭把字怪射穿。算錯的計算題，訂正時排出直式，只重算錯的那一位（vert.js）
   應用題（mark.js）：手指在題目上畫螢光筆，數字會跳出彈珠、畫到問句隊長會戴眼鏡念一次、關鍵詞收進寶盒；答對時畫過的字連成閃電打頭目，
          答錯時用孩子自己畫的說明漏了什麼，再看線段圖一步一步想。計算題算錯，訂正排直式只重算錯的那一位（vert.js）。

   換個玩法（modes.js，首頁第四格）：一個櫃子，四盒隨時可以玩的（我來出題、兩個人玩、考大人、印一張）。有事在等的那一盒會先說。
   兩個人玩（duet.js，在「換個玩法」的櫃子裡）：四年級＋一年級、和大人、和隊長，一人一格，寫好筆就滑到對面。可以坐同一邊，也可以坐對面（上半張轉 180 度）。
     字打護甲、數字打肚子，少一個人就打不倒頭目；寫錯了兩個人一人一筆描好、擊掌；最後疊成巨人一起出拳、拍合照貼進相簿。不顯示誰對得多、誰比較快。

   每天一個「咦？」（spice.js）：照這幾天的紀錄決定今天上哪一道（上次錯很多 → 頭目把內褲戴在頭上、發最輕鬆的考卷；連兩次都 90 分以上 → 舉白旗、出難一點的；
     隔 3 天才來 → 歡迎光臨；快忘記的很多 → 整張紙被棉被蓋住……整張表在 spice.js 最上面），頭目穿著它進考卷、進決戰。首頁、考卷、合照藏了 12 件好笑的事（名冊的「發現」每天給一個線索），
     發現過的收在「隊員名冊 → 發現」。月初、換季……桌子上面會吊一塊小板子。演出最多 3 秒，手指點得穿，不會擋住開始寫

   存了什麼（都在 Sheet.store 的 paperV1 裡，不動 st.cards）
     duet                 兩個人玩：{ n 玩過幾次, m 上次玩哪一種, seat 怎麼坐, draft 寫到一半的那張 }。四年級寫的照平常記進每日複習；
                          一年級的隊長、字和筆跡在 duet.b（格式在 duet.js 開頭）。相簿裡 du: 1 的是兩個人的合照
     spice                每天的「咦？」：最近 8 天上了哪一道、發現了哪幾件（欄位看 spice.js 最上面）
     hist、ink、draft     和基本版一樣。draft 多一個 f＝出題時指定要先出的卡（還原同一張考卷要用）
     draft.flip           正面已經改完、背面寫到一半（看 flip.js 開頭）。正面的結果當下就記進每日複習；hist 要整張交完才有
     crew.cap             隊長：{ d 哪天, ink 寫的「小」 }。等級看寫過幾張考卷（capLv）
     crew.team[key]       隊員：{ k, id 卡片, s 科目, ch 字, n 名字, f・col 顏色, kd 'han'|'zy'|'num'|'dig', words 語詞幾個字, w 是應用題（有滑板和帽子）,
                          ink 現在的筆跡, ink0 第一次的筆跡, lv 最高等級, d 入隊, last 最近寫對, t 第一次就寫對幾天, hurt 哪天是救回來的, far 最久隔幾天還寫對 }
     mon.book[key]        字怪瓶：{ 字怪的長相欄位（看 Mon.of）, id 卡片, d 第一次抓到, last 最近打贏, t 第一次就寫對幾天, crown 打贏兩天以上, hurt 是訂正才抓到的 }
     maker                自己出的考卷：list 最多 6 張（題目、配分、名字、每次幾分）、no 出過幾張、fam 考倒大人幾題（用 duel.js 考）（格式寫在 maker.js 開頭）。這種考卷的 draft.k、hist[].k 是 mine
     kinds                考卷的種類、大考、獎狀（看 kinds.js）。draft 多了 k 哪一種、l 題目清單、x 那一種自己的東西；hist 多一個 k
     mon.rev[]            還要再打一次的字怪：{ id, s 科目, as 題型, m 長相, d 哪天寫錯, n 錯幾次, ink 寫錯的筆跡, bi 第幾格 }。隔天出題一定先出；寫對就拿掉
     night                今晚誰來偷字：被抓走的隊員、猜了誰、救回幾個、抓到的大魔王（欄位寫在 night.js 最上面）
     hist[].lz、lk          lz＝這一場頭目贏了（分數很低或一半以上亂塗空白，又還沒救回三個），不算打贏；lk＝還關著幾個、收尾還沒走到（走到收尾就拿掉）。owe.js 用
     hist[].k、no、pin、wd  這張考卷的內容放在哪個鍵、第幾張、哪天釘上牆、哪天叫醒過
     papers               { k: 一張考卷的題目、筆跡、批改、訂正、叫醒 }（格式寫在 folder.js 開頭），最多 12 張，一張約 4～5 KB
     yester               今天叫醒了誰（寫在 yester.js 開頭）。crew.team[key].wk＝哪天被叫醒
     rvp                  { d 哪天, n 那天的複習紀錄裡有幾張是考卷寫的 }（owe.js 記，glance.js 扣掉）
     cls.half、trustLog、trustN  half＝拆信改到一半的那張（{ i 哪個徒弟, d 哪天, n 第幾課, kind, r:[{ r 題目, v 打勾或圈, m 改錯幾次, ok, k 筆跡 }] }，teach.js）；trustLog＝平板看不清楚先相信他的格子、trustN＝道歉過幾次（trust.js）
     cls                  我的學生：{ pu 每個徒弟上過幾課、教過的字, words 你教的字（你的筆跡）, k0, day, next, n }（格式在 pupil.js 開頭）
     pens                 有哪些筆、現在用哪一枝、寫對過幾個新的字（看 pens.js）
     crewbook             綽號 nick、先發 first、相簿 album（欄位看 crewbook.js 最上面）
     punch                連打：{ best 自己最快幾秒（ma、cn）, n 打過幾次, miss 最近錯過的九九 }（punch.js）
     trap                 數學陷阱：want 通緝中的是哪一隻、m 每一隻害過幾次、剩幾顆愛心、關起來沒有（格式寫在 trap.js 開頭）
     （dragon.js 沒有多存資料：對過幾天看 crew.team[key].t）
     mark                 看題目的螢光筆：{ n 畫過幾題, draft 寫到一半畫了哪些字, box 關鍵詞寶盒 }（格式寫在 mark.js 開頭）
     capsule              時光膠囊：還在土裡的 list、記得石 rocks、哪天埋過 d、開過 od、今天可以選的字 cd（欄位看 capsule.js 最上面）
     spot                 找碴偵探：一次就點中幾次、最近錯在哪一種地方、哪張卡下次要放小放大鏡（格式在 spot.js 開頭）
     evo.full             拿過的完全體：{ 0 火焰、1 海浪、2 雷電、3 星星: 哪天最近拿到 }。哪一天是哪一種照日期輪流，不抽獎
     print                印出來的考卷：印到第幾張、還沒改的那幾張（題目和改到哪裡）、誰有紙盔甲（欄位看 print.js 開頭）
     prank                { s 這張考卷的 seed, o 開場弄好了, m 中途伸過手了 }（prank.js）
     story                漫畫看到第幾集、每一集的主角、選了什麼、自己畫的那一格、封面（欄位寫在 story.js 最上面）
     easy                 用過提示才寫對、明天要再考的卡（easy.js）。draft.x.es＝這張用了幾次提示
     star                 貼星星的紀錄（內容看 star.js 開頭）
     master               黑色考卷：打贏幾次、學會的奧義、高手紀錄、打到一半的（內容看 master.js 開頭）
     exam                 考試：on 現在這一次（科目、哪天、範圍、每個字走到哪一層、小抄、家人寫的加油）、wrong 學校考卷上錯的、rest 考完放假那天、past 以前考過的（格式看 exam.js 開頭）
     tonight              給爸媽的紙條：最近 7 天每天學會的、還不熟的、爸媽回的那一張（格式寫在 tonight.js 開頭）
     guess                射箭：好箭累積幾枝（弓會升級）、每張考卷平均離靶心幾步、自己抓到幾次錯（欄位看 guess.js 最上面）
   看得懂（mime.js）：寫錯的那一刻，泡泡裡直接畫哪裡怪（駕 → 架、少 1 筆、聲調掉下來）；抓錯字、貼星星、拼圖第一次遇到，隊長的手先做一次。存在 paperV1 的 mime
   快慢（tempo.js）：等待、動畫、停格都從 Tempo 走；按標題列的「跳到分數」＝ Game.cur.hop，一題一題照樣算、照樣記，只是不演（自己用 setTimeout 計時的外掛，要自己看 cur.hop）；第一題完整、中間連發、最後一題慢動作；點一下跳過眼前這一段（分數、紅圈、隊伍都留在畫面上）。合體最後一擊自己按。
     收尾第一眼：分數、今天最厲害的字、明天、「再來一張」（換一科、換一種，馬上寫）；其他收在下面。沒有多存資料
   字怪的長相在 mon.js（部首＝顏色和特徵、筆畫＝大小），動作在 mon.css。
   ===================================================================== */
(function () {
  'use strict';
  var P = Paper, S = SRS, F = FX, app = document.querySelector('#app'), sh = null, st, cur = null, phase = 'home', store = Sheet.store.load(), today = S.dayNum(), helloPad = null;
  var bag = store.mon = store.mon || { v: 1, book: {}, rev: [] }, crew = store.crew = store.crew || { v: 1, cap: null, team: {} };
  function $(s, r) { return (r || document).querySelector(s); }
  /* ---------- 外掛：一個玩法一個檔案，掛在這些時機（Game.on('時機', 函式)，函式可以回傳 Promise，演完才往下走） ----------
       before  首頁畫好以前          回傳 true＝這次首頁由你演，演完自己呼叫 Game.home()
       plan    首頁要畫以前          { did, half, prev, lead, naps, up, story, hi, small, first } 直接改裡面的東西（誰睡在桌上、紙上寫什麼、隊長說什麼）。同步，不能等
       home    首頁畫好了            { app, did 今天寫過的, naps 在睡的隊員, up 醒著的, lead 今天的頭目, prev 上一張考卷, first 剛有隊長 }（就是 plan 給過的那一個，外掛放進去的東西還在）
       write   考卷畫好了            { sh, cur, half 接著寫的 }
       see     批改、訂正要看這一題以前 { e 那一題 }（考卷有正反面：先翻到那一面）
       side    這一次交的題目都改完了 { later 看不清楚、先放著的 }；回傳 true＝還有下一面，先不算分數（sh.part＝現在這一面的題目，沒有就是整張）
       wrote   停筆（寫好一格）      { q, i, p }（不能說對錯）
       grade   交卷了、還沒改第一題  { foot 下面那條 }
       open    交卷了、第一題開打以前 {}（先發隊員登場）
       face    交卷了，字怪要露臉    { q, ok }（可以把 q.cells[i].m 換成別的長相；evolve.js 用來讓冒牌字從句子裡跳出來）
       keep    存草稿的時候          { draft }
       zoom    手機的放大板打開了    { q, i, box }
       won     一題寫對、演完了      { q, m 隊員, run 連對幾題 }
       lost    一題寫錯、演完了      { q, kd 哪裡錯 }
       fight   這一題要揭曉了（還沒演） { q, r 批改結果 }
       score   要寫分數了            { got }；回傳 true＝分數由你演（自己呼叫 await F.wait(sh.setScore(got))）
       call    要去救寫錯的了        { bad 今天要救的, btn 「去救」按鈕 }（不等你演完）
       enough  今天要救的都救完了    回傳 true＝還要再救一個（先把那一題的 q.rest 拿掉）
       saved   一題訂正好了          { q, u }
       ready   全部訂正好、合體以前  { perfect, bad 訂正過的題目 }
       finale  要合體了              { perfect }；回傳 true＝大場面由你演，不合體了
       king    合體了、還沒出拳      { king 頭目, giant 巨人, fx 整個畫面, boss }
       giant   隊員往上疊、合體以前  { fx 整個畫面, giant, hull 底色, u 單位長度, at 幾毫秒以後喊「合體！」, gold }（不等你演完）
       ko      巨人打中頭目以後、飛走以前  { fx, G 巨人, K 頭目, gold, title(大字), fast }
       payback 合體巨人的最後一擊    { fx 整個畫面, G 巨人, K 頭目, title(字), w(毫秒), gold }；回傳 true＝這一擊由你演（演完頭目會被打飛）
       after   合體以後、收尾以前    { perfect }
       end     收尾畫面畫好了        { loot 那一塊, foot 下面那條 }
       leave   按「回桌上」          演完才回首頁
       roster  名冊畫好了            { page, book }
       card    名片打開了            { o 隊員, p 板子 }
       hand    按了「交卷」、都寫完了  { go 真的交卷 }；回傳 true＝由你決定什麼時候 go()　（還有空格時改成 { p 那塊板子 }，可以加一句話）
       judge   改好一題、還沒演        { q, r }（決戰裡，勾和圈都還沒畫）
     Game.ult({ q, take })  回傳 null＝這一題照平常出招；回傳函式 async (q) ＝用它代替出招（star.js 的必殺技）。take(q2)＝順便打飛還沒改的 q2，寫對了才會成功
     Game.moan(q, r, at, kd)  寫錯的字站起來說的話（題, 批改, 第幾格, 哪裡錯）：回傳字串＝用這一句；回傳空的＝照平常。
                            好幾個外掛都會用：先存 var moan0 = Game.moan，自己不說話的時候回傳 moan0 的（star.js 把「哪裡怪怪的」和「明天先考我」合成一句）
     Game.draw(q, r, at, kd)  寫錯的字站起來的時候，泡泡裡直接畫哪裡怪（mime.js）：回傳 HTML＝用畫的，不說 moan 的話；回傳空的＝照平常說話
     Game.order(題目)、Game.brisk(題)、Game.pick(寫錯的)  批改的順序、這一題寫錯快快帶過、今天先救哪幾個（easy.js；沒有放就照原本的）
     Game.ace()             回傳 true＝合體巨人胸口多一顆星，最後一擊是流星拳
     另外可以自己放上去的（沒放就照原本的）：Game.tomorrow() 收尾「明天」那一塊的 HTML；Game.chief(第幾天) 那天的頭目（BOSS 第幾隻，或自己的頭目物件）；
       Game.first(科目, 清單) 出題以前加上一定要考的卡；Game.gone(隊員) 這個隊員不在桌上；Game.seat() 桌上多放一樣東西 { html, label, tap(元素), hi 隊長的招呼 }
     可以換掉的小零件（有放函式才會用）：
       Game.nick(key) → { i 筆跡, s 樣式 }  這個隊員的名牌（'cap'＝隊長）　Game.yell(隊員, 從哪, 到哪, 快慢) → true  出招時由你喊
       Game.moan(題, 批改, 第幾格, 哪裡錯) → 文字  寫錯的字自己說的話　Game.cure(題) → { t, look, write, mv, end }  這一題怎麼補、用哪一招（格式看 CURE；沒有就照原本的）
       Game.starters() → [隊員]             先發：不在桌上走來走去，合體時不當身體（由 giant 自己放）
     兩個可以換掉的函式：Game.want(科目) → 今天一定要出的卡 [{ id, as }]；Game.evo(q, m) → true＝這次升級由你演，不跳小牌子
     Game.sh、Game.cur、Game.st、Game.today、Game.phase 是現在的狀態；其他常用的函式也掛在 Game 上（看最後面） */
  var Game = window.Game = { hooks: {}, on: function (k, f) { (Game.hooks[k] = Game.hooks[k] || []).push(f); }, run: async function (k, x) { var l = Game.hooks[k] || [], i, me = cur; for (i = 0; i < l.length; i++) { if (await l[i](x || {}) === true) return true; if (me !== cur) return false; } return false; },
    tell: function (k, x) { (Game.hooks[k] || []).forEach(function (f) { f(x); }); return x; } };
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function save() { Sheet.store.save(); }
  function go(s) { phase = s; document.body.setAttribute('data-phase', s); if (s !== 'home') deep(); }
  /* 平板的「上一頁」（瀏覽器按鈕、從邊邊滑）：回到首頁，不要整個離開 */
  var skip = false; function deep() { if (!(history.state && history.state.inn)) history.pushState({ inn: 1 }, ''); }
  function shut() { $$('.pnBg').forEach(function (x) { x.parentNode.removeChild(x); }); document.documentElement.classList.remove('noScroll'); document.body.classList.remove('noScroll'); }
  window.addEventListener('popstate', function () { if (skip) { skip = false; return; } if (phase === 'grade' || stay()) { deep(); return; } shut(); home(); });
  $('#snd').onclick = function () { this.textContent = F.mute(!F.mute()) ? '🔇' : '🔊'; }; $('#snd').textContent = F.mute() ? '🔇' : '🔊';
  $('.bar .home').onclick = function (e) { if (phase === 'home' && !$('.book,.away')) return; e.preventDefault(); if (phase !== 'grade' && !stay()) home(); };
  /* 還有字沒救就要走：先問一次（走了，今天就不會再訂正，漫畫也看不到；那幾題明天的考卷會再考） */
  function stay() {
    if (phase !== 'fix' || !sh || $('.stayP')) return false; var n = todo().length, p; if (!n) return false; n = Math.max(n, stuck()); /* 和首頁說的是同一個數 */ F.snd('huh');
    p = Sheet.panel({ cls: 'stayP', html: '<div class="stayC">' + capSvg({ mood: 'worry', cls: 'still' }) + '</div><h3>還有 ' + n + ' 個' + (cur.s === 'cn' ? '字' : '答案') + '在等你！</h3><p>' + (window.Story && Story.fresh() ? (n > 3 ? '救回 3 個' : '救完他們') + '，馬上演漫畫' + Story.nth() + '！' : '現在救，記得最牢。') /* 第幾集說清楚 */ + '</p><div class="btns"><button type="button" class="no">明天再救</button><button type="button" class="yes">去救他們</button></div>' });
    $('.yes', p.body).onclick = function () { p.close(); var b = $('#fix'); if (b) b.click(); }; $('.no', p.body).onclick = function () { p.close(); shut(); home(); }; return true;
  }
  function bar(t, back) { $('.bar .ttl').textContent = t; $('.bar .home').textContent = back ? '← 首頁' : '← 四年級'; }
  function foot(h) { var f = $('.foot'); if (f) f.remove(); if (h) { f = el('<div class="foot">' + h + '</div>'); document.body.appendChild(f); } return f; }
  function clean() { foot(); $$('.combo,.bub,.nosy,.finale').forEach(function (x) { x.remove(); }); if (helloPad) { helloPad.off(); helloPad = null; } if (sh) { sh.off(); sh = null; } cells = []; app.innerHTML = ''; scrollTo(0, 0); }
  function anim(e, fr, o) { if (!e || F.calm) return Promise.resolve(); var a = e.animate(fr, o); return new Promise(function (r) { a.onfinish = r; setTimeout(r, (o.duration || 0) + (o.delay || 0) + 80); }); }
  function names(l) { return l.slice(0, 3).map(function (m) { return m.n; }).join('、') + (l.length > 3 ? '還有 ' + (l.length - 3) + ' 隻' : ''); }
  function books() { return Object.keys(bag.book).map(function (k) { return bag.book[k]; }); }
  function back(s) { return bag.rev.filter(function (r) { return r.d < today && (!s || r.s === s); }); } // 今天會回來報仇的
  function dayName(d) { var n = today - d; return n === 0 ? '今天' : n === 1 ? '昨天' : n === 2 ? '前天' : n + ' 天前'; }

  /* ---------- 隊員 ---------- */
  function team() { return Object.keys(crew.team).map(function (k) { return crew.team[k]; }); }
  function here() { return team().filter(function (o) { return !(Game.gone && Game.gone(o)); }); } // 在家的隊員
  function box6(id) { var r = st.cards[id]; return r ? Math.max(1, Math.min(6, r.b)) : 1; }
  function capLv() { var n = store.hist.length; return 1 + [1, 3, 6, 10, 15].filter(function (x) { return x <= n; }).length; }
  function capSvg(o) { return Crew.svg(crew.cap ? crew.cap.ink : '', Object.assign({ lv: capLv(), cap: true, col: '#f0532d', seed: 7, nick: tagOf('cap'), hold: window.Pens ? Pens.cur() : '' }, o)); }
  function tagOf(k) { return Game.nick ? Game.nick(k) : null; } // 手寫的名牌（crewbook.js）
  function starters() { return Game.starters ? Game.starters() : []; }
  function spr(o, x) { return Crew.svg(o.ink, Object.assign({ lv: o.lv, col: Mon.color(o), dig: o.kd === 'num' || o.kd === 'dig', words: o.words, hat: o.w && o.lv < 6, board: o.w, patch: o.hurt === today, nick: tagOf(o.k), seed: o.d + o.k.length * 7 + (o.ch || '').charCodeAt(0) % 30, who: o.k /* 膠囊要知道是誰，才畫得出他抱的石頭、他的披風 */ }, x)); }
  function napping(o) { if (Game.buried && Game.buried(o)) return true; /* 還埋在土裡的字，到哪裡都只露注音 */ if (o.wk === today) return false; var r = st.cards[o.id]; return !!(r && r.due <= today && o.last !== today) || bag.rev.some(function (x) { return x.id === o.id && x.d < today; }); }
  /* 棉被上的名牌：只寫注音或「？」，今天要考的字不能先給看 */
  function tag(o) { var c = SRS_CARD(o.id); return o.f === 'num' ? o.ch || '？' : c && c.type === 'write' ? c.zy : '？'; }
  function nap(o, x) { var c = SRS_CARD(o.id); return Crew.nap(tag(o), Object.assign({ col: o.f === 'num' || c && c.type === 'write' ? Mon.color(o) : '#7a69e0', patch: bag.rev.some(function (r) { return r.id === o.id; }), seed: o.k.length * 3 + o.d }, x)); }
  function word(o) { var c = SRS_CARD(o.id), w = c && c.type === 'write' ? c.tx && c.tx.length < 8 ? c.tx : (c.w || [])[0] : o.f !== 'num' && Mon.info((o.ch || '')[0] || '').w[0]; if (w && Game.buried && Game.buried(w)) w = ''; /* 別的隊員的語詞裡，也不要念出還埋著的字 */ return w || o.ch || o.n; }
  function speak(t) { try { if (F.mute() || !window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  /* 寫對了：入隊或升級。first＝交卷時就寫對（不是訂正的） */
  function recruit(q, ink, first) {
    var k = q.m.key, o = crew.team[k], from = o ? o.lv : 0, kd = q.it.boxes[0].k, n = q.it.boxes.filter(function (b) { return b.k === 'han' && !b.isUnit; }).length;
    if (!o) o = crew.team[k] = { k: k, s: q.s || cur.s, ch: q.m.ch, n: q.m.n.replace(/怪$/, ''), f: q.m.f, col: q.m.col, d: today, t: 0, ink0: ink, ink: ink, kd: kd, lv: 1 };
    if (!(kd === 'zy' && o.kd === 'han')) { if (kd !== o.kd) o.ink0 = ink; o.ink = ink; o.kd = kd; o.words = q.it.type === 'fill' && n > 1 ? n : 0; o.w = !!q.it.expr; }
    o.id = q.it.id; if (first) { if (o.last !== today) o.t++; } else o.hurt = today; o.last = today; o.lv = Math.max(o.lv, box6(o.id)); save(); return { o: o, from: from, to: o.lv, fresh: !from };
  }
  var BOSS = [ // 每天換一個頭目（照第幾天來寫考卷輪，不是抽的）。hint：前一天寄來的信長什麼樣子
    { n: '打嗝大王', f: 'mouth', ch: '嗝', cry: '嗝！我的點心！', hint: '信封一直跳，還發出「嗝」的聲音……', mk: 'M20 24l-8 -8M30 18l-2 -11M100 24l8 -8M90 18l2 -11' }, { n: '鼻涕大王', f: 'water', ch: '涕', cry: '哈啾！等我擦一下……', hint: '信封濕濕的，黏黏的……', mk: 'M24 78c0 12 8 12 8 0M42 80c0 18 9 18 9 0M84 79c0 10 7 10 7 0' },
    { n: '臭襪大王', f: 'beast', ch: '臭', cry: '我的襪子掉了！', hint: '信封飄出一陣怪味，像沒洗的襪子……', mk: 'M30 18q-7 -7 0 -13t0 -12M60 16q-7 -7 0 -13t0 -12M90 18q-7 -7 0 -13t0 -12' }, { n: '賴床大王', f: 'earth', ch: '睏', cry: '我還沒睡飽……', hint: '信寄到一半，自己睡著了……', mk: 'M84 10h12l-12 13h12M102 -8h9l-9 10h9' },
    { n: '尖叫大王', f: 'rain', ch: '叫', cry: '啊啊啊啊——', hint: '信封裡面有人在尖叫……', mk: 'M10 30l-10 -5M10 48l-12 0M10 66l-10 5M110 30l10 -5M110 48l12 0M110 66l10 5' }, { n: '貪吃大王', f: 'grain', ch: '', cry: '再給我一個字嘛！', hint: '信封被咬了一個大洞……', mk: '' }, { n: '迷路大王', f: 'walk', ch: '迷', cry: '出口在哪裡？', hint: '信封上的地址改了五次……', mk: 'M24 62l22 0M24 62l22 7M24 70l22 -7M24 74l26 0' }];
  function turn(d) { var n = 0, l = 0; store.hist.forEach(function (h) { if (h.d < d && h.d !== l) { n++; l = h.d; } }); return n % BOSS.length; } // d 那天是第幾個來寫考卷的日子（照這個輪流，隔幾天才來，線索也對得上）
  function chief(d) { var x = Game.chief && Game.chief(d); return x == null ? BOSS[turn(d)] : typeof x === 'number' ? BOSS[x] : x; } // 那天的頭目（外掛可以換）
  function bossAt(b) { var i = BOSS.indexOf(b), o = b.draw ? Object.assign({}, b, { i: b }) : Object.assign(Mon.extra('大', b.f, 16), { n: b.n, belly: b.ch, sz: 1, h: i * 11 + 4, i: b }); return Game.look && i >= 0 ? Game.look(o, i) : o; } // Game.look(長相, 第幾隻)：外掛可以幫頭目換打扮
  function boss(d) { return bossAt(chief(d)); }
  function letter(d, cls) { var b = chief(d); return '<svg class="letter ' + (cls || '') + '" viewBox="-6 -22 132 124" aria-hidden="true"><path d="M8 22H' + (b.mk ? '112V84H8Z' : '78q4 14 16 12q2 14 18 14V84H8Z') + '" fill="#fff6dc" stroke="#2a1b3d" stroke-width="4.5" stroke-linejoin="round"/><path d="M8 24L60 58L' + (b.mk ? '112 24' : '84 42') + '" fill="none" stroke="#2a1b3d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="60" cy="58" r="11" fill="#e8372c" stroke="#2a1b3d" stroke-width="3.5"/><path d="M56 54l8 8M64 54l-8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + (b.mk ? '<path d="' + b.mk + '" fill="none" stroke="' + (b.f === 'water' ? '#39a9dc' : '#c9b8ff') + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</svg>'; }

  /* ---------- 一格一隻字怪 ---------- */
  var cells = []; // 畫面上活著的字怪（眼睛會跟著筆尖）
  function Cell(box, m, o) {
    o = o || {}; this.veil = o.veil; var sk = o.veil || m, b = box.getBoundingClientRect(), w = Math.min(b.width * 1.12, b.height * 1.0), me = this; me.box = box; me.m = m; me.n = 0; me.big = o.big;
    me.el = el('<span class="cm">' + Mon.svg(sk, me.rest = o.rest || ['idle', 'chew', 'smirk', 'idle', 'sleep', 'chew'][sk.h % 6], { band: o.band, crown: o.crown }) + '</span>');
    me.el.style.cssText = '--w:' + w.toFixed(0) + 'px;--dx:' + (-b.width / 2 + 3).toFixed(0) + 'px;--dy:' + (-b.height / 2 + 3).toFixed(0) + 'px;--k:' + ((o.big ? 70 : 38) / w).toFixed(3); box.style.setProperty('--mc', Mon.color(sk)); box.insertBefore(me.el, box.firstChild); cells.push(me); me.set('sit');
  }
  Cell.prototype.set = function (s) {
    if (this.st === s) return; this.st = s; this.el.className = 'cm ' + s; this.box.classList.toggle('nbOk', s === 'hug'); this.box.classList.toggle('hugged', s === 'hug' && phase !== 'write'); /* 寫的時候不要抱住格子，剛寫好的字先讓他看 */
    Mon.mood(this.el, { sit: this.rest, shy: 'scared', hug: 'hug', front: 'chomp', foe: 'chomp', guard: 'smirk' }[s]);
  };
  Cell.prototype.poke = function (n) { // 每寫一筆：擠一下
    this.set('shy'); anim(this.el.firstChild, [{ transform: 'none' }, { transform: 'translate(-5px,-4px) scale(.72,1.16) rotate(-9deg)' }, { transform: 'translate(2px,1px) scale(1.1,.9)' }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); if (n % 2) F.snd('squeak');
  };
  Cell.prototype.show = function (band) { // 交卷了：拿掉面具
    if (!this.veil) return; this.veil = null; this.el.innerHTML = Mon.svg(this.m, 'chomp', { band: band }); this.box.style.setProperty('--mc', Mon.color(this.m)); var a = F.at(this.box); F.burst(a[0], a[1], { n: 6, colors: ['#3b3352', '#6f6786'], spread: 60, ms: 500 });
  };
  Cell.prototype.foe = function () { // 讓開位置給站起來的字：站到比較空的那一邊
    var b = this.box.getBoundingClientRect(), x = Math.max(56, b.width * 0.5 + 14); this.dir = b.left + b.width / 2 + x + 44 > innerWidth ? -1 : 1; this.el.style.setProperty('--fx', this.dir * x + 'px'); this.set('foe');
  };
  Cell.prototype.off = function () { this.box.classList.remove('hugged'); this.el.remove(); cells = cells.filter(function (c) { return c !== this; }, this); };
  var lookAt = 0, eyeAt = null; document.addEventListener('pointermove', look, { passive: true }); document.addEventListener('pointerdown', look, { passive: true });
  function look(e) {
    var t = Date.now(); if (t - lookAt < (phase === 'write' ? 170 : 110) && e.type === 'pointermove') return; /* 寫字的時候眼睛慢一點跟，把力氣留給筆 */ lookAt = t; var l = phase === 'home' ? $$('.cast .who,.wk').map(function (x) { return { el: x }; }) : cells;
    if (phase === 'write' && e.type === 'pointermove' && eyeAt && eyeAt.n === l.length && eyeAt.y === scrollY && t - eyeAt.t < 900) var g = eyeAt.g; /* 寫一筆的時候字怪不會搬家，不用一直量（量一次整張考卷就要重新排版一次） */ else { g = l.map(function (c) { return c.el.getBoundingClientRect(); }); eyeAt = { g: g, n: l.length, y: scrollY, t: t }; } /* 先全部量完再改，不然每一隻都要重新排版 */ l.forEach(function (c, i) { var r = g[i]; if (r.bottom < 0 || r.top > innerHeight) return; var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * 0.45, d = Math.sqrt(x * x + y * y) || 1, k = Math.min(1, d / 60) * 4.5, a = x / d * k, b = y / d * k; if (Math.abs(a - (c.lx || 0)) + Math.abs(b - (c.ly || 0)) < 1.2) return; /* 眼睛幾乎沒動就不用重畫 */ c.lx = a; c.ly = b; c.el.style.setProperty('--lx', a.toFixed(1) + 'px'); c.el.style.setProperty('--ly', b.toFixed(1) + 'px'); });
  }
  /* 字怪說話：泡泡夾在畫面裡面，不會被切掉 */
  function bubble(at, txt, cls) {
    $$('.bub').forEach(function (x) { x.remove(); }); var r = at.getBoundingClientRect(), b = el('<div class="bub ' + (cls || '') + '">' + txt + '</div>'); document.body.appendChild(b);
    var w, h, x, y, up, sb = phase === 'home' && at.classList.contains('wk') && ($$('.o1M,.o1O,.o1B .sub,.story .btn').filter(function (z) { return z.getClientRects().length; })[0] || $('.subs')); /* 現在首頁是一顆大按鈕 */ sb = sb && sb.getBoundingClientRect(); if (sb && !sb.width) sb = null; function fit() { w = b.offsetWidth; h = b.offsetHeight; x = Math.max(14, Math.min(innerWidth - w - 14, r.left + r.width / 2 - w / 2)); y = r.top - h - 14; up = y > 66; if (sb && sb.bottom > y + 4 && sb.right > x && sb.left < x + w) { y = sb.bottom - 4; up = y + h < r.top + r.height * 0.17; } return up; }
    if (!fit() && sb && /<br>/.test(txt)) { b.innerHTML = txt.replace(/<br>/g, ''); b.style.whiteSpace = 'nowrap'; b.style.maxWidth = 'none'; if (b.offsetWidth > innerWidth - 28 || !fit()) { b.innerHTML = txt; b.style.whiteSpace = b.style.maxWidth = ''; fit(); } } /* 隊長的泡泡不要壓到上面的科目按鈕，也不要蓋住下面的筆盒：改成一行放頭上，還是放不下才放下面 */ if (phase === 'home' && at.classList.contains('lead')) up = true; b.style.left = x + 'px'; b.style.top = (up ? Math.max(62, y) : r.bottom + 16) + 'px'; b.classList.toggle('dn', !up); b.style.setProperty('--tx', Math.max(16, Math.min(w - 26, r.left + r.width / 2 - x - 8)) + 'px'); var fl = phase === 'home' && at.closest('.floor'), f0 = fl && fl.getBoundingClientRect().top; if (fl) setTimeout(function () { if (b.isConnected && fl.isConnected) b.style.top = parseFloat(b.style.top) + fl.getBoundingClientRect().top - f0 + 'px'; }, 450); /* 剛打開時字型一載入，桌子會往下移，泡泡跟著移 */ return b;
  }
  function sayAt(e, t, ms) { var b = bubble(e, t); clearTimeout(sayAt.t); sayAt.t = setTimeout(function () { b.remove(); }, ms || 1900); return b; }

  /* ---------- 第一次打開：寫一個「小」，自己的字活起來 ---------- */
  function hello() {
    clean(); go('home'); bar('字怪考卷'); st = S.load(); setTimeout(HW.warm, 300); var tries = 0, done = false;
    app.innerHTML = '<div class="scene hi"><div class="moon"></div><div class="slip"><i class="bt a"></i><i class="bt b"></i><i class="bt c"></i><h2>寫一個「小」</h2><div class="box big han" id="hb"></div><p class="msg" aria-live="polite">寫在格子裡，看看會怎樣</p></div><div class="desk"><div class="floor"></div><div class="plank"></div></div></div>';
    var bx = $('#hb'), msg = $('.msg', app), pad = helloPad = Pad.make(bx, { want: '小', k: 'han', big: true, idle: 650, label: '寫「小」的格子', onStroke: function () { F.snd('write'); msg.textContent = '……'; }, onIdle: check }), wip = 0; if (window.Nib) Nib.rub(bx, pad); /* 開場也有橡皮擦 */ bx.addEventListener('pointerdown', function (e) { if (wip && !done && e.target === pad.cv) { clearTimeout(wip); wip = 0; pad.S = []; pad.draw(); } }, true); /* 上一個不算的還沒收掉就下筆：先收掉，不要吃到新的筆畫 */
    function good(r, n) { return r.v === 'ok' || (r.v === 'almost' || r.v === 'unsure') && !r.poor && n >= 3; }
    function check() {
      if (done) return; var ok = good(pad.check('小'), pad.count()), st = pad.strokes(), n; for (n = 3; !ok && n <= 5 && n < st.length; n++) if (good(HW.check(st.slice(-n), '小'), n)) { ok = true; pad.S = pad.S.slice(-n); pad.draw(); } /* 先亂塗、再寫一個完整的「小」：只看後面那幾筆 */ if (ok) { done = true; alive(); return; }
      if (pad.count() < 3 && !(window.Nib && Nib.look(pad) === 'mess')) { msg.textContent = '好像動了一下……還有幾筆？'; F.shake(bx, 3); return; }
      tries++; F.snd('gulp'); F.shake(bx, 7); msg.textContent = tries > 1 ? '照著灰色的描描看' : '沒有動靜……再寫一次「小」'; bx.classList.toggle('trace', tries > 1); wip = setTimeout(function () { wip = 0; if (!done) pad.clear(); }, 500);
    }
    async function alive() { Tempo.show(true); Tempo.rate(1.3); /* 點一下可以跳過 */
      var ink = pad.save(), K = 100 / Math.max(pad.w, pad.h), fl = $('.floor', app); pad.lock(); bx.classList.remove('trace'); msg.textContent = '咦？'; crew.cap = { d: today, ink: ink }; save();
      function gone() { return !bx.isConnected; }
      F.snd('wake'); F.shake(bx, 5); await F.wait(F.calm ? 60 : 380); if (gone()) return; F.shake(bx, 9); F.snd('squeak'); await F.wait(F.calm ? 60 : 340); if (gone()) return;
      pad.cv.style.visibility = 'hidden'; var h = el('<span class="hero">' + capSvg({ box: [pad.w * K, pad.h * K], mood: 'wow' }) + '</span>'); bx.appendChild(h); F.snd('up'); var a = F.at(bx); F.burst(a[0], a[1], { n: 18, spread: 170 }); msg.textContent = '活起來了！';
      await anim(h, [{ transform: 'scale(1,.7)' }, { transform: 'translateY(-30px) scale(.92,1.14)' }, { transform: 'scale(1.1,.9)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); if (gone()) return; h.innerHTML = capSvg({ box: [pad.w * K, pad.h * K], mood: 'happy', cls: 'wave' }); await F.wait(F.calm ? 200 : 650); if (gone()) return;
      var w = el('<div class="wk capt" style="left:50%;margin-left:-60px">' + capSvg({ mood: 'happy', cls: 'cheer' }) + '</div>'); w.style.visibility = 'hidden'; fl.appendChild(w); var n = el('<div style="height:' + bx.offsetHeight * 0.8 + 'px">' + capSvg({ mood: 'happy' }) + '</div>'); h.remove(); F.snd('boing'); await F.fly(n, bx, w, { ms: 560, arc: 150, scale: 0.5 }); w.style.visibility = ''; F.snd('stamp'); if (gone()) return;
      sayAt(w, '我是你的「小」！', 1700); await F.wait(F.calm ? 500 : 1250); if (gone()) return;
      CROWD.slice(0, 4).forEach(function (c, i) { var m = el('<div class="thief">' + Mon.svg(Mon.extra(c[0], c[1], c[2]), 'smirk') + '</div>'); fl.appendChild(m); m.style.opacity = 0; anim(m, [0, 1, 2, 3, 4, 5, 6].map(function (z) { return { opacity: 1, transform: 'translate(' + (fl.offsetWidth * (1.06 - z * 0.2)).toFixed(0) + 'px,' + (z % 2 ? -16 : 0) + 'px) rotate(' + (z % 2 ? -7 : 5) + 'deg)' }; }), { duration: 1000, delay: i * 190, easing: 'linear' }).then(function () { m.remove(); }); setTimeout(function () { F.snd('squeak'); }, i * 190); });
      await F.wait(F.calm ? 200 : 700); if (gone()) return; w.innerHTML = capSvg({ mood: 'wow' }); sayAt(w, '字怪溜進考卷了，走！', 1700); await F.wait(F.calm ? 900 : 1350); if (gone()) return; home(true);
    }
  }

  /* ---------- 首頁：桌上的隊員、昨晚的事 ---------- */
  var SUB = { cn: '吃掉 12 個字', ma: '吞掉 7 個答案', na: '吞掉 8 個答案', so: '吞掉 8 個答案' };
  var CROWD = [['河', 'water', 8], ['炒', 'fire', 8], ['快', 'heart', 7], ['釘', 'metal', 10], ['糕', 'grain', 16]]; // 首頁的群眾演員：都不是題庫會考的字，才不會洩題
  var homing = 0;
  async function home(first) {
    flush(); /* 剛寫的先存好 */ if (!crew.cap) return hello(); var turn = ++homing; if (Game.hooks.before) { today = S.dayNum(); if (await Game.run('before', { prev: store.hist[store.hist.length - 1], first: first === true }) || turn !== homing) return; }
    clean(); go('home'); if (history.state && history.state.inn) { skip = true; history.back(); } bar('字怪考卷'); st = S.load(); today = S.dayNum(); first = first === true;
    var small = innerWidth < 600, half = half0(), did = store.hist.filter(function (h) { return h.d === today && !h.lz; }), shy = !did.length && store.hist.some(function (h) { return h.d === today; }) /* 今天那張一半以上沒寫：頭目還在 */, rv = back(), all = here().sort(function (a, b) { return b.last - a.last || b.lv - a.lv; }), naps = all.filter(napping), up = all.filter(function (o) { return naps.indexOf(o) < 0; }), sit = starters(), prev = store.hist[store.hist.length - 1];
    var lead = boss(today), cast = rv.slice(0, 3).map(function (r, i) { return { m: hush(r, i), mood: 'angry', band: Math.min(2, r.n) }; });
    if (!did.length) cast.splice(Math.min(2, cast.length), 0, { m: lead, mood: 'smirk', big: true, crown: true }); CROWD.forEach(function (c, i) { if (cast.length < (small || rv.length > 1 ? 4 : 5)) cast[!did.length && i % 2 ? 'push' : 'unshift']({ m: Mon.extra(c[0], c[1], c[2]), mood: did.length ? 'sleep' : ['smirk', 'chew', 'idle', 'chew', 'sleep'][i] }); });
    var subs = ['cn', 'ma', 'na', 'so'].sort(function (a, b) { return !!back(b).length - !!back(a).length; }), wait = naps.length, story, x0;
    if (handed(half)) story = '<h2>考卷交了，還沒看分數！</h2><p>老師改到一半，在等你回來。</p>';
    else if (did.length) story = '<h2>今天打贏了 ' + did.length + ' 場</h2><p>「' + lead.n + '」逃走了。<br>隊員們在桌上休息，明天見！</p>';
    else if (shy) story = '<h2>「' + lead.n + '」還在！</h2><p>上一張有好多格是空的，他說他不怕。<br>把字寫出來，他就輸了！</p>';
    else if (wait) story = '<h2>' + (wait > 1 ? '有幾個隊員還在睡' : '有一個隊員還在睡') + '</h2><p>' + (rv.length ? '「' + lead.n + '」帶著字怪又來了。' : '「' + lead.n + '」趁機溜進考卷。') + '<br>' + (wait > 3 || prev && today - prev.d > 2 ? '不急，今天先叫醒幾個就好。' : '在考卷上寫對，他們就會醒來升級！') + '</p>';
    else story = '<h2>' + (store.hist.length ? '今天來的是' : '帶頭的是') + '「' + lead.n + '」</h2><p>牠們把字吃掉，蹲在空格裡打飽嗝。<br>把字寫回去，那個字就會變成你的隊員！</p>';
    x0 = Game.tell('plan', { did: did, half: half, prev: prev, lead: lead, naps: naps, up: up, story: story, small: small, first: first, hi: first ? '走，把字搶回來！' /* 第一天也只有一顆大按鈕 */ : did.length ? (naps.length ? '還有人在睡，想再寫一張嗎？' : '今天打得好過癮！') : shy ? '再打一次，這次一定贏！' : wait ? '噓……他們還在睡。' : prev && today - prev.d > 2 ? '你來了！大家都在等你。' : prev ? '準備出發！' : '準備好了，走！' }); naps = x0.naps; up = x0.up; story = x0.story;
    app.innerHTML = '<div class="scene"><div class="moon"></div><h1 class="logo" aria-label="字怪考卷">' + '字怪考卷'.split('').map(function (c, i) { return '<span class="t' + i + '">' + (i === 1 ? '<i>' + Mon.svg(Mon.extra('怪', 'eye'), 'chew') + '</i>' : c) + '</span>'; }).join('') + '</h1>'
      + '<div class="cast">' + cast.map(function (x, i) { return '<button type="button" class="who w' + i + (x.big ? ' lead' : '') + '" aria-label="' + x.m.n + '">' + Mon.svg(x.m, x.mood, { band: x.band, crown: x.crown }) + '</button>'; }).join('') + '</div>'
      + '<div class="slip"><i class="bt a"></i><i class="bt b"></i><i class="bt c"></i><div class="story">' + story + '</div>' + (half ? '<button type="button" class="btn big wide" data-go="half">' + (handed(half) ? '看' + P.SUBJ[half.s] + '考卷幾分<small>已經交了，改到一半' : '接著寫' + P.SUBJ[half.s] + '考卷<small>寫到一半，字怪還抱著字不放') + '</small></button>' : '')
      + '<div class="subs">' + subs.map(function (s) { var n = naps.filter(function (o) { return o.s === s; }).length, last = store.hist.filter(function (x) { return x.s === s; }).pop(); return '<button type="button" class="sub s-' + s + (s === 'cn' || s === 'ma' ? '' : ' small') + '" data-s="' + s + '" aria-label="' + P.SUBJ[s] + '"><b>' + P.SUBJ[s] + '</b><small>' + (n && !did.length ? '有隊員在睡覺' : last ? dayName(last.d) + ' ' + (last.now || last.score) + ' 分' : '被' + SUB[s]) + '</small></button>'; }).join('') + '</div></div>'
      + '<div class="desk"><div class="floor"></div><div class="plank"><button type="button" data-go="team"><b>隊員名冊</b><small>' + (team().length ? (team().length + 1) + ' 個隊員' : '只有隊長') + '</small></button><button type="button" data-go="jars"><b>字怪瓶</b><small>' + (books().length ? '抓到 ' + books().length + ' 隻' : '還是空的') + '</small></button></div></div></div>';
    $$('.sub[data-s]', app).forEach(function (b) { b.onclick = function () { F.snd('page'); var k = b.getAttribute('data-s'); start(k, half && half.s === k ? half : null); }; });
    $$('.who', app).forEach(function (b) { b.onclick = function () { F.snd('boing'); anim(b.firstChild, [{ transform: 'none' }, { transform: 'scale(1.2,.7)', offset: 0.2 }, { transform: 'translateY(-34px) scale(.9,1.12)', offset: 0.55 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); if (b.classList.contains('lead')) sayAt(b, '我是' + lead.n + '！<br>字很好吃！', 1700); }; });
    if (half) $('[data-go=half]').onclick = function () { start(half.s, half); };
    $('[data-go=team]').onclick = function () { roster('team'); }; $('[data-go=jars]').onclick = function () { roster('jars'); };
    desk(naps.filter(function (o) { return sit.indexOf(o) < 0; }).slice(0, small ? 2 : 3), up.filter(function (o) { return sit.indexOf(o) < 0; }), small, x0.hi);
    x0.app = app; setTimeout(HW.warm, 500); /* 先把認字用的字形準備好，寫第一個字才不會卡 */ Game.run('home', x0);
  }
  /* 桌上的隊員：每個人站一個位子，會換位子、跳、揮手、兩個人擊掌 */
  function desk(naps, up, small, hi) {
    var fl = $('.floor', app), W = fl.offsetWidth, pt = small && document.body.classList.contains('cpOn') ? 1 : 0, room = small ? 5 - pt : W < 480 ? 5 : W < 620 ? 6 : 7 /* 右邊讓給土盆，少站一個人 */, slots, seat = Game.seat && Game.seat(), l = [{ cap: true }].concat(seat ? [{ nap: true, seat: seat }] : [], naps.map(function (o) { return { o: o, nap: true }; }), up.slice(0, Math.max(2 - pt, room - 1 - naps.length - (seat ? 1 : 0))).map(function (o) { return { o: o }; })), n = Math.max(l.length, small ? 4 : W < 480 ? 5 : 6), stay = !!(Game.capStay && Game.capStay()); /* 隊長抱著空膠囊，站在土盆旁邊不走開 */
    l.forEach(function (x, i) { var wide = x.o && !x.nap && (x.o.kd === 'num' || x.o.words); x.e = el('<button type="button" class="wk' + (x.cap ? ' capt' : x.nap ? ' nap' : wide ? ' wide' : '') + '" aria-label="' + (x.cap ? '隊長小' : x.seat ? x.seat.label : x.nap ? '睡著的隊員' : (x.o.ch && x.o.f !== 'num' ? x.o.ch : x.o.n) + '隊員') + '"></button>'); if (x.o) x.e.setAttribute('data-k', x.o.k); fl.appendChild(x.e); draw(x); x.s = x.cap ? stay ? n - 1 /* 站到最右邊的土盆旁 */ : Math.floor(n / 2) : -1; });
    slots = Array.apply(null, Array(n)).map(function (z, i) { return i; }); l.forEach(function (x) { if (x.s < 0) x.s = slots.filter(function (i) { return !l.some(function (y) { return y.s === i; }); })[0]; });
    function pos(s) { return (W * (s + 0.5) / n).toFixed(0); }
    function draw(x, mood, cls) { var m = mood || 'idle'; x.e.innerHTML = x.cap ? capSvg({ mood: m, cls: cls }) : x.seat ? x.seat.html : x.nap ? nap(x.o) : spr(x.o, { mood: m, cls: cls }); }
    function walk(x, to) { var ms = 260 + Math.abs(to - x.s) * 480, from = pos(x.s); x.s = to; x.busy = Date.now() + ms + 200; draw(x, 'idle', 'walk'); x.e.style.left = pos(to) + 'px'; anim(x.e, [{ left: from + 'px' }, { left: pos(to) + 'px' }], { duration: ms, easing: 'linear' }).then(function () { if (x.e.isConnected) draw(x); }); }
    function hop(x) { anim(x.e.firstChild, [{ transform: 'none' }, { transform: 'scale(1.14,.8)', offset: 0.2 }, { transform: 'translateY(-34px) scale(.94,1.08)', offset: 0.55 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); }
    l.forEach(function (x, i) {
      if (x.e.classList.contains('wide')) { var w0 = x.e.getBoundingClientRect().width, lim = W / n * 1.08; if (w0 > lim) x.e.style.height = Math.max(34, x.e.offsetHeight * lim / w0).toFixed(0) + 'px'; } /* 位數多的（83.32）縮到一個位子寬，不要疊到旁邊的人 */
      x.e.style.left = pos(x.s) + 'px'; anim(x.e, [{ transform: 'translate(-50%,-90px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], { duration: 340, delay: 60 * i, fill: 'backwards', easing: 'cubic-bezier(.3,1.4,.5,1)' });
      x.e.onclick = function () { F.snd('boing'); hop(x); x.busy = Date.now() + 2600; if (x.seat) { x.seat.tap(x.e); return; } if (x.nap) { sayAt(x.e, '呼……今天的考卷寫對，<br>我就醒來！', 2200); return; } if (x.cap) { draw(x, 'happy', 'wave'); sayAt(x.e, '我是隊長「小」！<br>' + capNext(), 2300); speak('小，隊長小'); return; } draw(x, 'happy', 'cheer'); var w = word(x.o); sayAt(x.e, x.o.f === 'num' ? x.o.n + '小隊！' : '「' + w + '」的「' + x.o.ch + '」！', 1500); speak(x.o.f === 'num' ? x.o.n : w); setTimeout(function () { if (x.e.isConnected && !$('.pnBg')) { draw(x); card(x.o); } }, F.calm ? 200 : 900); };
    });
    setTimeout(function () { if (l[0].e.isConnected && !$('.pnBg')) { draw(l[0], 'happy', 'wave'); l[0].busy = Date.now() + 2200; if (hi) sayAt(l[0].e, seat && seat.hi || hi, 2400); setTimeout(function () { if (l[0].e.isConnected) draw(l[0]); }, 2200); } }, F.calm ? 400 : 520 + l.length * 40);
    if (F.calm) return; var turn = 0;
    (function live() {
      if (!fl.isConnected) return; setTimeout(live, 620 + Math.random() * 500); if (document.hidden || $('.pnBg')) return; var a = l.filter(function (x) { return !x.nap && !(x.cap && stay) /* 抱著空膠囊的隊長站著等，不走開 */ && !(x.busy > Date.now()); }); if (!a.length) return; var x = a[Math.floor(Math.random() * a.length)], k = turn++ % 5, near;
      if (k === 1 || k === 3) { // 走到空的位子；滿了就和旁邊的人換位子
        var free = slots.filter(function (i) { return Math.abs(i - x.s) < 4 && !l.some(function (y) { return y.s === i; }); }), to = free[Math.floor(Math.random() * free.length)], y = free.length ? null : a.filter(function (z) { return Math.abs(z.s - x.s) === 1; })[0]; if (y) to = y.s;
        if (to != null) { if (y) walk(y, x.s); walk(x, to); return; }
      }
      if (k === 2) { near = a.filter(function (y) { return Math.abs(y.s - x.s) === 1; })[0]; if (near) { [x, near].forEach(function (y) { y.busy = Date.now() + 1100; draw(y, 'happy', 'cheer'); hop(y); setTimeout(function () { if (y.e.isConnected) draw(y); }, 1000); }); return; } }
      x.busy = Date.now() + 1300; draw(x, k === 4 ? 'happy' : 'idle', 'wave'); if (k === 0) hop(x); setTimeout(function () { if (x.e.isConnected) draw(x); }, 1200);
    })();
  }
  function capNext() { var lv = capLv(), n = store.hist.length, t = [1, 3, 6, 10, 15][lv - 1]; return t ? '再打 ' + (t - n) + ' 場，我就有' + Crew.GEAR[lv + 1].n + '！' : '裝備全滿了！'; }
  /* 出題以前提到昨天的字怪，不能把答案講出來：看注音寫國字只說注音，其他都蒙面 */
  function hush(r, i) { var m = r.m, c = SRS_CARD(r.id); if (m.f === 'num') return Object.assign({}, m, { n: '數字怪', belly: '？' }); return c && c.type === 'write' && m.belly && m.belly !== '？' ? Object.assign({}, m, { n: m.belly + '怪' }) : Mon.mask(m, i || 0); }
  function SRS_CARD(id) { return REVIEW_BANK.cards.filter(function (c) { return c.id === id; })[0]; }
  function veil(q) { return q.it.type === 'zi' || q.it.type === 'yin' || q.m.f === 'num' ? null : Mon.mask(q.m, q.i); } // 長相會洩漏部首的題型：交卷以前都蒙面

  /* ---------- 寫考卷 ---------- */
  var PLAN = { cn: [{ type: 'zi', n: 5, pts: 8 }, { type: 'yin', n: 2, pts: 8 }, { type: 'gai', n: 3, pts: 8 }, { type: 'tian', n: 2, pts: 10 }], ma: [{ type: 'num', n: 5, pts: 10, word: false }, { type: 'sel', n: 3, pts: 10 }, { type: 'num', n: 2, pts: 10, word: true }], na: P.PLAN.na, so: P.PLAN.so /* 一題不超過 10 分 */ /* 應用題在背面，所以放最後一大題 */ };
  function make(s, first, seed, was) { P.first = first; try { return P.build(was || st, s, PLAN[s] || null, today, seed); } finally { P.first = null; } }
  function lack(paper, first) { return first.filter(function (f) { return !paper.items.some(function (x) { return x.id === f.id; }); }).length; } // 說好要出的卡，少了幾張（換個種子再出一次）
  function start(s, half) { shut(); if (!half) today = S.dayNum(); /* 平板沒關網頁、過了一天才按：算今天寫的 */
    clean(); cur = null; st = S.load(); go('write'); bar(P.SUBJ[s] + '考卷', true);
    var seed = half ? half.seed : Math.floor(Math.random() * 1e9) + 1, first = half ? half.f || [] : back(s).map(function (r) { return { id: r.id, as: r.as }; }), paper; if (!half && Game.first) first = Game.first(s, first);
    if (!half && Game.want) first = Game.want(s).filter(function (x) { return !first.some(function (y) { return y.id === x.id; }); }).concat(first);
    /* 今天發哪一種考卷，由 kinds.js 決定（沒有就是原來的小考卷） */ var kd = Game.paper && Game.paper({ s: s, half: half, first: first, seed: seed, st: st, today: today, plan: PLAN[s] }); if (kd && kd.half) half = kd.half;
    var old = half && half.flip ? Object.assign({}, st, { cards: Object.assign({}, st.cards, half.flip.undo) }) : st; /* 正面已經改完、記進每日複習了，要用改以前的進度才會出同一張考卷 */
    if (kd) paper = kd.paper; else paper = make(s, first, seed, old); for (var n = 0; !kd && !half && n < 8 && lack(paper, first); n++) { var sd = seed + 7919 * (n + 1), p2 = make(s, first, sd); if (lack(p2, first) < lack(paper, first)) { paper = p2; seed = sd; } } P.loadStd(P.charsOf(paper)); if (kd) { seed = kd.seed; bar(kd.title, true); }
    cur = { s: s, seed: seed, f: first, kind: kd && kd.k, list: kd && kd.list, x: half && half.x || {}, got: [], healed: [], joined: [], moves: [], acts: 0, nosy: 0 };
    sh = Sheet.make(app, paper, Object.assign({ sub: s === 'cn' ? '字怪把字吃掉了，把字寫回去！' : '字怪把答案吞掉了，把答案寫回去！', idle: 850 /* 停筆就快一點回應 */, onTouch: touch, onWrite: wrote, onIdle: hold, onWipe: wipe, onZoom: zoomed, onWork: worked, onChange: function () { left(); soon(); } }, kd && kd.sheet)); // 每一種考卷的抬頭和排法
    if (half) sh.restore(half.w);
    sh.q.forEach(function (q) { var r = bag.rev.filter(function (x) { return x.id === q.it.id && x.d < today; })[0]; q.rev = r; q.cells = q.pads.map(function (p, i) { var m = Mon.of(q.it, i), v; q.m = q.m || m; v = veil(q); return new Cell(p.el, m, { veil: v, band: r ? Math.min(2, r.n) : 0, rest: r ? 'angry' : i ? ['chew', 'idle', 'smirk', 'sleep'][(q.i + i) % 4] : '' }); }); });
    dress(); deck(); sync(); left(); var c0 = cur, rn = Game.run('write', { sh: sh, cur: cur, half: half });
    if (cur.x.hd) { var shy = function () { if (cur !== c0 || phase !== 'write') return; if ($('.foot')) $('.foot').style.visibility = 'hidden'; bar('考卷交了', true); sh.lock(); }; shy(); rn.then(shy); /* 外掛後來才放上去的也要鎖 */ setTimeout(function () { if (cur !== c0 || phase !== 'write') return; shut(); grade(); }, 650); } /* 上次交了、還沒改完：不能再寫，直接改 */
  }
  /* 寫考卷時下面那一條；正面、背面各畫一次 */
  function deck() {
    foot('<span class="fcap">' + capSvg() + '</span><div class="trk">' + sh.q.map(function () { return '<i></i>'; }).join('') + '</div><span id="left"><b></b><small></small></span><button type="button" class="btn big" id="hand">交卷決戰</button>'); $('#hand').onclick = hand;
  }
  /* 考卷的佈置：被咬掉的邊、便利貼 */
  function dress() {
    ['a', 'b', 'c'].forEach(function (k) { sh.el.appendChild(el('<i class="bt ' + k + '"></i>')); });
    var rv = sh.q.filter(function (q) { return q.rev; }), host = $('.t-yin .items', sh.el), k = store.hist.length;
    var t = rv.length ? '<b>叫醒隊員</b>貼著 OK 繃的那 ' + rv.length + ' 格寫對，睡著的隊員就會醒來。' : k % 3 === 0 ? '<b>隊長的話</b>寫好的字會偷偷睜開眼睛。誰會站起來？交卷才知道。' : k % 3 === 1 ? '<b>怪的長相</b>有祕密：看牠的部首！蒙面的那幾隻，交卷才看得到臉。' : '<b>隊長的話</b>寫完檢查一次，每一筆都在，他們才站得穩。';
    var note = el('<div class="note"><span>' + t + '</span></div>'); if (host) host.appendChild(note); else if (rv.length || k < 3) $('.head', sh.el).insertAdjacentElement('afterend', note);
  }
  /* 寫到一半的那一張：今天的才算；已經交了、只是還沒改完的，過幾天回來也還在 */
  function half0() { var h = store.draft; return h && (h.d === S.dayNum() || h.x && h.x.hd && S.dayNum() - h.d < 8) ? h : null; } function handed(h) { return !!(h && h.x && h.x.hd); }
  function keep() { store.draft = Object.assign({ d: today, s: cur.s, seed: cur.seed, f: cur.f, w: sh.dump(), k: cur.kind, l: cur.list, x: cur.x }, cur.keep /* 正面改好的結果 */); /* k 哪一種、l 題目清單、x 外掛自己的（看過注音的題目、描的字、畫的圖） */ Game.tell('keep', { draft: store.draft }); /* 用 tell：每一個外掛都要在存進去以前輪到 */ save(); }
  /* 寫字的時候不要每一筆都存一次（存整張考卷很花力氣，筆會跟不上）；停手 0.4 秒再存，離開、切走以前一定先存 */
  var soonT = 0; function soon() { clearTimeout(soonT); soonT = setTimeout(flush, 400); } function flush() { if (!soonT) return; clearTimeout(soonT); soonT = 0; if (phase === 'write' && sh && cur) keep(); }
  window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
  function part() { return sh.part || sh.q; } /* 現在這一面的題目 */
  /* 半個字、亂塗的不算寫好（nib.js 的 settle）。寫好的字先安靜讓他看，等他開始寫下一格，眼睛和手腳才長出來；一整排寫完的，等 1.7 秒 */
  var last1 = null, seen1 = null;
  function wake1(p) { var t = seen1; seen1 = p ? { p: p, q: p.q } : null; if (t && t.p !== p && t.p.el.isConnected && window.Nib && t.q && Nib.leave(t.q, t.q.pads.indexOf(t.p), t.p)) hold(t.q, t.q.pads.indexOf(t.p), t.p); }
  function rise(busy) { var t = last1; if (!t) return; last1 = null; clearTimeout(t.t); if (!sh || sh.locked || phase !== 'write' || !t.p.el.isConnected || t.p.empty() || t.p.nbNo) return; if (Game.stretch) Game.stretch([t.p.el, t.q.zb]); if (!row(t.q, busy)) peek(t.q, t.i, t.p); }
  function touch(q, i, p) { if (!seen1 || seen1.p !== p) wake1(p); if (last1 && last1.p === p) { clearTimeout(last1.t); last1 = null; } else rise(true); nopeek(q, i); [q.cells[i], q.zc].forEach(function (c) { if (c) c.set('shy'); }); if (!p.held && p.count() <= 1) F.snd('wake'); p.held = false; }
  function wrote(q, i, p) { if (window.Nib) Nib.busy(q, i, p); if (q.cells) [q.cells[i], q.zc].forEach(function (c, k) { if (c) c.poke(k ? 0 : p.count()); }); }
  function hold(q, i, p) {
    if (p.empty() || sh.locked) return; if (window.Nib && !Nib.settle(q, i, p)) { tile(q); left(); return; } /* 還沒寫完、亂塗：不扛走、不減題數、不捲 */ var again = p.held; [q.cells[i], q.zc].forEach(function (c) { if (c) c.set('hug'); }); F.snd('hug'); tile(q); left(); p.held = true; if (again) return; rise(true); var all = sh.q.every(function (x) { return x.sec !== q.sec || !x.pads.some(function (z) { return z.empty() || z.nbNo; }); }) || !sh.blank().length; last1 = { q: q, i: i, p: p, t: all ? setTimeout(rise, 1700 - (sh.o.idle || 800) + 700) : 0 }; cheer(); Game.run('wrote', { q: q, i: i, p: p });
  }
  /* 寫好的字偷偷睜開眼睛，做一個小動作。蓋在上面、碰得穿，手一碰就不見；不管寫對寫錯都一樣 */
  function peek(q, i, p, ms) {
    nopeek(q, i); var K = 100 / Math.max(p.w, p.h), act = cur.acts++; [p.el, q.zb].forEach(function (b) { if (!b || !b.isConnected) return; var e = el(Crew.eyes(p.strokes(), [p.w * K, p.h * K], act)); b.appendChild(e); setTimeout(function () { anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).then(function () { e.remove(); }); }, ms || 1300); }); if (act % 6 === 2) F.snd('squeak');
  }
  function nopeek(q, i) { [q.pads[i] && q.pads[i].el, q.zb].forEach(function (b) { if (b) $$('.peek', b).forEach(function (x) { x.remove(); }); }); }
  /* 隊長在下面陪跑：只數寫了幾格，不說對錯 */
  function cheer(txt, act) {
    var c = $('.fcap'), n = sh.blank().length, all = part().length, k = all - n, t = $('#left small'); if (!c) return; var A = [['wave', 'happy'], ['walk', 'idle'], ['cheer', 'happy'], ['', 'fierce'], ['cheer', 'wow'], ['walk', 'happy']][cur.acts % 6], own = n ? [] : bares(), line = txt || (own.length ? sums(own) + '也要寫喔！' : n === 0 ? '大家都就定位了！' : n === 1 ? '剩最後一題！' : k === Math.ceil(all / 2) ? '一半了，衝！' : ['好，下一個！', '他剛剛偷看你', '字怪在發抖', '越寫越順！', '又占一格', '看我的倒立！'][cur.acts % 6]);
    if (act) A = act; c.innerHTML = capSvg({ mood: A[1], cls: A[0], board: A[2] }); anim(c.firstChild, line.indexOf('倒立') >= 0 ? [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(180deg)', offset: 0.3 }, { transform: 'translateY(-14px) rotate(180deg)', offset: 0.8 }, { transform: 'rotate(360deg)' }] : [{ transform: 'none' }, { transform: 'translateY(-14px) scale(.94,1.08)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: line.indexOf('倒立') >= 0 ? 1100 : 420 }); if (t) t.textContent = line; clearTimeout(cheer.t); cheer.t = setTimeout(function () { var x = $('.fcap'); if (x) x.innerHTML = capSvg(); if (t) t.textContent = ''; }, 1700);
  }
  /* 有框框的題目，答案寫了、直式（算式）還沒寫：沒寫要扣分，所以不算寫完。lacks 看得仔細（亂塗、只抄一個數不算），bares 只看是不是空的，每一筆都可以問 */
  function lacks(q) { return !!q.work && (q.it.expr ? q.work.empty() : !!window.Kinds && Kinds.need(q) && !Vert.shown(q)); }
  function bares() { return part().filter(function (q) { return q.work && q.work.empty() && (q.it.expr || window.Kinds && Kinds.need(q)); }); }
  function sums(l) { return l.some(function (q) { return q.it.expr; }) ? '算式' : '直式'; }
  function whole(q) { var l = sh.q.filter(function (x) { return x.sec === q.sec; }); return l.some(function (x) { return x.pads.some(function (p) { return p.empty() || p.nbNo || window.Nib && p.nbV !== 'ok'; /* 最後一格才剛落筆，還沒寫好 */ }); }) || l.some(lacks) ? null : l; } // 這一大題都寫好了嗎
  function stamp(s) { var h = $('h2', s.el); if (h && !$('.fin', h)) { h.appendChild(el('<i class="fin">寫完了</i>')); anim($('.fin', h), [{ transform: 'rotate(-6deg) scale(2.2)', opacity: 0 }, { transform: 'rotate(-6deg) scale(.92)', opacity: 1 }, { transform: 'rotate(-6deg) scale(1)' }], { duration: 260 }); } }
  var workT = 0;
  function worked(q) {
    clearTimeout(workT); workT = setTimeout(function () { /* 先寫答案、後來才補直式：寫好了才蓋章。安靜地蓋，不要嚇到還在算的人 */ if (!sh || sh.locked || phase !== 'write' || !q.el.isConnected || q.it.expr && q.work.count() < 5) return; var s = sh.paper.secs[q.sec]; if (!s.full && whole(q)) { s.full = true; stamp(s); } }, 1600);
    if (!q.it.expr || q.boarded || !sh || sh.locked) return; q.boarded = true; cur.acts++; F.snd('boing'); cheer('算式＝他的滑板！', ['walk', 'happy', true]); } // 應用題開始寫算式
  /* 寫完一大題：整排的字一起睜開眼睛、字怪嚇一跳、頭目從上面探頭（只看有沒有寫完，不看對錯） */
  function row(q, busy) { /* busy＝他已經在寫下一格了，頭目不要探頭 */
    var s = sh.paper.secs[q.sec], l = s.full ? null : whole(q); if (!l) return false; s.full = true; F.snd('boing');
    l.forEach(function (x, k) { x.cells.forEach(function (c, i) { setTimeout(function () { if (!c.el.isConnected || !sh || sh.locked) return; cur.acts = 1; peek(x, i, x.pads[i], 1500); c.set('shy'); anim(c.el.firstChild, [{ transform: 'none' }, { transform: 'scale(1.2,.7)', offset: 0.2 }, { transform: 'translateY(-26px) scale(.86,1.16) rotate(8deg)', offset: 0.5 }, { transform: 'scale(1.1,.86)', offset: 0.8 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); F.snd('squeak'); setTimeout(function () { if (sh && !sh.locked && c.st === 'shy') c.set('hug'); }, 900); }, F.calm ? 0 : k * 90); }); });
    stamp(s);
    cheer(sh.blank().length || bares().length ? '這一排到齊！' : '大家都就定位了！', ['cheer', 'happy']); if (!busy) nosy(); return true;
  }
  /* 字怪頭目從標題列後面探頭：每寫完一大題，臉色越來越難看 */
  function nosy() {
    var done = !sh.blank().length && !bares().length; if (Game.nosy && Game.nosy(done)) return; /* 這次由 cage.js 演 */ var k = done ? 3 : Math.min(2, cur.nosy++), b = el('<div class="nosy"><span>' + ['我的點心怎麼少了一排？', '喂！不要再寫了！', '等一下，我還沒吃飽……', '完了，寫滿了……<br>先別交卷！'][k] + '</span><i>' + Mon.svg(boss(today), ['idle', 'angry', 'chew', 'scared'][k], { crown: true }) + '</i></div>'); $$('.nosy').forEach(function (x) { x.remove(); }); document.body.appendChild(b); setTimeout(function () { b.classList.add('bye'); setTimeout(function () { b.remove(); }, 260); }, 2300);
  }
  function wipe(q, i) { if (!q.cells) return; if (window.Nib) Nib.reset(q, i, q.pads[i]); nopeek(q, i); [q.cells[i], q.zc].forEach(function (c) { if (c) { c.set('sit'); anim(c.el.firstChild, [{ transform: 'translateY(-14px) scale(.9,1.1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 280 }); } }); tile(q); }
  function zoomed(q, i, box) { sh.q.forEach(function (x) { if (x.zc) { x.zc.off(); x.zc = null; } x.zb = null; }); var c = q.cells[i]; q.zb = box; q.zc = new Cell(box, c.m, { big: true, veil: c.veil, rest: c.rest, band: q.rev ? Math.min(2, q.rev.n) : 0 }); if (!q.pads[i].empty()) q.zc.set(q.pads[i].nbNo ? 'shy' : 'hug'); Game.run('zoom', { q: q, i: i, box: box }); /* 放大寫打開了（聽寫要念、注音要藏起來） */ }
  function sync() { part().forEach(function (q) { q.pads.forEach(function (p, i) { q.cells[i].set(p.empty() ? 'sit' : !p.nbNo ? 'hug' : p.nbV === 'mess' && q.cells[i].st === 'nbYarn' ? 'nbYarn' : 'shy'); }); tile(q); }); }
  function tile(q) { var t = $$('.trk i')[q.i], on = sh.done(q); if (!t) return; if (t.className !== (on ? 'on' : 'off') || on) t.innerHTML = on ? Pad.svg(q.pads[0].save(), { width: 6.5 }) : Mon.svg(veil(q) || q.m, 'idle', { still: true, belly: '' }); if (on && t.className !== 'on') F.bump(t, 1.4); t.className = on ? 'on' : 'off'; }
  function left() { var n = sh.blank().length, e = $('#left b'); if (!e) return; var own = n ? [] : bares(), nt = n ? '還有 ' + n + ' 題' : own.length ? own.length + ' 題沒寫' + sums(own) : '都寫回去了！'; if (e.textContent === nt) return; /* 題數沒變就不要動，不然每一筆都重新排版 */ e.textContent = nt; $('#hand').classList.toggle('ready', !n && !own.length); }
  function hand() {
    flush(); if (window.Nib) Nib.all(); sync(); left(); var b = sh.blank(), yarn = b.filter(function (q) { return q.pads.some(function (p) { return p.nbV === 'mess' && p.nbNo; }); }).length, few = b.filter(function (q) { return !q.pads.some(function (p) { return p.nbV === 'mess' && p.nbNo; }) && window.Nib && Nib.bad(q); }).length, ex = part().filter(lacks), vt = ex.filter(function (q) { return !q.it.expr; }), wd = !vt.length ? '算式' : vt.length < ex.length ? '算式或直式' : '直式' /* 有方格的都要寫直式；亂塗、只抄一個數不算 */, fog = vt.some(function (q) { return !q.work.empty(); }), all = b.concat(ex.filter(function (q) { return b.indexOf(q) < 0; })); /* 星星還沒貼完，頭目先激他一句（star.js），再交卷 */ if (!all.length) { Game.run('hand', { go: grade }).then(function (t) { if (t !== true && phase === 'write') grade(); }); return; }
    var p = Sheet.panel({ cls: 'nbHand', html: '<div class="face">' + Mon.svg(veil(all[0]) || all[0].m, 'sleep') + '</div><h3>' + (b.length ? '還有 ' + b.length + ' 題沒寫好' : '等一下，有 ' + ex.length + ' 題還沒寫' + wd) + '</h3><p>' + (b.length ? /* 先請他回去試，不要說不會寫也沒關係 */ (!yarn && !few ? '回去寫寫看，寫了才有分數。' : [b.length - yarn - few ? b.length - yarn - few + ' 題空著' : '', yarn ? yarn + ' 題變成毛線球' : '', few ? few + ' 題只寫了一半' : ''].filter(Boolean).join('、') + '。') + (window.Easy && cur.x && (!cur.x.es || cur.x.es.n < 3) && $('.fcap') ? '<br>卡住了？點下面的隊長，他幫你起頭。' : '') : '') + (ex.length ? (b.length ? '<br>還有 ' + ex.length + ' 題沒寫' + wd + '，' : '') + wd + '也有分數喔，寫了才拿得到。' + (fog ? '<br>直式要上下對齊，寫成一行的不算。' : '') : '') + '</p><div class="btns"><button type="button" class="no">' + (b.length ? '再試一格' : '回去寫') + '</button><button type="button" class="yes">就這樣交</button></div>' });
    Game.run('hand', { p: p }); $('.no', p.body).onclick = function () { p.close(); if (b.length && window.Nib) return Nib.here(b[0]); all[0].el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }; $('.yes', p.body).onclick = function () { p.close(); grade(); };
  }

  /* ---------- 交卷決戰 ---------- */
  async function grade() { if (phase === 'grade') return; /* 連點兩下交卷，不要改兩次 */
    cur.x.hd = 1; keep(); /* 交了就是交了：先記下來。改到一半關掉，回來直接接著改（start 看到 hd） */ go('grade'); bar(cur.face || '決戰！'); /* cur.face＝改哪一面 */ cur.hop = false; sh.lock(); $$('.zoomer').forEach(function (z) { z.remove(); }); $$('.nosy,.peek').forEach(function (x) { x.remove(); }); document.documentElement.classList.remove('noScroll');
    var f = foot('<span class="potWrap"><span class="jar pot"><i class="cork"></i><i class="glass none"></i></span><b id="caught">0</b></span><div class="squad" style="--col:' + Math.ceil(sh.q.length / 2) + '">' + sh.q.map(function () { return '<i class="sl"></i>'; }).join('') + '</div><span class="rt"></span>'), L = part(), got = cur.sum || 0, i, q, r, run = 0, later = cur.later = cur.later || []; f.classList.add('fight'); cur.fast = false; cur.n = cur.n || 0; cur.pot = $('.pot', f);
    sh.q.forEach(function (q) { if (q.mem) seat($$('.squad .sl')[q.i], q.mem); }); $('#caught').textContent = cur.n; /* 背面決戰時，正面入隊的已經在排隊 */
    F.snd('page'); Tempo.show(true); Tempo.hop(cur.skip || '跳到分數'); /* 標題列的按鈕：按了就直接看分數（正面是「直接翻面」） */ Tempo.rate(2.1); /* 登場快一點 */ await F.wait(120); await Game.run('grade', { foot: f }); await Game.run('open', {});
    /* 必殺技順便打飛旁邊的字怪：寫對的才會被打飛，分數、入隊都照算 */
    var jobs = []; function take(x) { if (x.swept || x.el.classList.contains('marked')) return false; var r = sh.judge(x); if (r.v !== 'ok') return false; x.swept = true; log(x, r); got += r.pts; run++; jobs.push(win(x, r, run, function () { return Promise.resolve(); })); return true; }
    if (Game.order) L = Game.order(L); /* 錯很多的時候，對的和錯的交錯 */
    var end1 = null, wins = 0, falls = 0; for (i = L.length - 1; i > 1 && !end1; i--) if (sh.judge(L[i]).v === 'ok') end1 = L[i]; /* 最後一個寫對的，慢動作 */
    for (i = 0; i < L.length; i++) {
      q = L[i]; /* 已經被星星題的必殺技一起打飛了 */ if (q.swept) continue; r = sh.judge(q); r.boxes.forEach(function (x, n) { if (x.v === 'other' && q.it.boxes[n].k === 'han') P.diff(q.pads[n], q.it.boxes[n].want, x); }); cur.beat = r.v !== 'ok' ? 0 : !wins ? 1 : q === end1 ? 3 : 2; Tempo.beat(); Tempo.rate(cur.beat === 1 ? 1.3 : cur.beat === 3 ? 1.35 : Math.min(1.9, 1.4 + wins * 0.07)); if (r.v === 'ok') wins++; /* 第一題完整、中間越來越快、最後一題慢下來 */ await see(q.el);
      if (r.v === 'unsure' || r.v === 'almost') { if (r.boxes.some(function (b) { return b.poor || b.mess; })) r = sh.sure(q, false); else { sh.mark(q, r); later.push(q); await pace(300); continue; } } // 看不清楚的先放著，不要打斷決戰
      await fight(q, r);
    }
    cur.sum = got; if (await Game.run('side', { later: later }) === true) return; /* 正面改完先翻面，不算分數 */
    for (i = 0; i < later.length; i++) { // 全部打完，才請孩子把看不清楚的再寫一次
      q = later[i]; Tempo.show(false); cur.beat = 2; await see(q.el); cur.fast = false; r = await Sheet.redo(sh, q, { title: '<div class="face tall">' + Crew.svg(q.pads[0].save(), { mood: 'worry', dig: q.it.boxes[0].k === 'num' }) + '</div>' }); sync1(q); Tempo.show(true); if (cur.hop) Tempo.jump(); else Tempo.hop('跳到分數'); Tempo.rate(1.3); await F.wait(80); await fight(q, r);
    }
    async function fight(q, r) { log(q, r); await Game.run('fight', { q: q, r: r }); /* 星星題先停一拍 */ await Game.run('judge', { q: q, r: r }); if (r.v === 'ok') { run++; await win(q, r, run, Game.ult && Game.ult({ q: q, take: take })); await Promise.all(jobs); jobs = []; Tempo.rate(Math.max(2, Tempo.rate())); /* 進化、超過上次的你，都快一點 */ await Game.run('won', { q: q, m: q.mem, run: run }); } else { run = 0; await lose(q, r); Tempo.rate(Math.max(1.8, Tempo.rate())); await Game.run('lost', { q: q, kd: q.kd }); } got += r.pts; }
    Tempo.land(); $$('.combo,.bub').forEach(function (x) { x.remove(); });
    if (window.Read) got += await Read.grade(); /* 短文、造詞那幾大題 */ if (!sh) return; /* 改到一半離開了 */ S.save(st); cur.score = got; store.draft = null; store.hist.push({ d: today, s: cur.s, score: got, n: sh.q.length, bad: sh.q.filter(function (q) { return q.res.v !== 'ok'; }).map(function (q) { return q.it.id; }) }); lz(); if (S.paper && sh.q.filter(blot).length * 2 < sh.q.length) S.paper(st, today); /* 認真寫完一張，今天就算有來（連續天數） */ if (window.Folder) Folder.now(); /* 考卷先收好，現在離開也回得來 */ save();
    Tempo.last(false); Tempo.beat(); Tempo.rate(1.6); await Tempo.scroll(0, 260); if (!await Game.run('score', { got: got })) { await F.wait(sh.setScore(got) * 0.8); await Tempo.hit(2); F.snd('stamp'); F.shake($('.score', sh.el), 7); if (got <= 60 && todo().length && $('.scoreBox', sh.el)) { $('.scoreBox', sh.el).appendChild(el('<span class="nbCan">還有 <b>' + todo().length + '</b> 題<br>可以救回來</span>')); await F.wait(700); } } star(); /* 雙圈畫在考卷上就好，不停下來等；最厲害的字收尾再看 */ cur.perfect = !todo().length && got >= 100; /* 全對，可是看過注音、沒寫直式會少幾分，不能說滿分 */ result();
  }
  function pace(ms) { return F.wait(ms * (cur.fast ? 0.35 : cur.k || 1)); } /* cur.k＝這一面改快一點 */
  /* 捲到這一題（已經看得到就不捲，節奏才快） */
  async function see(e) { await Game.run('see', { e: e }); if (cur && cur.hop && phase === 'grade') return; /* 跳到分數：考卷不要一直捲 */ var t0 = cur && cur.top || 130; /* 先翻到那一面；背面決戰時，頭目黏在上面，題目要讓開 */ var r = e.getBoundingClientRect(), f = $('.foot'), h = (f ? f.offsetHeight : 90) + 24; if (r.top > t0 && r.bottom < innerHeight - h) return; await Tempo.scroll(scrollY + r.top - Math.max(t0 + 10, (innerHeight - h - r.height) * 0.36), 300); /* 真的捲到了才打 */ }
  function log(q, r) {
    var bi = r.v === 'ok' ? 0 : q.bad || 0, ink = q.pads[bi] ? q.pads[bi].save() : '', ok = r.v === 'ok', k = q.it.boxes[0].k, L = cur.x.lg = cur.x.lg || {}, w = L[q.i], c0 = w ? w[0] && { b: w[0], last: w[1] } : st.cards[q.it.id]; /* lg：改過、記過的題目（改以前在幾號盒、哪一天寫的）。改到一半關掉再回來，不會記兩次 */ q.gap = c0 && c0.last ? today - c0.last : 0; q.b0 = c0 ? c0.b : 0; q.was = (store.ink[q.it.id] || []).filter(function (x) { return x[0] < today; }).pop() || null; if (!w) { L[q.i] = c0 ? [c0.b, c0.last] : [0]; P.record(st, q.it, ok ? 'ok' : r.v === 'part' ? 'hard' : 'fail', r.self, today); save(); } if (k === 'han') Sheet.store.addInk(q.it.id, today, ink);
    if (ok) return; var o = bag.rev.filter(function (x) { return x.id === q.it.id; })[0]; if (!o) bag.rev.push(o = { id: q.it.id, s: cur.s, n: 0 }); o.m = q.m; o.as = q.it.type; if (o.d !== today) o.n++; o.d = today; o.ink = ink; o.bi = bi;
  }
  /* 記進圖鑑。first＝交卷時第一次就寫對。回傳 'new' 新抓到、'crown' 馴服、'again' 又抓到 */
  function capture(q, ink, first) {
    var o = bag.book[q.m.key], out = 'again'; if (!o) { o = bag.book[q.m.key] = Object.assign({}, q.m, { id: q.it.id, s: cur.s, d: today, t: 0, hurt: !first }); out = 'new'; }
    if (first && o.last !== today) { if (o.d < today && !o.crown) { o.crown = today; out = 'crown'; } o.t++; } if (first && o.f === 'num') { o.n = q.m.n; o.ch = q.m.ch; }
    o.last = today; o.ink = ink; o.k = q.it.boxes[0].k; delete o.belly; if (out !== 'again' || !cur.got.some(function (g) { return g.key === o.key; })) cur.got.push(o); return out;
  }
  function combo(n) { var c = $('.combo'); if (n < 2) { if (c) c.remove(); return; } if (!c) document.body.appendChild(c = el('<div class="combo"><b></b><span>連擊</span></div>')); $('b', c).textContent = n; c.style.setProperty('--s', Math.min(1.5, 0.9 + n * 0.055)); anim(c, [{ transform: 'rotate(-8deg) scale(1.7)' }, { transform: 'rotate(-8deg) scale(.92)' }, { transform: 'rotate(-8deg) scale(1)' }], { duration: 240 }); }
  /* 在格子裡站起來的字 */
  function stand(p, o) { var K = 100 / Math.max(p.w, p.h), h = el('<span class="hero">' + (p.empty() ? Crew.ghost(Object.assign({ box: [p.w * K, p.h * K] }, o)) : Crew.svg(p.strokes(), Object.assign({ box: [p.w * K, p.h * K], pen: p.pen }, o))) + '</span>'); p.el.appendChild(h); p.cv.style.visibility = 'hidden'; return h; }
  function look1(q, i) { var k = q.it.boxes[i].k; return { col: Mon.color(q.m), dig: k === 'num' || k === 'dig', seed: q.i * 5 }; }
  var BITS = { water: '💧', rain: '💧', fire: '🔥', wood: '🍂', grass: '🍀', grain: '🌾', heart: '💗', beast: '🐾', eye: '✨', metal: '✨', star: '⭐', girl: '🌸' }; // 部首不一樣，打中噴出來的東西不一樣
  /* u＝用必殺技代替平常的招式 */
  async function win(q, r, run, u) {
    var i0 = q.it.boxes.map(function (b, i) { return b.isUnit || b.twin ? null : q.pads[i]; }) /* twin＝同一個字寫兩格（生字簿），隊員只要一個 */, ink = Crew.join(i0), num = q.it.boxes[0].k === 'num' || q.it.boxes[0].k === 'dig', how = capture(q, q.pads[0].save(), true), m = recruit(q, ink, true), bt = u ? 1 : cur.beat || 2, k = cur.fast ? 0.42 : bt === 1 ? 0.95 : bt === 3 ? 1.35 : Math.max(0.62, 0.86 - run * 0.05) * (cur.k || 1), /* 快慢看第幾題 */ cl = q.cells.slice(); cur.joined.push(m); q.mem = m.o; /* 不用等他跑到隊伍裡，才知道是誰 */ if (F.calm) k = 0.5; if (bt === 3 && !cur.fast) Tempo.last(true); await Game.run('face', { q: q, ok: true });
    cl.forEach(function (c) { c.show(q.rev ? 1 : 0); c.foe(); });
    var hs = cl.map(function (c, i) { return stand(q.pads[i], Object.assign(look1(q, i), { lv: m.to, mood: 'fierce', hat: !i && !!q.it.unit, board: !i && !!q.it.expr })); }); F.snd('wake');
    hs.forEach(function (h) { anim(h, [{ transform: 'scale(1,.8)' }, { transform: 'translateY(-12px) scale(.94,1.12)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: 230 * k, easing: 'ease-out' }); }); await F.wait(200 * k);
    var mv = Moves.pick(m.to, { num: num, board: !!q.it.expr, last: cur.moves, seed: q.m.h, pen: q.pads[0].pen, fake: !!cl[0].m.fake }), yell = !!Game.yell && Game.yell(m.o, hs[0], cl[0].el, k), res = u ? (await u(q), { out: 'up' }) : (await Promise.all(hs.map(function (h, i) { return Moves.run(mv, h, cl[i].el, { k: k, txt: q.it.boxes[i].want }); })))[0], a = F.at(cl[0].el); if (!u) cur.moves.push(mv);
    // 打中
    F.snd('hit'); if (bt === 3) F.snd('big'); F.combo(run - 1); cl.forEach(function (c) { Mon.mood(c.el, 'hit'); }); await Tempo.hit(bt === 3 ? 3 : bt === 1 ? 2 : 1); /* 聲音、震動、停格同一瞬間，停完才噴、才飛 */ if (bt === 3) { Tempo.last(false); F.shake(sh.el, 12); k = 0.8; } sh.mark(q, r); combo(run); if (run > 3 && bt < 3) F.shake(sh.el, Math.min(9, 2 + run * 0.6)); F.burst(a[0], a[1], { n: Math.min(16, 7 + run), colors: [Mon.color(q.m), '#ffd23e', '#fff'], spread: 70 + run * 5 }); if (BITS[q.m.f]) F.burst(a[0], a[1], { n: 5, emoji: BITS[q.m.f], spread: 80, size: 10 }); if (!yell) if (!u) shoutName(Moves.LIST[mv].n, F.at(q.pads[0].el), q.pads[0].h);
    cl.forEach(function (c) { Mon.mood(c.el, 'hit'); var s = c.el.firstChild; if (res.out === 'zap') { s.style.filter = 'grayscale(1) brightness(.45)'; F.shake(c.el, 7); } anim(s, res.out === 'flat' ? [{ transform: 'none' }, { transform: 'scale(1.4,.28)' }, { transform: 'scale(1.3,.36)' }] : res.out === 'up' ? [{ transform: 'none' }, { transform: 'translateY(-46px) scale(.9,1.2) rotate(24deg)' }] : [{ transform: 'none' }, { transform: 'scale(.86,1.12) rotate(18deg)' }], { duration: 150 * k, fill: 'forwards' }); });
    hs.forEach(function (h, i) { Moves.rest(h, 260 * k).then(function () { if (!h.isConnected) return; if (!i) join(q, m.o, h, k).then(function () { if ((m.to > m.from || q.rev) && phase === 'grade' && !(Game.evo && Game.evo(q, m))) lvUp(q, m, q.rev ? (m.o.wk === today ? '記住了！' : '醒過來了！') : m.fresh ? '入隊！' : '升級！', k, why1(q, m)); }); h.remove(); q.pads[i].cv.style.visibility = ''; }); });
    if (q.rev) { cur.healed.push({ m: q.m, old: q.rev.ink, now: q.pads[q.rev.bi || 0].save(), d: q.rev.d, k: q.it.boxes[0].k }); bag.rev = bag.rev.filter(function (x) { return x.id !== q.it.id; }); }
    await F.wait((res.out === 'flat' ? 90 : 40) * k);
    cl.forEach(function (c, i) { var n = el('<div style="width:' + (c.box.offsetHeight * 0.8) + 'px;' + (res.out === 'zap' ? 'filter:grayscale(1) brightness(.5)' : '') + '">' + Mon.svg(c.m, res.out === 'flat' ? 'flat' : 'hit', { still: true, band: q.rev ? 1 : 0 }) + '</div>'), from = F.at(c.el); c.off(); F.fly(n, from, cur.pot, { ms: res.out === 'up' ? 680 : 540, arc: { up: 420, flat: 50, spin: 200, zap: 110 }[res.out] || 190, scale: 0.42, spin: res.out === 'flat' ? 0 : (i % 2 ? -1 : 1) * 680, ease: 'linear' }).then(function () { if (i || phase !== 'grade') return; cur.n++; $('#caught').textContent = cur.n; $('.glass', cur.pot).innerHTML = Mon.svg(c.m, 'hit', { still: true, belly: '' }); F.bump(cur.pot, 1.25); }); });
    await F.wait((bt === 3 ? 420 : bt === 1 ? 260 : q.rev ? 200 : 90) * k); /* 他邊跑去排隊，下一題邊開打 */
  }
  /* 招式名：喊在格子上面 */
  function shoutName(t, a, h) { var e = el('<b class="mvn">' + t + '</b>'); F.layer().appendChild(e); e.style.left = Math.max(70, Math.min(innerWidth - 70, a[0])) + 'px'; e.style.top = Math.max(76, a[1] - h * 0.5 - 34) + 'px'; anim(e, [{ transform: 'translate(-50%,-50%) rotate(-5deg) scale(2)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-5deg) scale(1)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-50%) rotate(-5deg) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-80%) rotate(-5deg)', opacity: 0 }], { duration: 760 }).then(function () { e.remove(); }); if (F.calm) setTimeout(function () { e.remove(); }, 500); }
  /* 升級：字跑到下面排好隊以後，才在他頭上跳出等級、新的裝備，還有一句「為什麼是這一級」。不蓋住考卷 */
  function why1(q, m) { return q.rev ? dayName(q.rev.d) + '寫錯，今天會了' : q.gap > 1 ? '隔 ' + q.gap + ' 天還記得' : q.gap === 1 ? '昨天寫過，今天還記得' : m.fresh ? '第一次就寫對' : ''; }
  function lvUp(q, m, t, k, why) {
    var g = '', i, s = $$('.squad .sl')[q.i], b = (s || q.pads[0].el).getBoundingClientRect(), f = $('.foot'); $$('.lvup').forEach(function (x) { x.remove(); }); for (i = Math.max(m.from + 1, m.to - 2); i <= m.to; i++) g += Crew.GEAR[i].svg; var e = el('<div class="lvup"><span>' + t + (m.to > m.from ? ' Lv.' + m.to : '') + (why ? '<small>' + why + '</small>' : '') + '</span><i>' + g + '</i></div>'); F.layer().appendChild(e); var w = e.offsetWidth; e.style.left = Math.max(6, Math.min(innerWidth - w - 6, b.left + b.width / 2 - w / 2)) + 'px'; e.style.top = (f ? f.getBoundingClientRect().top : b.top) - e.offsetHeight - 8 + 'px'; F.snd(m.to > 3 && m.to > m.from ? 'crown' : 'coin');
    anim(e, [{ transform: 'translateY(16px) scale(.4)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.16 }, { transform: 'none', opacity: 1, offset: 0.24 }, { transform: 'none', opacity: 1, offset: 0.86 }, { transform: 'translateY(-8px)', opacity: 0 }], { duration: 1250 * Math.max(0.6, k) }).then(function () { e.remove(); }); if (F.calm) setTimeout(function () { e.remove(); }, 600);
  }
  /* 跑到下面排隊 */
  function join(q, o, from, k) {
    var s = $$('.squad .sl')[q.i]; if (!s) return Promise.resolve(); var n = el('<div style="height:' + Math.min(110, q.pads[0].el.offsetHeight) + 'px">' + spr(o, { cls: 'walk', mood: 'happy' }) + '</div>'); q.mem = o;
    return F.fly(n, from, s, { ms: 520 * (k || 1), arc: 46, scale: 0.5 }).then(function () { if (!s.isConnected) return; seat(s, o); F.bump(s, 1.3); });
  }
  function seat(s, o) { s.className = 'sl on' + (o.kd === 'num' || o.words ? ' wide' : ''); s.innerHTML = spr(o, { mood: 'happy', still: true }); }
  /* 這個字哪裡怪怪的 */
  function kindOf(q, r, at) {
    var x = r.boxes[at], b = q.it.boxes[at]; function base(t) { return String(t || '').replace(/[ˊˇˋ˙]/g, ''); }
    if (r.v === 'blank' || x.v === 'blank' && !b.isUnit) return 'blank'; if (r.ring) return 'ring'; if (r.noExpr) return 'noexpr'; if (r.v === 'part' && !r.typo) return 'unit'; if (b.k === 'num') return 'calc'; if (b.k === 'dig') return 'pick';
    if (x.v !== 'other' && x.miss && x.miss.length) return 'few'; if (x.v !== 'other' && x.extra && x.extra.length) return 'many'; if (x.v !== 'other' || !x.as) return 'knot'; return b.k === 'zy' && base(x.as) === base(b.want) ? 'tone' : 'other';
  }
  /* 寫錯的字自己說哪裡怪（第一人稱，不笑人） */
  function moan(q, r, at, k) {
    var x = r.boxes[at], b = q.it.boxes[at];
    return { blank: '我還沒被寫出來……<br>等一下幫我一把！', ring: '我寫對了！可是你圈的<br>是別的字。', noexpr: r.x && r.x.v === 'blank' ? '答案對了！可是沒有算式，<br>我沒有滑板，跑不動。' : '答案對了！可是算式怪怪的，<br>滑板散掉了。', unit: r.noUnit ? '答案對了！我忘了戴帽子：<br>單位沒寫。' : '答案對了！可是我戴錯帽子：<br>單位不是這個。',
      calc: r.x && r.x.ok ? '算式對了，滑板還在！<br>答案幫我再算一次。' : (x.as ? '我站起來是 ' + x.as + '……' : '') + '好像算錯了，<br>幫我一下！', pick: '號碼好像不對，<br>幫我再看一次題目。', few: '我少了一筆，手不見了……<br>幫我一下！', many: '我多長了一筆，好重喔……<br>幫我拔掉！', knot: '我打結了，站不穩……<br>幫我解開！',
      tone: '我的聲音怪怪的……<br>幫我看看聲調。', other: b.k === 'zy' ? '我念起來變成<q>' + x.as + '</q>了，<br>幫我變回來！' : '有人幫我亂化妝！我變成<br><q>' + x.as + '</q>了，不是<q>' + b.want + '</q>。' }[k];
  }
  /* 先擺好「哪裡怪怪的」（寫到背面離開、回來的時候，也用這個把正面還原） */
  function hurt(q, r) {
    var at = Math.max(0, r.boxes.findIndex(function (b) { return b.v !== 'ok'; })); if (r.ring) at = 0; q.bad = at; var kd = q.kd = kindOf(q, r, at), pi = kd === 'unit' || kd === 'noexpr' ? 0 : at, x = r.boxes[at], c = q.cells[at], p = q.pads[pi];
    q.cells.forEach(function (c, i) { c.show(q.rev ? 1 : 0); if (i !== at && r.boxes[i].v === 'ok' || i !== at && i === pi) { c.foe(); Mon.mood(c.el, 'hit'); anim(c.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(function () { c.off(); }); } }); q.fat = c; q.fm = c.m; c.foe(); sh.mark(q, r);
    var h = stand(p, Object.assign(look1(q, pi), { lv: 0, hurt: kd, mood: kd === 'knot' || kd === 'other' ? 'dizzy' : 'worry', extra: kd === 'many' ? x.extra : [], board: !!(r.x && r.x.ok) })); q.pt = h; h.classList.add('pt'); q.ptPad = p; return h;
  }
  async function lose(q, r) {
    combo(0); await Game.run('face', { q: q, ok: false }); var h = hurt(q, r), kd = q.kd, at = q.bad, c = q.cells[at]; F.snd('wake');
    await anim(h, [{ transform: 'scale(1,.8)' }, { transform: 'translateY(-10px) scale(.95,1.1)' }, { transform: 'none' }], { duration: 240 });
    /* 後面還有好幾個寫錯的，先站起來就好，等一下大家一起喊 */ if (Game.brisk && Game.brisk(q)) { c.set('guard'); await pace(240); return; }
    // 想出拳，可是沒站穩
    if (kd !== 'blank') { F.snd('swish'); var d = c.dir || 1; anim(h, [{ transform: 'none' }, { transform: 'translate(' + d * 16 + 'px,-6px) rotate(' + d * 14 + 'deg)', offset: 0.35 }, { transform: 'translate(' + d * 6 + 'px,8px) rotate(' + -d * 26 + 'deg)', offset: 0.65 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); await pace(300); F.snd('squeak'); }
    c.set('guard'); var bb = bubble(h, P.mess(r.boxes[at], q.pads[at]) && '我變成毛線球了……<br>一筆一筆寫，我才站得起來！' /* 亂塗的，直接說 */ || Game.draw && Game.draw(q, r, at, kd) /* 錯在哪裡用畫的 */ || Game.moan && Game.moan(q, r, at, kd) || moan(q, r, at, kd)); /* 分兩面改要快一點，可是話要讀得完：泡泡黏在考卷上多留一下，下一個字先開打 */ if (cur.flip) { bb.style.position = 'absolute'; bb.style.top = bb.offsetTop + scrollY + 'px'; setTimeout(function () { bb.remove(); }, cur.fast ? 700 : 2000); await pace(1200); return; } /* 數字龍要說是哪一位掉了 */ /* 話留在考卷上慢慢讀，下一題先開打（去救他的時候會再說一次） */ bb.style.position = 'absolute'; bb.style.top = bb.offsetTop + scrollY + 'px'; setTimeout(function () { bb.remove(); }, 2400); await pace(((cur.lost = (cur.lost || 0) + 1) > 1 ? 700 : 1150) * (cur.tp ? 0.4 : 1) /* 數學：是哪一隻在搞鬼，馬上就來說 */);
  }
  function sync1(q) { q.pads.forEach(function (p, i) { if (q.cells[i]) q.cells[i].set(p.empty() ? 'sit' : 'hug'); }); }
  /* 整張寫得最漂亮的字：紅筆畫雙圈寫「佳」 */
  async function star() {
    var q = sh.best(); if (!q || cur.best /* 在背面的話，翻面以前就畫好了 */) return; cur.best = { ch: q.it.boxes[0].want, ink: q.pads[0].save() }; sh.praise(q); await F.wait(F.calm ? 100 : 420); if (!q.el.isConnected || phase === 'end') return; /* 不捲過去、不等 */ var a = F.at(q.pads[0].el); if (a[1] < 60 || a[1] > innerHeight - 150 || $('.pnBg,.finale,.pnch,.esCall')) return; F.snd('magic'); F.burst(a[0], a[1], { n: 14, colors: ['#ffd23e', '#fff', '#e8372c'], spread: 90 }); F.text(a[0], a[1] - 60, '最漂亮的字！', { size: 28, color: '#d92b2b', ms: 1300 });
  }

  /* 頭目不怕，還在桌上等（hist 的 lz）。不會寫的，去救三個就算打贏。
     40 分以下，或一半以上是空白、亂塗，又還沒救回三個（不到三個就要全部）→ 這一場頭目贏了 */
  function blot(q) { if (q.lzM === undefined) q.lzM = q.res.v !== 'ok' && q.res.boxes.every(function (b, i) { return q.it.boxes[i] && q.it.boxes[i].isUnit || b.v === 'blank' || b.mess || P.mess(b, q.pads[i]); }); return q.lzM; } // 訂正以後格子裡是新的字，所以只看第一次
  function lazy() {
    if (!sh || cur.pr || cur.x && cur.x.ex && cur.x.ex.m === 'easy') return false; var l = sh.q.filter(function (q) { return q.res; }), bad = l.filter(function (q) { return q.res.v !== 'ok'; }).length, fx = l.filter(function (q) { return q.fixed; }).length, m = l.filter(blot).length;
    return (cur.score <= 40 || m * 2 >= sh.q.length) && fx < Math.min(3, bad);
  }
  function stuck() { return sh ? sh.q.filter(function (q) { return q.res && q.res.v !== 'ok' && !q.fixed; }).length : 0; } // 還關著幾個（明天再救的也算）
  function lz() { var h = store.hist[store.hist.length - 1]; if (!h) return false; if (lazy()) { h.lz = 1; cur.lost1 = true; } else delete h.lz; if (!cur.pr && !(cur.x && cur.x.ex && cur.x.ex.m === 'easy')) h.lk = stuck(); return !!h.lz; }
  /* 交過的考卷，回來接著救（owe.js 叫的）。h＝hist 的那一筆（一定要是最後一筆）、paper 考卷、o 給 Sheet.make 的樣子、put(sh, 放字怪, 排隊)＝把筆跡、對錯、救好的擺回去 */
  function again(h, paper, o, put) {
    shut(); clean(); st = S.load(); today = S.dayNum(); cur = { s: h.s, kind: h.k, x: {}, score: h.score, got: [], healed: [], joined: [], moves: [], acts: 0, nosy: 0, n: 0, ow: true, esGo: 1 }; go('grade'); P.loadStd(P.charsOf(paper)); sh = Sheet.make(app, paper, o); sh.lock();
    foot('<span class="potWrap"><span class="jar pot"><i class="cork"></i><i class="glass none"></i></span><b id="caught">0</b></span><div class="squad" style="--col:' + Math.ceil(sh.q.length / 2) + '">' + sh.q.map(function () { return '<i class="sl"></i>'; }).join('') + '</div><span class="rt"></span>').classList.add('fight'); cur.pot = $('.foot .pot');
    put(sh, function (q) { q.cells = q.pads.map(function (p, i) { var m = Mon.of(q.it, i); q.m = q.m || m; return new Cell(p.el, m, {}); }); }, function (q) { if (q.mem) seat($$('.squad .sl')[q.i], q.mem); }); lz(); save(); return result();
  }
  async function stays() { // 頭目沒有被打倒
    var b = boss(today), me = cur, fx = el('<div class="finale lz"><div class="ground"></div><div class="king">' + Mon.svg(b, 'smirk', { crown: true }) + '</div><h2>' + b.n + '還在！</h2></div>'), K = $('.king', fx); document.body.appendChild(fx); F.snd('huh'); anim(K, [{ transform: 'none' }, { transform: 'scale(1.12,.9)' }, { transform: 'scale(.96,1.06)' }, { transform: 'none' }], { duration: 420 }); sayAt(K, '我還關著 ' + stuck() + ' 個，<br>我才不走！', 1500);
    await F.wait(F.calm ? 900 : 1700); if (cur === me && fx.isConnected) { fx.classList.add('bye'); await F.wait(140); } fx.remove();
  }

  /* ---------- 去救他們（訂正） ---------- */
  function todo() { return sh.q.filter(function (q) { return q.res.v !== 'ok' && !q.fixed && !q.rest /* 今天先休息的 */; }); }
  async function result() {
    Tempo.show(false);
    var bad = todo(), me = cur; if (bad.length && Game.pick) bad = Game.pick(bad); /* 今天先救哪幾個 */ if (!bad.length) { var gone = function () { return cur !== me || !sh || phase === 'home'; }; if (await Game.run('enough', {}) === true && !gone()) return result(); if (gone()) return; /* 救夠了，或自己選再救一個 */ await Game.run('ready', { perfect: cur.perfect, bad: sh.q.filter(function (q) { return q.fixed; }) }); if (gone()) return; if (lz()) { await stays(); save(); } else if (!await Game.run('finale', { perfect: cur.perfect })) { if (gone()) return; await finale(cur.perfect); } if (gone()) return; if (!lazy()) await Game.run('after', { perfect: cur.perfect }); if (!gone()) end(); return; } go('fix'); bar(sh.now ? sh.first + ' → ' + sh.now + ' 分' : cur.score + ' 分', true); /* 多救一個的時候，補回來的分數不能又變回去 */
    var rt = $('.foot .rt'); $('.foot').classList.add('call'); rt.innerHTML = '<button type="button" class="btn big ready" id="fix">去救 ' + bad.length + ' 個' + (cur.s === 'cn' ? '字' : '答案') + '</button>';
    $('#fix').onclick = async function () { rt.innerHTML = ''; for (var i = 0; i < bad.length; i++) { await see(bad[i].el); if (cur !== me || phase !== 'fix') return; await rescue(bad[i], i + 1, bad.length); if (cur !== me || phase !== 'fix') return; } result(); }; Game.run('call', { bad: bad, btn: $('#fix') }); /* 寫錯的一起出場 */
  }
  /* 每一種錯：板子的標題、他說的話、蓋起來寫的時候說的話、補好以後用哪一招、打完說的話 */
  var CURE = {
    few: { t: '補回那一筆', look: '紅色那一筆被牠拿走了，看清楚！', write: '蓋起來囉。你寫一筆，我就長一筆！', mv: 'punch', end: '手長回來了，好有力！' }, many: { t: '拔掉多的那一筆', look: '紅色那一筆是多的，好重……', write: '蓋起來囉。這次不要多寫！', mv: 'bat', end: '拔下來當球棒，剛剛好！' },
    other: { t: '拿掉變裝', look: '這不是我！看清楚我本來的樣子。', write: '蓋起來囉。把我變回來！', mv: 'kick', end: '這才是我！' }, tone: { t: '調好聲音', look: '看聲調的那一撇在哪裡，往哪邊。', write: '蓋起來囉。寫好我就大聲念！', mv: 'shout', end: '我的聲音回來了！' },
    knot: { t: '解開打結', look: '看筆順，一筆一筆來。', write: '蓋起來囉。慢慢寫，我就會鬆開。', mv: 'twist', end: '解開了，好舒服！' }, blank: { t: '把他寫出來', look: '這就是我的樣子，記住喔！', write: '蓋起來囉。你寫一筆，我就長一筆！', mv: 'head', end: '哇，我出生了！' },
    copy: { t: '抄錯啦', look: '你算出來的明明是我！', write: '看著算式，把我抄對！', mv: 'stomp', end: '這才是我的號碼！' }, calc: { t: '再算一次', look: '是哪一步怪怪的？', write: '你算，我瞄準！', mv: 'cannon', end: '算對了，發射！' }, noexpr: { t: '裝上滑板', look: '算式就是我的滑板。', write: '寫上算式，我就能衝了！', mv: 'board', end: '有滑板真好！' },
    unit: { t: '找回帽子', look: '題目問的是「幾什麼」？', write: '單位就是我的帽子！', mv: 'disc', end: '帽子還能當飛盤！' }, pick: { t: '換對號碼', look: '題目再讀一次，想通了嗎？', write: '寫上去，我來蓋章！', mv: 'stomp', end: '蓋章，就是這個！' }, ring: { t: '圈對地方', look: '寫對了，只是圈錯地方。', write: '再寫一次，我就去套住牠！', mv: 'disc', end: '套住了！' }
  };
  async function rescue(q, no, all) {
    var m = q.fm, C0 = q.res.copy && CURE.copy || Game.cure && Game.cure(q) || CURE[q.kd], /* 算錯的補法和打法由 dragon.js 決定 */ han = q.it.boxes[q.bad].k === 'han', stage, me, foe, talk, box = null, look = look1(q, q.bad), w0 = q.pads[q.kd === 'unit' || q.kd === 'noexpr' ? 0 : q.bad], ink0 = w0.save(), x0 = q.res.boxes[q.bad], stick = '';
    if (q.it.expr) { look.dig = true; look.col = Mon.color(q.m); }
    function say(t) { talk.innerHTML = t; anim(talk, [{ transform: 'scale(.7)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 220 }); }
    function draw(ink, o) { me.innerHTML = ink && ink.length ? Crew.svg(ink, Object.assign({}, look, o)) : Crew.ghost(o); }
    function live() { // 孩子寫一筆，板子上的他就長一筆
      var l = Pad.list().filter(function (p) { return box && box.contains(p.cv) && !p.o.work && !p.empty(); }), w = Pad.list().some(function (p) { return box && box.contains(p.cv) && p.o.expr && !p.empty(); }), n = l.reduce(function (a, p) { return a + p.count(); }, 0); if (l.length) draw(q.kd === 'unit' ? ink0 : Crew.join(l), { mood: 'wow', board: w || !!(q.res.x && q.res.x.ok) }); else if (w) draw(q.kd === 'noexpr' ? ink0 : '', { mood: 'wow', board: true }); else return; anim(me.firstChild, [{ transform: 'scale(.92,1.1)' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: 240 }); return n;
    }
    if (q.kd === 'many' && x0.extra) stick = Pad.svg(w0.strokes().filter(function (s, i) { return x0.extra.indexOf(i) >= 0; }), { width: 11, color: '#e5383b' }).replace('<svg', '<svg style="display:block;width:100%"');
    var r = await Sheet.fix(q, null, {
      cls: 'duel', title: (all > 1 ? no + '／' + all + '　' : '') + C0.t,
      stage: function (pn) { box = pn.body; stage = el('<div class="stage" style="--mc:' + Mon.color(m) + '"><span class="me"></span><span class="talk"></span><span class="foe">' + Mon.svg(m, 'smirk', { belly: '？', band: q.rev ? 1 : 0 }) + (q.kd === 'few' && x0.miss ? '<i class="held"></i>' : '') + '</span><span class="jar"><i class="cork"></i><i class="glass none"></i></span></div>'); pn.body.parentNode.insertBefore(stage, pn.body); me = $('.me', stage); foe = $('.foe', stage); talk = $('.talk', stage); draw(ink0, { hurt: q.kd, mood: q.kd === 'other' || q.kd === 'knot' ? 'dizzy' : 'worry', extra: q.kd === 'many' ? x0.extra : [], board: !!(q.res.x && q.res.x.ok) }); if (q.kd === 'blank') me.innerHTML = Crew.ghost(); },
      onStep: function (k, body, x) { if (k === 'look') { Mon.mood(foe, 'smirk'); say(x && x.miss && x.miss.length && q.kd !== 'few' && han ? '紅色那幾筆，再看清楚！' : C0.look); } else { Mon.mood(foe, 'idle'); say(C0.write); if (han || q.kd === 'tone' || q.kd === 'knot') me.innerHTML = Crew.ghost({ mood: 'idle' }); } },
      onStroke: function () { live(); Mon.mood(foe, 'scared'); F.snd('squeak'); anim(foe.firstChild, [{ transform: 'none' }, { transform: 'scale(.86,1.1) rotate(7deg)' }, { transform: 'none' }], { duration: 200 }); },
      onMiss: function (rr) { rr = rr || {}; say(rr.poor ? '這是毛線球吧？<br>一筆一筆慢慢寫。' : rr.v === 'other' && rr.as && (han || q.it.boxes[q.bad].k === 'zy') ? '這是「' + rr.as + '」，不是我！' : rr.v === 'none' ? '沒看到算式……' : rr.v === 'other' && q.it.expr && !q.it.boxes.some(function (b) { return b.want === rr.want; }) && /[+\-×÷]/.test(rr.as || '') ? '這個滑板裝反了！' : '差一點點……再一次！'); me.firstChild.classList.add('m-worry'); F.shake(me, 5); },
      win: async function (b, ink) {
        var o = { mood: 'happy', board: !!q.it.expr, hat: !!q.it.unit, lv: 1 }, mine = Pad.list().filter(function (p) { return box.contains(p.cv) && !p.o.work && !p.empty(); }), fin = q.it.expr && q.bad && ink0 && (q.kd === 'unit' || q.kd === 'noexpr') || !mine.length ? ink0 : Crew.join(mine), res;
        // 補好了：領到頭帶
        Tempo.show(true); Tempo.rate(no > 1 ? 2.6 : 2.1); /* 寫對了就快快打，馬上換下一個；第二個起更快 */
        me.innerHTML = ''; draw(fin, Object.assign({ cls: 'cheer' }, o)); var a = F.at(me); F.snd('up'); F.burst(a[0], a[1], { n: 12, spread: 110 }); say(C0.end); if (q.kd === 'other') F.fly(el('<div style="width:80px">' + Crew.FAKE + '</div>'), me, [a[0] - 90, a[1] - 190], { ms: 620, arc: 60, spin: -420, scale: 0.7 }); if (q.kd === 'tone' || q.kd === 'blank') speak(q.it.text || q.m.ch || '');
        await anim(me, [{ transform: 'none' }, { transform: 'translateY(-26px) scale(.94,1.1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); await F.wait(F.calm ? 80 : 160); draw(fin, Object.assign({}, o, { mood: 'fierce' })); Mon.mood(foe, 'scared'); stage.style.overflow = 'visible';
        res = await Moves.run(C0.mv, me, foe, { txt: mine[0] ? q.it.boxes[q.bad].want : '', prop: q.kd === 'many' && stick ? stick : q.kd === 'ring' ? '<svg viewBox="0 0 60 40" style="display:block;width:100%"><ellipse cx="30" cy="20" rx="24" ry="13" fill="none" stroke="#2a1b3d" stroke-width="9"/><ellipse cx="30" cy="20" rx="24" ry="13" fill="none" stroke="#ffd23e" stroke-width="4"/></svg>' : null });
        var c = F.at(foe); F.snd('splat'); F.snd('hit'); Mon.mood(foe, 'hit'); await Tempo.hit(2); F.burst(c[0], c[1], { n: 16, colors: [Mon.color(m), '#ffd23e', '#fff'], spread: 120 }); F.shake(stage, 8); shoutName(Moves.LIST[C0.mv].n, [c[0] - 40, c[1]], 90); Mon.mood(foe, res.out === 'up' ? 'hit' : 'flat'); talk.classList.add('off'); foe.style.transform = res.out === 'up' ? 'translateY(-50px) rotate(30deg)' : 'scale(1.35,.22)'; Moves.rest(me, 280).then(function () { draw(fin, Object.assign({}, o, { cls: 'cheer' })); }); await F.wait(F.calm ? 160 : 340);
        var n = el('<div style="width:' + foe.offsetWidth + 'px">' + Mon.svg(m, 'flat', { still: true, belly: '' }) + '</div>'), pot = $('.jar', stage); foe.style.visibility = 'hidden'; await F.fly(n, foe, pot, { ms: 300, arc: res.out === 'up' ? 160 : 60, scale: 0.4, spin: res.out === 'up' ? 540 : 0 }); $('.glass', pot).innerHTML = Mon.svg(m, 'flat', { still: true, belly: m.ch && m.ch.length < 3 ? m.ch : '', band: 1 }); F.snd('cork'); F.bump(pot, 1.2); await F.wait(F.calm || cur.flip /* 訂正的空檔短一點 */ ? 130 : 240);
      }
    });
    if (!sh) return; capture(q, q.badBox < 0 ? q.pads[0].save() : r.ink, false); if (q.fat) { q.fat.off(); q.fat = null; } q.cells.forEach(function (c) { c.off(); }); if (q.pt) { q.pt.remove(); q.pt = null; q.ptPad.cv.style.visibility = ''; } sh.fixed(q, r.ink);
    var u = recruit(q, Crew.join(q.it.boxes.map(function (b, i) { return b.isUnit || b.twin ? null : q.pads[i]; })), false), g = sh.regain(q), h = store.hist[store.hist.length - 1]; cur.joined.push(u); join(q, u.o, F.at(q.pads[0].el), 1.1).then(function () { if (phase === 'fix' && !q.quiet && !$('.pnBg:not(.bye)')) lvUp(q, u, '歸隊！', 1, '明天再寫對一次，就升級'); });
    lz(); if (g) { h.now = sh.now; var a = F.at(q.el), sc = $('.score', sh.el), rc = sc.getBoundingClientRect(); F.snd('up'); if (rc.bottom > 60 && rc.top < innerHeight) F.bump(sc, 1.3); F.text(a[0], a[1] - 10, '補回 ' + g + ' 分', { size: 30, color: '#2563c9', ms: 1100 }); bar(sh.first + ' → ' + sh.now + ' 分', true); } await F.wait(F.calm || cur.flip ? 100 : 160); save(); await Game.run('saved', { q: q, u: u }); Tempo.show(false);
  }

  /* ---------- 全員到齊：合體巨人 ---------- */
  var POSE = [[0, -3.42, 1.4], [-0.56, -2.3, 1], [0.56, -2.3, 1], [-0.66, -0.42, 1], [0.66, -0.42, 1], [-1.6, -2.5, 1], [1.6, -2.62, 1], [2.55, -3.15, 1.15], [-2.5, -1.85, 1.05], [-0.52, -1.36, 1], [0.52, -1.36, 1], [-1, 0.5, 1.02], [1, 0.5, 1.02]]; // 頭、身體、腿、手
  async function finale(gold) {
    var o = [], me = cur, /* 星星全中 */ ace = !!(Game.ace && Game.ace()), big = gold || ace ? 3 : store.hist.length % 3, b = boss(today), u = Math.min(innerWidth * 0.098, innerHeight * 0.078), fast = false; sh.q.forEach(function (q) { if (q.mem && o.indexOf(q.mem) < 0) o.push(q.mem); }); if (o.length < 3) return; var top = starters(), body = o.filter(function (m) { return top.indexOf(m) < 0; }); if (body.length > 2) o = body; o = [null].concat(o); function one(m, x) { x.board = false; return m ? spr(m, x) : capSvg(x); } // 隊長當頭
    var fx = el('<div class="finale' + (gold ? ' gold' : '') + '"><div class="rays"></div><div class="ground"></div><div class="giant" style="--u:' + u.toFixed(1) + 'px"><svg class="hull" viewBox="-4 -5 8 7"><g fill="none" stroke-linecap="round" stroke-linejoin="round">' + [['#2a1b3d', 0.2], [gold ? '#ffd23e' : '#6f8cff', 0]].map(function (z) { return '<path stroke="' + z[0] + '" stroke-width="' + (1.2 + z[1]) + '" d="M-.55 -1.3L-1 .5M.55 -1.3L1 .5M0 -2.3L-1.7 -2.45L-2.5 -1.85M0 -2.3L1.7 -2.55L2.55 -3.15"/><path stroke="' + z[0] + '" stroke-width="' + (2 + z[1]) + '" d="M0 -2.2L0 -1.4"/><path stroke="' + z[0] + '" stroke-width="' + (1.7 + z[1]) + '" d="M0 -3.45l0 .01"/>'; }).join('') + '</g></svg></div><div class="king">' + Mon.svg(b, 'smirk', { crown: true }) + '</div><h2></h2></div>');
    document.body.appendChild(fx); Tempo.show(true); Tempo.rate(1.55); var G = $('.giant', fx), K = $('.king', fx), T = $('h2', fx), H = $('.hull', fx); fx.onpointerdown = function () { if (!Tempo.aim) fast = true; }; function w(ms) { return F.wait(ms * (F.calm ? 0.3 : fast ? 0.35 : cur.flip ? 0.52 : 1)); } function gone() { return cur !== me || !fx.isConnected; }
    function title(t) { T.innerHTML = t; anim(T, [{ transform: 'translateX(-50%) rotate(-4deg) scale(2.4)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-4deg) scale(.94)', opacity: 1 }, { transform: 'translateX(-50%) rotate(-4deg)' }], { duration: 260, easing: 'ease-out' }); }
    H.style.opacity = 0; if (Game.king) Game.king(K); /* 頭目手上拿的東西（大聲公……） */ title(gold ? '滿分！' : sh.q.some(function (q) { return q.rest && !q.fixed; }) ? '隊員集合！' /* 還有人在睡覺，不能說全員 */ : '全員到齊！'); sayAt(K, b.n + '：剩我一個？', 1300);
    var l = POSE.slice(0, Math.max(5, Math.min(13, o.length))); l.forEach(function (z, i) { var m = o[i % o.length], s = el('<span style="left:' + z[0] * u + 'px;top:' + z[1] * u + 'px;height:' + z[2] * u * 1.32 + 'px;z-index:' + (i ? 2 : 3) + '">' + one(m, { mood: 'happy', still: i > 0 }) + '</span>'); G.appendChild(s); setTimeout(function () { if (!gone()) F.combo(i); }, (F.calm ? 0 : 340 + i * 46)); anim(s, [{ transform: 'translate(-50%,-50%) translate(' + (i % 2 ? -1 : 1) * innerWidth * 0.4 + 'px,' + innerHeight * 0.5 + 'px) rotate(' + (i % 2 ? -300 : 300) + 'deg)' }, { transform: 'translate(-50%,-50%) scale(1.25)', offset: 0.85 }, { transform: 'translate(-50%,-50%)' }], { duration: 430, delay: 60 + i * 46, fill: 'backwards', easing: 'ease-out' }); });
    Game.run('giant', { fx: fx, giant: G, hull: H, u: u, at: 480 + l.length * 46, gold: gold }); await w(480 + l.length * 46); if (gone()) return; title('合體！'); H.style.opacity = 1; if (ace) { G.appendChild(el('<b class="ace">' + Game.aceSvg() + '</b>')); F.snd('crown'); } F.snd('big'); fx.classList.add('lit'); Mon.mood(K, 'scared'); anim(G, [{ transform: 'scale(1)' }, { transform: 'scale(1.14,1.18)' }, { transform: 'scale(.97)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); await w(460); if (gone()) return;
    await Game.run('king', { king: K, giant: G, fx: fx, boss: b }); if (gone()) return; title('換你出拳！'); await Tempo.strike(fx, K); if (gone()) return; fast = false; Tempo.rate(1.6); /* 最後一擊，孩子自己按 */
    var g = F.at(G), x = F.at(K)[0] - g[0], rise = -innerHeight * 0.3; /* 最後一擊換成頭目今天用的東西（prank.js）；滿分的流星照舊接在後面 */ var paid = await Game.run('payback', { fx: fx, G: G, K: K, title: title, w: w, gold: gold }); if (gone()) return; if (!paid || big === 3) { title(['火箭重拳！', '巨人飛踢！', '大車輪！', ace ? '流星拳！' : '滿分流星！'][big]); F.snd('swish'); }
    function hit(n) { var a = F.at(K); F.snd('hit'); F.snd(n ? 'big' : 'splat'); Mon.mood(K, 'hit'); Tempo.hit(n ? 3 : 2); /* 停格的時候碎片、搖晃都先等著 */ F.burst(a[0], a[1], { n: 24, spread: 230, colors: ['#ffd23e', '#fff', '#ff7f6a', '#8fdcfa'] }); F.shake(fx, 14); Mon.mood(K, 'hit'); }
    if (paid && big !== 3) hit(1); /* payback 已經打到了 */ else if (big === 3) { // 滿分才有：先打上天，再變成流星撞下來
      await anim(G, [{ transform: 'none' }, { transform: 'translate(' + -x * 0.2 + 'px,0) rotate(-14deg)', offset: 0.4 }, { transform: 'translate(' + x * 0.66 + 'px,0) rotate(10deg)' }], { duration: 420, fill: 'forwards', easing: 'ease-in' }); hit(); if (gone()) return;
      anim(K, [{ transform: 'none' }, { transform: 'translate(' + -x * 0.3 + 'px,' + rise + 'px) rotate(-200deg)' }], { duration: 420, fill: 'forwards', easing: 'ease-out' }); await anim(G, [{ transform: 'translate(' + x * 0.66 + 'px,0) rotate(10deg)' }, { transform: 'translate(' + x * 0.3 + 'px,' + rise * 1.9 + 'px) scale(.7) rotate(360deg)' }], { duration: 520, fill: 'forwards', easing: 'ease-out' }); if (gone()) return; F.snd('magic'); fx.classList.add('meteor');
      await anim(G, [{ transform: 'translate(' + x * 0.3 + 'px,' + rise * 1.9 + 'px) scale(.7)' }, { transform: 'translate(' + x * 0.72 + 'px,' + rise * 0.35 + 'px) scale(1.25)' }], { duration: 300, fill: 'forwards', easing: 'ease-in' }); hit(1);
    } else await anim(G, [[{ transform: 'none' }, { transform: 'translate(' + -x * 0.24 + 'px,0) rotate(-16deg) scale(1.05,.96)', offset: 0.5, easing: 'ease-in' }, { transform: 'translate(' + x * 0.68 + 'px,0) rotate(12deg) scale(1.12)' }], [{ transform: 'none' }, { transform: 'scale(1.1,.8)', offset: 0.2 }, { transform: 'translate(' + x * 0.25 + 'px,' + rise + 'px) rotate(-34deg)', offset: 0.62, easing: 'ease-in' }, { transform: 'translate(' + x * 0.62 + 'px,' + rise * 0.12 + 'px) rotate(-58deg)' }], [{ transform: 'none' }, { transform: 'translate(' + -x * 0.2 + 'px,0) rotate(-120deg) scale(.86)', offset: 0.34, easing: 'ease-in' }, { transform: 'translate(' + x * 0.66 + 'px,0) rotate(720deg) scale(.95)' }]][big], { duration: 560, fill: 'forwards' }).then(function () { hit(1); });
    if (gone()) return; await Game.run('ko', { fx: fx, G: G, K: K, gold: gold, title: title, fast: fast }); if (gone()) return; /* 打飛頭目以前，每一種考卷有自己的最後一下 */ var kg = getComputedStyle(K).transform; sayAt(K, b.i.cry, 900); await anim(K, [{ transform: kg === 'none' ? 'none' : kg, opacity: 1 }, { transform: 'translate(' + innerWidth * 0.12 + 'px,' + -innerHeight * 0.74 + 'px) rotate(900deg) scale(.06)', opacity: 1 }], { duration: fast ? 380 : 760, fill: 'forwards', easing: 'cubic-bezier(.2,.6,.6,1)' }); K.style.visibility = 'hidden';
    var k = K.getBoundingClientRect(); F.snd('coin'); F.burst(Math.min(innerWidth - 30, k.left), Math.max(40, k.top), { n: 6, colors: ['#ffd23e', '#fff'], spread: 40 }); anim(G, [{ transform: getComputedStyle(G).transform }, { transform: 'translateY(-30px)', offset: 0.7 }, { transform: 'none' }], { duration: 380, fill: 'forwards' }); $$('.giant span', fx).forEach(function (s, i) { s.innerHTML = one(o[i % o.length], { mood: 'happy', cls: 'cheer' }); }); title(gold ? '一百分！' : '打飛了！'); F.snd('win');
    await w(560); if (gone()) return; fx.classList.add('bye'); await F.wait(140); fx.remove(); Tempo.show(false);
  }

  /* ---------- 收尾：團體照、明天的信 ---------- */
  function end() {
    var hz = store.hist[store.hist.length - 1]; if (hz && !hz.lz && hz.lk !== undefined) { delete hz.lk; save(); } /* 走到收尾了，沒有欠著的 */ go('end'); bar(sh.now ? sh.first + ' → ' + sh.now + ' 分' : cur.score + ' 分', true); foot(); var bad = sh.q.filter(function (q) { return q.res.v !== 'ok'; }), seen = [], J = cur.joined.filter(function (m) { if (seen.indexOf(m.o) >= 0) return false; seen.push(m.o); return true; }), fresh = J.filter(function (m) { return m.fresh; }).length, up = J.filter(function (m) { return !m.fresh && m.to > m.from; }), h, cl = capLv(), was = 1 + [1, 3, 6, 10, 15].filter(function (x) { return x <= store.hist.length - 1; }).length;
    var tom = here().filter(function (o) { var r = st.cards[o.id]; return r && r.due === today + 1; }).sort(function (a, b) { return (b.last === today) - (a.last === today) || b.lv - a.lv; }).slice(0, 3), sum = [fresh ? '新隊員 <b>' + fresh + '</b> 個' : '', up.length ? '升級 <b>' + up.length + '</b> 個' : '', bad.some(function (q) { return q.fixed; }) ? '救回 <b>' + bad.filter(function (q) { return q.fixed; }).length + '</b> 個' /* 明天再救的不算 */ : '', cur.got.length ? '字怪 <b>' + cur.got.length + '</b> 隻進瓶子' : ''].filter(Boolean);
    h = '<section class="loot"><h2>' + (lazy() ? '這場' + boss(today).n + '贏了' : cur.perfect ? '滿分！一個都沒少！' : sh.q.some(function (q) { return q.rest && !q.fixed; }) ? '隊員集合！' : '全員到齊！') + '</h2>' + (sh.now ? '<p class="up"><s>' + sh.first + '</s><i>→</i><b>' + sh.now + '</b> 分</p>' : '') + '<p class="sum">' + sum.join('，') + '</p>'
      + '<figure class="photo' + (!cur.perfect ? '' : ' gold') + '"><div class="crowd">' + J.map(function (m, i) { return '<button type="button" class="pm' + (m.o.kd === 'num' || m.o.words ? ' wide' : '') + '" data-k="' + m.o.k + '" style="--i:' + i + '" aria-label="' + (m.o.f === 'num' ? m.o.n : m.o.ch) + '">' + (m.fresh ? '<em>新</em>' : m.to > m.from ? '<em class="u">升級</em>' : '') + spr(m.o, { mood: i % 3 ? 'happy' : 'idle', cls: i % 4 === 1 ? 'cheer' : i % 4 === 3 ? 'wave' : '' }) + '</button>'; }).join('') + '<span class="pm capt" style="--i:' + J.length + '">' + (cl > was ? '<em class="u">升級</em>' : '') + capSvg({ mood: 'happy', cls: 'cheer' }) + '</span></div><figcaption>' + (P.SUBJ[cur.s]) + '小隊　第 ' + store.hist.length + ' 次出動</figcaption></figure>';
    if (cl > was) h += '<p class="capup"><span>' + Crew.GEAR[cl].svg + '</span>隊長拿到' + Crew.GEAR[cl].n + '了！</p>';
    if (cur.healed.length) h += '<div class="heal"><h3>上次沒寫好，今天叫醒了</h3><div>' + cur.healed.slice(0, 4).map(function (x) { return '<span class="ba"><i>' + (x.old ? Pad.svg(x.old, { width: 5 }) : '沒寫') + '<small>' + dayName(x.d) + '</small></i><em>→</em><i class="now">' + Pad.svg(x.now, { width: 5 }) + '<small>今天</small></i></span>'; }).join('') + '</div></div>';
    h += '<div class="tomo"><h3>明天</h3>' + (Game.tomorrow ? Game.tomorrow() : '')
      + (tom.length ? '<div class="wake">' + tom.map(function (o) { var nx = Math.min(6, (st.cards[o.id].b || 1) + 1), g = nx > o.lv; return '<span class="wk1"><i>' + Crew.nap(o.f === 'num' ? o.n : o.ch, { col: Mon.color(o), patch: o.hurt === today }) + '</i><em>→</em><i class="g">' + Crew.GEAR[g ? nx : o.lv].svg + '<small>？</small></i></span>'; }).join('') + '<p>' + (tom.length > 1 ? '他們' : '他') + '累了，先睡一下。<br>明天寫對，' + (tom.length > 1 ? '他們' : '他') + '就會醒來拿新裝備！</p></div>' : '<div class="wake"><span class="wk1"><i>' + capSvg() + '</i><em>→</em><i class="g">' + (Crew.GEAR[cl + 1] || Crew.GEAR[6]).svg + '<small>？</small></i></span><p>' + capNext() + '</p></div>') + '</div>';
    app.insertBefore(el(h + '</section>'), sh.el); foot('<button type="button" class="btn" id="bk">隊員名冊</button><button type="button" class="btn big" id="ok">回桌上</button>'); $('#ok').classList.remove('big'); Tempo.card({ loot: $('.loot', app), J: J, tom: tom, cap: cl > was ? cl : 0 }); /* 第一眼三件事，其他收在下面 */ $('#ok').onclick = async function () { if (this.disabled) return; this.disabled = true; var me = cur; await Game.run('leave', {}); if (cur === me && phase === 'end') home(); }; $('#bk').onclick = function () { roster('team'); }; scrollTo({ top: 0, behavior: 'auto' }); F.snd('page');
    $$('.pm[data-k]', app).forEach(function (b) { b.onclick = function () { card(crew.team[b.getAttribute('data-k')]); }; });
    setTimeout(function () { var ph = $('.photo', app); if (!ph || !ph.offsetWidth) return; F.snd('stamp'); anim(ph, [{ filter: 'brightness(3)' }, { filter: 'none' }], { duration: 420 }); }, 420 + J.length * 50); Game.run('end', { loot: $('.loot', app), foot: $('.foot') });
  }

  /* ---------- 隊員名冊（另一頁是字怪瓶） ---------- */
  function roster(page) {
    clean(); go('home'); deep(); st = S.load(); bar(page === 'team' ? '隊員名冊' : '字怪瓶', true); F.snd('page'); var h = '<div class="book"><div class="tabs"><button type="button" data-t="team"' + (page === 'team' ? ' class="on"' : '') + '>隊員</button><button type="button" data-t="jars"' + (page === 'jars' ? ' class="on"' : '') + '>字怪瓶</button></div>';
    if (page === 'team') {
      var l = here().sort(function (a, b) { return b.lv - a.lv || b.last - a.last; }), z = l.filter(napping), up = l.filter(function (o) { return z.indexOf(o) < 0; });
      h += '<div class="capcard"><i>' + capSvg({ mood: 'happy', cls: 'wave' }) + '</i><p><b>隊長 小</b>' + capNext() + '</p></div>'; if (!l.length) h += '<div class="slip empty"><h2>隊員還沒來</h2><p>去寫一張考卷。寫對的字會活起來，跑來這裡住。</p></div>';
      if (z.length) h += '<h2>在睡覺<small>考卷上寫對，就會醒來升級</small></h2><div class="crews">' + z.slice(0, 12).map(function (o) { return '<button type="button" class="tm nap" data-n="1">' + nap(o) + '<b>' + pips(o.lv) + '</b></button>'; }).join('') + '</div>' + (z.length > 12 ? '<p class="more">還有幾個睡得正香，不急。</p>' : '');
      if (up.length) h += '<h2>醒著<small>點一下，看他出招</small></h2><div class="crews">' + up.map(function (o) { return '<button type="button" class="tm' + (o.kd === 'num' || o.words ? ' wide' : '') + '" data-k="' + o.k + '" aria-label="' + (o.f === 'num' ? o.n : o.ch) + '">' + spr(o, { still: up.length > 24 }) + '<b>' + pips(o.lv) + '</b></button>'; }).join('') + '</div>';
    } else {
      var j = books().sort(function (a, b) { return (b.last - a.last) || (b.tot - a.tot); }); if (!j.length) h += '<div class="slip empty"><div class="face">' + Mon.svg(Mon.extra('糕', 'grain'), 'sleep') + '</div><h2>瓶子還是空的</h2><p>把字寫對，字怪就會被隊員打進瓶子裡。<br>部首不一樣，長得就不一樣。</p></div>';
      h += '<div class="rack">' + j.map(function (o) { return '<button type="button" class="mc" data-b="' + o.key + '" aria-label="' + o.n + '">' + Mon.jar(o, o.crown ? 'happy' : 'idle', { still: true, belly: o.ch, crown: !!o.crown, band: o.hurt && !o.crown ? 1 : 0 }) + '<b>' + o.n + '</b></button>'; }).join('') + '</div>';
    }
    app.innerHTML = h + '</div>'; $$('[data-t]', app).forEach(function (b) { b.onclick = function () { roster(b.getAttribute('data-t')); }; }); $$('[data-n]', app).forEach(function (b) { b.onclick = function () { F.snd('squeak'); sayAt(b, '呼……考卷寫對，我就醒來。', 1600); }; }); $$('[data-k]', app).forEach(function (b) { b.onclick = function () { card(crew.team[b.getAttribute('data-k')]); }; }); $$('[data-b]', app).forEach(function (b) { b.onclick = function () { jar1(bag.book[b.getAttribute('data-b')]); }; }); Game.run('roster', { page: page, book: $('.book', app) });
  }
  function pips(n) { return '<i class="pips">' + [1, 2, 3, 4, 5, 6].map(function (i) { return '<u class="' + (i <= n ? 'on' : '') + '"></u>'; }).join('') + '</i>'; }
  /* 隊員的名片：念語詞、第一次和現在的筆跡、裝備、出招給你看 */
  function card(o) {
    var m = bag.book[o.k] || Object.assign({}, Mon.extra(o.ch, o.f, 10), { n: o.n + '怪', col: o.col }), inks = (store.ink[o.id] || []).slice(), num = o.kd === 'num' || o.kd === 'dig', first = inks.length ? inks[0] : [o.d, o.ink0], w = word(o), last = [], busy = false, nx = o.lv < 6; F.snd('boing');
    var p = Sheet.panel({ cls: 'card1', close: true, html: '<div class="stage" style="--mc:' + Mon.color(o) + '"><span class="me"></span><span class="foe"></span></div><h3>' + (num ? o.n + '小隊' : '「' + o.ch + '」') + '<small>Lv.' + o.lv + '</small></h3>' + (num ? '' : '<p class="wd"><button type="button" class="say2" aria-label="念給我聽">🔊</button>' + w + '</p>') + '<ul class="gears">' + [1, 2, 3, 4, 5, 6].map(function (i) { return '<li class="' + (i <= o.lv ? 'on' : i === o.lv + 1 ? 'nx' : '') + '">' + Crew.GEAR[i].svg + '<small>' + Crew.GEAR[i].n + '</small></li>'; }).join('') + '</ul><div class="heal"><div><span class="ba"><i>' + (first[1] ? Pad.svg(first[1], { width: 5 }) : '') + '<small>第一次</small></i></span><em>→</em><span class="ba"><i class="now">' + Pad.svg(o.ink, { width: 5 }) + '<small>現在</small></i></span></div></div><p class="tip">' + dayName(o.d) + '入隊' + (o.t > 1 ? '，一次寫對 ' + o.t + ' 天' : '') + (nx ? '。睡醒那天再寫對，就有' + Crew.GEAR[o.lv + 1].n + '。' : '。最高級！') + '</p><div class="btns"><button type="button" class="act">出招！</button></div>' });
    var me = $('.me', p.body), foe = $('.foe', p.body); function rest() { me.innerHTML = spr(o, { mood: 'happy', cls: 'wave' }); foe.innerHTML = Mon.svg(m, 'idle', { belly: m.ch || '' }); foe.style.cssText = ''; } rest();
    async function act() { if (busy) return; busy = true; me.innerHTML = spr(o, { mood: 'fierce' }); var mv = Moves.pick(o.lv, { num: num, board: o.w, last: last, seed: last.length, ink: o.ink }), yell = !!Game.yell && Game.yell(o, me, foe, 1), r = await Moves.run(mv, me, foe, { txt: num ? '123' : '' }); last.push(mv); var a = F.at(foe); F.snd('hit'); F.burst(a[0], a[1], { n: 12, colors: [Mon.color(o), '#ffd23e', '#fff'], spread: 90 }); if (!yell) shoutName(Moves.LIST[mv].n, [innerWidth / 2, F.at(me)[1]], 130); Mon.mood(foe, r.out === 'flat' ? 'flat' : 'hit'); foe.style.transform = r.out === 'flat' ? 'scale(1.3,.25)' : 'translateX(20px) rotate(24deg)'; Moves.rest(me, 280); await F.wait(720); if (me.isConnected) rest(); busy = false; }
    $('.act', p.body).onclick = act; if ($('.say2', p.body)) $('.say2', p.body).onclick = function () { speak(w); }; me.onclick = act; setTimeout(act, 350); if (!num) speak(w); p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); }); Game.run('card', { o: o, p: p });
  }
  function jar1(o) {
    var fam = Mon.FAM[o.f], t = Mon.info((o.ch || '')[0] || ''), mate = crew.team[o.key]; F.snd('boing');
    var p = Sheet.panel({ cls: 'card1', close: true, html: '<div class="stage" style="--mc:' + fam.b + '">' + (mate ? '<span class="me">' + spr(mate, { mood: 'happy', cls: 'cheer' }) + '</span>' : '') + '<span class="foe">' + Mon.svg(o, o.crown ? 'happy' : 'smirk', { belly: o.ch, crown: !!o.crown, band: o.hurt && !o.crown ? 1 : 0 }) + '</span></div><h3>' + o.n + '<small>' + fam.name + '</small></h3><p>' + fam.say + '</p><ul class="facts">' + (o.f !== 'num' && o.ch.length === 1 ? '<li>部首 <b>' + (o.bs || '？') + '</b></li><li><b>' + o.tot + '</b> 畫</li>' : '') + (o.un ? '<li>' + o.un + '</li>' : '') + (t.w.length && o.ch.length === 1 ? '<li>' + t.w.slice(0, 3).join('・') + '</li>' : '') + '<li>' + dayName(o.d) + '抓到</li></ul><p class="tip">' + (o.crown ? '輸了兩天，服氣了，不會再搗蛋。' : '改天再打贏牠一次，牠就會服氣。') + '</p>' });
    p.el.addEventListener('click', function (e) { if (e.target === p.el) p.close(); });
  }

  // 給自動檢查用的：每一版都要留著
  window.__paperTest = { start: start, hand: hand, home: home, state: function () { return phase; } };
  Object.assign(Game, { draft: half0, handed: handed, lazy: lazy, stuck: stuck, again: again, keep: keep, shut: shut, store: store, crew: crew, bag: bag, save: save, home: home, start: start, clean: clean, go: go, deep: deep, bar: bar, foot: foot, anim: anim, el: el, $: $, $$: $$, team: team, napping: napping, spr: spr, nap: nap, capSvg: capSvg, capLv: capLv, capNext: capNext, tag: tag, word: word, speak: speak, boss: boss, turn: turn, bossAt: function (i) { return bossAt(BOSS[i]); }, letter: letter, bubble: bubble, sayAt: sayAt, shoutName: shoutName, card: card, roster: roster, recruit: recruit, capture: capture, back: back, dayName: dayName, see: see, pace: pace, peek: peek, cheer: cheer, bankCard: SRS_CARD, pips: pips, names: names, books: books, look1: look1, stand: stand, BOSS: BOSS, SUBJ: P.SUBJ, make: make, lvUp: lvUp, blank: function () { return sh ? sh.blank().length : 0; }, deck: deck, sync: sync, left: left, keep: keep, star: star, hurt: hurt, combo: combo });
  [['sh', function () { return sh; }], ['cur', function () { return cur; }], ['st', function () { return st; }], ['today', function () { return today; }], ['phase', function () { return phase; }]].forEach(function (x) { Object.defineProperty(Game, x[0], { get: x[1] }); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { home(); }); else home(); // 外掛的檔案排在後面，等它們都載入
})();
