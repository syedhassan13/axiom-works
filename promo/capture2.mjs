import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:1366,height:900}});p.setDefaultTimeout(8000);
const base='http://127.0.0.1:3471/',id=x=>p.getByTestId(x),shot=x=>p.screenshot({path:x+'.png'});
try{
await p.goto(base);await id('enter').click();await p.waitForURL('**/worlds/');
async function open(g,m){await p.goto(base+'game/?g='+g+'&m='+m);await id('start-mission').click();await p.waitForTimeout(350)}
await open('precision-lab','vernier');await id('lc-input').fill('0.1');await id('lc-check').click();await id('close-jaws').click();await id('reading-input').fill(await id('vernier').getAttribute('data-reading'));await id('log-reading').click();await id('pickup').click();await shot('v0');await id('close-jaws').click();await shot('v1');
await open('wave-works','wave');
for(let i=0;i<=15;i++){await id('A').evaluate((el,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}))},.5+i*.1);await shot('m'+i)}
await open('robot-academy','basics');await id('code').fill('for i in range(4):\n    move()');await shot('r0');await id('run-code').click();for(let i=1;i<=12;i++)await shot('r'+i);
await p.goto(base);await p.locator('.poster').waitFor();await p.evaluate(()=>document.fonts.ready);await shot('home');
for(let name of ['axi','icon']){await p.goto(base+name+'.svg');await p.locator('svg').screenshot({path:name+'.png',omitBackground:true})}
}finally{await b.close()}

