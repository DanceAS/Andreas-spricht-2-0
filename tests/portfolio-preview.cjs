const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto');
const origin=process.env.AS_PREVIEW_ORIGIN||'http://127.0.0.1:3001';
const base=origin+'/bordeaux/portfolio-vorschau/';
const out=path.resolve('work/portfolio/evidence');fs.mkdirSync(out,{recursive:true});
const books=JSON.parse(fs.readFileSync('bordeaux/portfolio-vorschau/books.json','utf8'));
const manifest=JSON.parse(fs.readFileSync('docs/portfolio/evidence/cover-originals.json','utf8'));
for(const [name,file] of Object.entries(manifest.files)){
 const bytes=fs.readFileSync('bordeaux/portfolio-vorschau/assets/'+name);
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),file.sha256);
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const c=await b.newContext();const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const widths=[320,390,600,768,1024,1440],routes=['',...books.map(b=>b.slug+'/'),'startseite/','impressum/','datenschutz/'];
 const results={wordpressTested:false,realSafariTested:false,coverFilesAvailable:true,originalCoverHashesMatch:true,externalTargetsReachabilityTested:false,datesIncomplete:books.filter(b=>!b.published).map(b=>b.slug),layouts:[],audio:[],links:0};
 let commonFooter;
 try{
  for(const route of routes){for(const width of widths){
   await p.setViewportSize({width,height:1000});assert((await p.goto(base+route)).ok());await p.mouse.move(0,0);
   assert.equal(await p.locator('header nav a').count(),4);assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
   await p.evaluate(async()=>{for(const image of document.images){image.loading='eager';await image.decode();}});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow '+width);
   assert.equal(await p.locator('.cover-pending,.footer-link-pending').count(),0);
   const footer=await p.locator('footer').evaluate(f=>({text:f.innerText.replace(/\s+/g,' ').trim(),links:[...f.querySelectorAll('a')].map(a=>({href:a.href,text:a.textContent.trim(),target:a.target,rel:a.rel}))}));
   if(!commonFooter)commonFooter=footer;else assert.deepEqual(footer,commonFooter,'Footer differs on '+route);
   assert.equal(await p.locator('footer').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(250, 245, 238)');
   const actor=p.getByRole('link',{name:'Andreas spielt auch.',exact:true});assert.equal(await actor.count(),1);
   assert.equal(await actor.getAttribute('href'),'https://andreas-scharrer.info/');assert.equal(await actor.getAttribute('target'),'_blank');assert.match(await actor.getAttribute('rel'),/noopener/);
   assert.deepEqual(await actor.evaluate(e=>({color:getComputedStyle(e).color,weight:getComputedStyle(e).fontWeight})),{color:'rgb(120, 107, 112)',weight:'400'});
   if(width===1440){await actor.hover();assert.equal(await actor.evaluate(e=>getComputedStyle(e).color),'rgb(89, 31, 48)');await p.mouse.move(0,0);}
   const legal=['impressum/','datenschutz/'].includes(route);
   if(route!=='startseite/'&&!legal){
    const palette=await p.evaluate(()=>['header','.portfolio-intro','.portfolio-editorial','.portfolio-function','footer'].map(s=>getComputedStyle(document.querySelector(s)).backgroundColor));
    assert.deepEqual(palette,['rgb(250, 245, 238)','rgb(240, 229, 227)','rgb(250, 245, 238)','rgb(89, 31, 48)','rgb(250, 245, 238)']);
    for(const section of ['.portfolio-intro','.portfolio-editorial','.portfolio-function']){const box=await p.locator(section).boundingBox();assert(Math.abs(box.x)<1);assert(Math.abs(box.width-width)<1);}
    for(const frame of await p.locator('.cover-frame').all()){
     const box=await frame.boundingBox();assert(Math.abs(box.width-box.height)<1);
     if(width<=600){const parentWidth=await frame.evaluate(e=>e.parentElement.getBoundingClientRect().width);assert(Math.abs(box.width/parentWidth-.7)<.015);}
    }
   }
   for(const image of await p.locator('.cover-frame img,.home-released-cover img').all()){
    const meta=await image.evaluate(e=>({width:e.naturalWidth,height:e.naturalHeight,fit:getComputedStyle(e).objectFit,filter:getComputedStyle(e).filter}));assert.deepEqual(meta,{width:800,height:800,fit:'contain',filter:'none'});
    const box=await image.boundingBox();assert(Math.abs(box.width-box.height)<1);
   }
   if(!route){
    assert.equal(await p.locator('h1').textContent(),'Meine Hörbuchproduktionen');assert.equal(await p.locator('.portfolio-claim').innerText(),'Geschichten, erzählt von Menschen für Menschen.');
    assert.equal(await p.locator('.portfolio-card').count(),3);assert.equal(await p.locator('.cover-frame img').count(),3);
    const cols=await p.locator('.portfolio-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(cols,width<=600?1:2);
    if(width>600){const links=p.locator('.portfolio-card > .text-link');const first=await links.nth(0).boundingBox(),second=await links.nth(1).boundingBox();assert(Math.abs(first.y-second.y)<1,'Unaligned discovery links at '+width);}
    assert.equal(await p.locator('.portfolio-gallery').evaluate(e=>getComputedStyle(e).paddingBottom),width<=600?'36px':'48px');
    const card=p.locator('.portfolio-card').filter({has:p.getByRole('heading',{name:'Dialoge höherer Art',exact:true})});assert.equal(await card.locator('.speaker').innerText(),'Sprecher: Ernst Scharrer');assert.equal(await card.locator('.production-credit').innerText(),'Audiorestaurierung: Andreas Scharrer');
   }
   if(route==='dialoge-hoeherer-art/'){
    assert.equal(await p.locator('.personal-note').innerText(),books.find(b=>b.slug==='dialoge-hoeherer-art').note);assert.equal(await p.locator('audio').count(),0);assert.match(await p.locator('.missing-audio').innerText(),/Originalstimme von Ernst Scharrer/);
   }
   if(route==='startseite/'){assert.equal(await p.locator('#hoerbuecher .book').count(),2);assert.equal(await p.getByRole('link',{name:'Alle Hörbücher ansehen'}).count(),1);assert.equal(await p.locator('#released-books h4').innerText(),'Die letzte Vorstellung');assert.equal(await p.locator('.home-released-cover img').count(),1);}
   if([390,1024,1440].includes(width)){await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0);});await p.screenshot({path:path.join(out,(route.replaceAll('/','')||'overview')+'-'+width+'.png'),fullPage:true});}
   results.layouts.push({route,width});
  }
  await p.goto(base+route);for(const a of await p.locator('a[href]').all()){
   const href=await a.getAttribute('href');if(href.startsWith('mailto:')||href.startsWith('tel:')||href.startsWith('#'))continue;
   if(/^https?:/.test(href)){if(!await a.evaluate(e=>!!e.closest('.legal-content'))){assert.equal(await a.getAttribute('target'),'_blank');assert.match(await a.getAttribute('rel'),/noopener/);}continue;}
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
  assert.deepEqual(errors,[]);results.paletteAndFullBleed=true;results.mobileCoverWidthPercent=70;results.footerIdenticalAcrossRoutes=true;results.footerLinkStyleAndHover=true;results.discoveryLinksAligned=true;results.galleryBottomPadding={desktop:48,mobile:36};
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
 }catch(e){await p.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw e;}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
