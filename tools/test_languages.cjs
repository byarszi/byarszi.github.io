const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const origin = 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const pages=fs.readdirSync('.').filter(p=>p.endsWith('.html')).sort();
  const locs=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  assert.equal(pages.length,21);assert.equal(locs.length,42);assert.equal(new Set(locs).size,42);
  for(const p of pages){
   const suffix=p==='index.html'?'':p;
   for(const lang of ['hu','en']){
    const path=(lang==='en'?'/en/':'/')+suffix;
    assert.equal((await page.goto(origin+path)).status(),200);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    const canonical='https://byarszi.app'+path;
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),canonical);
    assert.ok(locs.includes(canonical));
    for(const l of ['hu','en','x-default'])assert.equal(await page.locator('link[hreflang="'+l+'"]').getAttribute('href'),'https://byarszi.app'+(l==='en'?'/en/':'/')+suffix);
    const other=lang==='en'?'hu':'en';
    await page.locator('[data-language="'+other+'"]').click();
    await page.waitForURL(origin+(other==='en'?'/en/':'/')+suffix);
    assert.equal(await page.locator('html').getAttribute('lang'),other);
    console.log('PASS',path);
   }
   await page.goto(origin+'/'+suffix+'?lang=en');
   await page.waitForURL(origin+'/en/'+suffix);
  }
  for(const p of ['chrips','radiomester','swiftcalc','swiftcalling','swiftpix','tuzoltonaptar'])for(const prefix of ['/','/en/']){
   await page.goto(origin+prefix+p+'.html');
   const gallery=page.locator('.screenshot-link:visible');
   assert.equal(await gallery.count(),p==='chrips'?6:9);
   await gallery.first().click();
   await page.locator('.screenshot-dialog').waitFor({state:'visible'});
   await page.locator('[data-gallery-next]').click();
   await page.locator('[data-gallery-close]').click();
   await page.locator('.screenshot-dialog').waitFor({state:'hidden'});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: 42 pages, 42 switches, 21 redirects, 12 galleries');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
