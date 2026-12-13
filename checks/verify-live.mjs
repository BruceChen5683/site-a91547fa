import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
const origin=new URL(process.env.SHIPSITE_URL).origin, engine=process.env.SHIPSITE_BROWSER||'chromium';
const browser=await ({chromium,webkit}[engine]).launch(), controls=[], overflow=[],consoleErrors=[],failedRequests=[];
const samples=[['上海','shanghai-jiahui','internationaloffice@jiahui.com','5339 3393'],['上海','shanghai-ufh','English appointment guide','400 639 3900'],['北京','beijing-ufh','4008919191@ufh.com.cn','5927 7000'],['北京','beijing-pumch','+86-10-69156699','No verified alternative at this hospital']];
try{for(const width of engine==='chromium'?[1440,390]:[1440]){
 const context=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390});
 if(width===390)await context.addInitScript(()=>{delete Navigator.prototype.gpu});
 const page=await context.newPage();page.on('pageerror',e=>consoleErrors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))consoleErrors.push(m.text())});page.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400)failedRequests.push([r.status(),r.url()])});page.on('requestfailed',r=>{if(r.url().startsWith(origin+'/'))failedRequests.push([r.failure()?.errorText,r.url()])});
 for(const path of ['/','/about/','/privacy/','/terms/','/cookies/','/contact/']){await page.goto(origin+path);if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflow.push([path,width]);if(path==='/'){
  if(engine==='chromium')await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
  const form=page.getByRole('form',{name:'Find your hospital contact'}),channel=form.locator('#channel'),output=page.locator('[data-tool-output="booking-finder"]'),run=form.locator('[data-tool-run="booking-finder"]'),copy=page.getByRole('button',{name:'Copy inquiry checklist'});
  assert.ok(await run.isEnabled());await run.click();await form.getByRole('alert').waitFor();let previous='';
  for(const [c,id,contact,backup] of samples){
    const city=form.locator(`input[name=city][value="${c}"]`);
    if(c!==previous){
      await city.check();assert.equal(await output.count(),0);assert.equal(await channel.locator('option').count(),3);previous=c;
      await run.click();await output.waitFor();
      for(const [key,,address] of samples)assert.equal((await output.innerText()).includes(address),key===c);
    }
    await channel.selectOption(id);await output.waitFor();const questions=page.locator('#questions'),text=await questions.inputValue();
    for(const part of [c==='上海'?'Shanghai':'Beijing',contact,backup,'English','2026-12-11','https://'])assert.ok(text.includes(part),part);
    assert.doesNotMatch(text,/\p{Script=Han}|My appointment date/u);
    assert.ok(await output.getByRole('link',{name:contact,exact:true}).first().getAttribute('href'));
    if(width===1440){for(const el of [city,channel,run,copy,output]){const box=await el.boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=900,`desktop tool loop ${el} ${JSON.stringify(box)}`)}}
    const edited=text+'\nMy appointment date is flexible.';await questions.fill(edited);await copy.click();
    await page.getByRole('status').filter({hasText:/Checklist copied|copy it manually/}).waitFor();
    if(engine==='chromium')assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),edited);
    controls.push({name:id,ok:true,detail:`${width}px, city filter, checklist and copy`});
  }
 }else if(path==='/contact/'){const form=page.locator('[data-shipsite-contact]');await form.locator('select').selectOption('missing_channel');await form.locator('[name=email]').fill('qa@example.org');await form.locator('textarea').fill('Verification: please check the hospital booking contacts. No reply needed.');const saved=page.waitForResponse(r=>r.url()===origin+'/api/_site/contact'&&r.request().method()==='POST');await form.locator('[type=submit]').click();assert.equal((await saved).status(),201);await form.getByRole('status').filter({hasText:'Message saved for the editors.'}).waitFor();controls.push({name:'contact',ok:true,detail:`${width}px, saved`})}}
 await context.close();}}
catch(error){controls.push({name:'verification',ok:false,detail:String(error)});process.exitCode=1}finally{await browser.close()}
if(overflow.length||consoleErrors.length||failedRequests.length)process.exitCode=1;console.log('VERIFY_LIVE '+JSON.stringify({controls,overflow,consoleErrors,failedRequests}));
