const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }
  });
  const page = await context.newPage();
  
  // 首頁
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/opt/cursor/artifacts/before-index-390px.png', fullPage: true });
  console.log('✓ 首頁截圖完成');
  
  // 錯題大挑戰頁
  await page.goto('file://' + path.join(__dirname, 'mistakes/index.html'));
  await page.waitForTimeout(500);
  await page.screenshot({ path: '/opt/cursor/artifacts/before-mistakes-390px.png', fullPage: true });
  console.log('✓ 錯題大挑戰頁截圖完成');
  
  await browser.close();
  console.log('✓ 改動前截圖完成');
})();
