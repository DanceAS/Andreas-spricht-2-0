const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const origin=process.env.AS_PREVIEW_ORIGIN||'http://127.0.0.1:3001';
const base=origin+'/bordeaux/portfolio-vorschau/';
const out=path.resolve('work/portfolio/evidence');fs.mkdirSync(out,{recursive:true});
const books=JSON.parse(fs.readFileSync('bordeaux/portfolio-vorschau/books.json','utf8'));
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const c=await b.newContext();const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const widths=[320,390,600,768,1024,1440],routes=['',...books.map(b=>b.slug+'/'),'startseite/'];
 const results={wordpressTested:false,realSafariTested:false,coverFilesAvailable:books.every(b=>fs.existsSync('bordeaux/portfolio-vorschau/assets/'+b.cover)),footerTargetVerified:false,datesIncomplete:books.filter(b=>!b.published).map(b=>b.slug),layouts:[],audio:[],links:0};
 try{
  for(const route of routes){for(const width of widths){
   await p.setViewportSize({width,height:1000});assert((await p.goto(base+route)).ok());
   assert.equal(await p.locator('header nav a').count(),4);assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow '+width);
   if(route!=='startseite/'){
    const palette=await p.evaluate(()=>{
     const selectors=['header','.portfolio-intro','.portfolio-editorial','.portfolio-function','footer'];
     return selectors.map(s=>({selector:s,color:getComputedStyle(document.querySelector(s)).backgroundColor}));
    });
    assert.deepEqual(palette.map(x=>x.color),['rgb(250, 245, 238)','rgb(240, 229, 227)','rgb(250, 245, 238)','rgb(89, 31, 48)','rgb(250, 245, 238)']);
    for(const section of ['.portfolio-intro','.portfolio-editorial','.portfolio-function']){const box=await p.locator(section).boundingBox();assert(Math.abs(box.x)<1);assert(Math.abs(box.width-width)<1);}
    for(const frame of await p.locator('.cover-frame').all()){
     const box=await frame.boundingBox();assert(Math.abs(box.width-box.height)<1);
     if(width<=600){const parentWidth=await frame.evaluate(e=>e.parentElement.getBoundingClientRect().width);assert(Math.abs(box.width/parentWidth-.7)<.015);}
    }
    assert.equal(await p.locator('footer').getByText('Andreas spielt auch.',{exact:true}).count(),1);
   }
   if(!route){
    assert.equal(await p.locator('h1').textContent(),'Meine Hörbuchproduktionen');assert.equal(await p.locator('.portfolio-claim').innerText(),'Geschichten, erzählt von Menschen für Menschen.');
    assert.equal(await p.locator('.portfolio-card').count(),3);const cols=await p.locator('.portfolio-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(cols,width<=600?1:2);
    const card=p.locator('.portfolio-card').filter({has:p.getByRole('heading',{name:'Dialoge höherer Art',exact:true})});assert.equal(await card.locator('.speaker').innerText(),'Sprecher: Ernst Scharrer');assert.equal(await card.locator('.production-credit').innerText(),'Audiorestaurierung: Andreas Scharrer');
   }
   if(route==='dialoge-hoeherer-art/'){
    assert.equal(await p.locator('.personal-note').innerText(),books.find(b=>b.slug==='dialoge-hoeherer-art').note);
    assert.equal(await p.locator('audio').count(),0);assert.match(await p.locator('.missing-audio').innerText(),/Originalstimme von Ernst Scharrer/);
    assert.equal(await p.locator('.detail-copy .speaker').innerText(),'Sprecher: Ernst Scharrer');
   }
   if(route==='startseite/'){assert.equal(await p.locator('#hoerbuecher .book').count(),2);assert.equal(await p.getByRole('link',{name:'Alle Hörbücher ansehen'}).count(),1);assert.equal(await p.locator('#released-books h4').innerText(),'Die letzte Vorstellung');assert.equal(await p.locator('#released-books .author a').getAttribute('href'),'https://simon-harth.de/');}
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
  await p.goto(base+'die-letzte-vorstellung/');const author=p.locator('.detail-copy .author a');
  const normal=await author.evaluate(e=>({color:getComputedStyle(e).color,weight:getComputedStyle(e).fontWeight,decoration:getComputedStyle(e).textDecorationLine,size:getComputedStyle(e).fontSize}));
  assert.equal(normal.color,'rgb(120, 107, 112)');assert.equal(normal.weight,'400');assert.equal(normal.size,'24px');assert.match(normal.decoration,/underline/);
  await author.hover();assert.equal(await author.evaluate(e=>getComputedStyle(e).color),'rgb(89, 31, 48)');results.authorLinkStyle=normal;
  const luminance=rgb=>rgb.match(/\d+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const bg=await p.locator('.portfolio-intro').evaluate(e=>getComputedStyle(e).backgroundColor);
  const contrast=(luminance(bg)+.05)/(luminance(normal.color)+.05);assert(contrast>=3&&parseFloat(normal.size)>=24);results.authorContrastOnLightBordeaux=contrast;
  assert.deepEqual(errors,[]);results.paletteAndFullBleed=true;results.mobileCoverWidthPercent=70;
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
