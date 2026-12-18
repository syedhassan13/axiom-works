import { chromium } from 'playwright-core';
import {strict as assert} from 'node:assert';
const b=await chromium.launch({executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const base=process.env.BASE||'http://127.0.0.1:3471';
try {
for(const width of [1360,390,768]){
 const p=await b.newPage({viewport:{width,height:920}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(8000);
 const check=async page=>{
   await p.waitForTimeout(500);
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   console.log(width,page,overflow,errors);
   if(process.env.SHOTS)await p.screenshot({path:page+width+'.png',fullPage:true});
   assert.equal(overflow,0);assert.deepEqual(errors,[]);
 };
 await p.goto(base);
 await p.getByTestId('name').waitFor();
 await check('landing');await p.getByTestId('name').fill('Sam');
 await p.locator('.cover.physics').click();
 await p.locator('.single').waitFor();
 await check('world');
 await p.locator('[data-testid^=loc-]').first().click();
 await p.locator('.location').waitFor();
 await check('location');
 await p.locator('a[href^="/game/"]').first().click();
 await p.locator('.game-root').waitFor();
 await p.getByTestId('start-mission').waitFor();
 await check('game');
 await p.getByTestId('start-mission').click();
 await check('playing');
 for(const route of ['home','modes','progress','worlds','profile']){
   await p.goto(base+'/'+route+'/'); await p.locator('#main').waitFor();await check(route);
 }
 await p.goto(base);assert.match(await p.getByTestId('continue').innerText(),/Sam/);await p.close();
}
}finally{await b.close()}
