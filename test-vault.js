const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('開始測試錯題封印寶箱...');
  
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }
  });
  const page = await context.newPage();
  
  // 測試首頁
  console.log('1. 測試首頁是否有寶箱入口...');
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.waitForTimeout(500);
  const vaultLinkOnIndex = await page.$('#vault, a[href="vault/"]');
  if (vaultLinkOnIndex) {
    console.log('   ✓ 首頁有寶箱入口');
  } else {
    console.log('   ✗ 首頁找不到寶箱入口');
  }
  await page.screenshot({ path: '/opt/cursor/artifacts/after-index-390px.png', fullPage: true });
  
  // 測試錯題大挑戰頁
  console.log('2. 測試錯題大挑戰頁是否有寶箱入口...');
  await page.goto('file://' + path.join(__dirname, 'mistakes/index.html'));
  await page.waitForTimeout(500);
  const vaultLinkOnMistakes = await page.$('a[href="../vault/"]');
  if (vaultLinkOnMistakes) {
    console.log('   ✓ 錯題大挑戰頁有寶箱入口');
  } else {
    console.log('   ✗ 錯題大挑戰頁找不到寶箱入口');
  }
  await page.screenshot({ path: '/opt/cursor/artifacts/after-mistakes-390px.png', fullPage: true });
  
  // 測試寶箱頁面
  console.log('3. 測試寶箱頁面...');
  await page.goto('file://' + path.join(__dirname, 'vault/index.html'));
  await page.waitForTimeout(1000);
  
  // 檢查是否有 JavaScript 錯誤
  const errors = [];
  page.on('pageerror', error => {
    errors.push(error.message);
  });
  
  // 檢查基本元素
  const title = await page.textContent('h1');
  console.log('   頁面標題:', title);
  
  const sealedCount = await page.textContent('#sealedCount');
  const monsterCount = await page.textContent('#monsterCount');
  console.log('   已封印數量:', sealedCount);
  console.log('   小怪物數量:', monsterCount);
  
  // 檢查空狀態
  const emptyState = await page.$('#emptyState');
  const emptyVisible = await emptyState.isVisible();
  console.log('   空狀態顯示:', emptyVisible ? '是（正常，因為沒有資料）' : '否');
  
  // 截圖空狀態
  await page.screenshot({ path: '/opt/cursor/artifacts/vault-empty-390px.png', fullPage: true });
  console.log('   ✓ 寶箱頁面空狀態截圖完成');
  
  // 模擬有資料的情況
  console.log('4. 模擬有資料的情況...');
  await page.evaluate(() => {
    // 模擬一些資料
    const mockStudyData = {
      v: 1,
      cards: {
        'cn1:1:阿': { b: 5, due: 100, n: 3, ok: 3, ng: 0, last: 95, res: 'ok' },
        'ma1:div1': { b: 4, due: 101, n: 2, ok: 2, ng: 0, last: 94, res: 'ok' },
        'na1:m1a': { b: 2, due: 102, n: 1, ok: 0, ng: 1, last: 101, res: 'fail' }
      },
      days: {},
      set: { newPerDay: 8, cap: 20, off: {}, on: {} }
    };
    
    const mockMistakesData = {
      v: 1,
      items: {
        'S01': { a: [['2026-11-20 10:00', 0], ['2026-11-21 10:00', 1], ['2026-11-22 10:00', 1]] },
        'C01': { a: [['2026-11-20 11:00', 0], ['2026-11-21 11:00', 1]] },
        'M01': { a: [['2026-11-20 12:00', 0]] }
      }
    };
    
    localStorage.setItem('studyReviewV1', JSON.stringify(mockStudyData));
    localStorage.setItem('mistakesV1', JSON.stringify(mockMistakesData));
  });
  
  await page.reload();
  await page.waitForTimeout(1000);
  
  const sealedCountWithData = await page.textContent('#sealedCount');
  const monsterCountWithData = await page.textContent('#monsterCount');
  console.log('   已封印數量（有資料）:', sealedCountWithData);
  console.log('   小怪物數量（有資料）:', monsterCountWithData);
  
  const emptyStateWithData = await page.$('#emptyState');
  const emptyVisibleWithData = await emptyStateWithData.isVisible();
  console.log('   空狀態顯示（有資料）:', emptyVisibleWithData ? '是（不正常）' : '否（正常）');
  
  // 截圖有資料狀態
  await page.screenshot({ path: '/opt/cursor/artifacts/vault-with-data-390px.png', fullPage: true });
  console.log('   ✓ 寶箱頁面有資料狀態截圖完成');
  
  // 檢查 console 錯誤
  if (errors.length > 0) {
    console.log('\n⚠ JavaScript 錯誤:');
    errors.forEach(err => console.log('  -', err));
  } else {
    console.log('\n✓ 沒有 JavaScript 錯誤');
  }
  
  await browser.close();
  console.log('\n✓ 測試完成！所有截圖已儲存到 /opt/cursor/artifacts/');
})();
