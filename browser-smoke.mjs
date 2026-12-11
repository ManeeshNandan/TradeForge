import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
 const page=await browser.newPage({viewport});const size=viewport.width>500?'desktop':'mobile';const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8080/',{waitUntil:'networkidle'});
 await page.locator('#price').waitFor();assert.match(await page.locator('#price').innerText(),/USDT/);
 assert.ok(await page.locator('#scan-body tr').count()===10);
 await page.screenshot({path:'screenshots/'+size+'-dashboard.png',animations:'disabled'});
 await page.locator('#scanner-panel').screenshot({path:'screenshots/'+size+'-scanner.png',animations:'disabled'});
 await page.locator('#qty').fill('0.01');await page.locator('#buy').click();assert.match(await page.locator('#notice').innerText(),/Simulated fill/);
 await page.locator('#sell').click();assert.match(await page.locator('#history').innerText(),/SELL/);
 await page.locator('#strategy-preview').click();assert.match(await page.locator('#strategy-result').innerText(),/closed candles/);
 await page.locator('#bt-run').click();assert.ok(await page.locator('#bt-metrics .metric').count()===9);
 await page.locator('#backtest-panel').screenshot({path:'screenshots/'+size+'-backtest.png',animations:'disabled'});
 await page.locator('#risk-calculate').click();assert.ok(await page.locator('#risk-result .metric').count()===6);
 await page.locator('#journal-text').fill('Browser smoke test');await page.locator('#journal-add').click();assert.match(await page.locator('#journal-list').innerText(),/Browser smoke test/);
 await page.locator('#opt-calculate').click();assert.ok(await page.locator('#opt-greeks .metric').count()===6);
 await page.locator('#options-panel').screenshot({path:'screenshots/'+size+'-options.png',animations:'disabled'});
 await page.locator('#rp-load').click();await page.locator('#rp-buy').click();await page.locator('#rp-step').click();assert.match(await page.locator('#rp-history').innerText(),/BUY/);
 await page.locator('#theme').click();assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('light')));
 await page.reload({waitUntil:'networkidle'});assert.match(await page.locator('#history').innerText(),/SELL/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page must not overflow horizontally');
 assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close()}
