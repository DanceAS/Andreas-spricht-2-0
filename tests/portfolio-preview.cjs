const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const origin=process.env.AS_PREVIEW_ORIGIN||'http://127.0.0.1:3000';
const base=origin+'/bordeaux/portfolio-vorschau/';
const out=path.resolve('work/portfolio/evidence');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const c=await b.newContext();const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const widths=[320,390,768,1024,1440],routes=['','die-letzte-vorstellung/','watschlawanen/','startseite/'];
 const results={wordpressTested:false,coverFilesAvailable:false,layouts:[],audio:[],links:0};
 try{
  for(const route of routes){for(const width of widths){
   await p.setViewportSize({width,height:1000});assert((await p.goto(base+route)).ok());
   assert.equal(await p.locator('header nav a').count(),4);assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow '+width);
   if(!route){assert.equal(await p.locator('.portfolio-card').count(),2);const cols=await p.locator('.portfolio-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(cols,width<=600?1:2);}
   if(route==='startseite/'){assert.equal(await p.locator('#hoerbuecher .book').count(),2);assert.equal(await p.getByRole('link',{name:'Alle Hörbücher ansehen'}).count(),1);assert.equal(await p.locator('#released-books h4').innerText(),'Die letzte Vorstellung');assert.equal(await p.locator('#released-books .author a').getAttribute('href'),'https://simon-harth.de/');}
   if(route!=='startseite/'){for(const frame of await p.locator('.cover-frame').all()){const box=await frame.boundingBox();assert(Math.abs(box.width-box.height)<1);}}
   if([390,1024,1440].includes(width))await p.screenshot({path:path.join(out,(route.replaceAll('/','')||'overview')+'-'+width+'.png'),fullPage:true});
   results.layouts.push({route,width});
  }
  await p.goto(base+route);for(const a of await p.locator('a[href]').all()){
   const href=await a.getAttribute('href');if(href.startsWith('mailto:')||href.startsWith('#'))continue;
   if(/^https?:/.test(href)){assert.equal(await a.getAttribute('target'),'_blank');assert.match(await a.getAttribute('rel'),/noopener/);continue;}
   const response=await c.request.get(new URL(href,p.url()).href);assert(response.ok(),href);results.links++;
  }
  }
  for(const route of ['die-letzte-vorstellung/','watschlawanen/']){
   await p.goto(base+route);const audio=p.locator('audio');assert.equal(await audio.getAttribute('autoplay'),null);assert.equal(await audio.getAttribute('controls'),'');
   await audio.evaluate(a=>a.play());await p.waitForFunction(()=>document.querySelector('audio').currentTime>.1);
   await audio.evaluate(a=>{a.pause();a.currentTime=a.duration*.5;});await p.waitForFunction(()=>{const a=document.querySelector('audio');return !a.seeking&&Math.abs(a.currentTime-a.duration*.5)<.5;});results.audio.push({route,playPauseSeek:true});
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
