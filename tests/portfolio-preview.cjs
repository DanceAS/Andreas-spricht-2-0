const {chromium,webkit}=require('playwright');
const engine=process.env.AS_BROWSER||'chromium';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto');
const origin=process.env.AS_PREVIEW_ORIGIN||'http://127.0.0.1:3001';
const base=origin+'/bordeaux/portfolio-vorschau/';
const out=path.resolve('work/portfolio/evidence/'+engine);fs.mkdirSync(out,{recursive:true});
const books=JSON.parse(fs.readFileSync('bordeaux/portfolio-vorschau/books.json','utf8'));
const manifest=JSON.parse(fs.readFileSync('docs/portfolio/evidence/cover-originals.json','utf8'));
for(const [name,file] of Object.entries(manifest.files)){
 const bytes=fs.readFileSync('bordeaux/portfolio-vorschau/assets/'+name);
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),file.sha256);
}
(async()=>{
 const b=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{}:{...(fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium'}:{}),args:['--no-sandbox']});
 const c=await b.newContext();const p=await c.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const widths=[320,390,430,600,601,768,820,1024,1180,1280,1440],routes=['',...books.map(b=>b.slug+'/'),'startseite/','impressum/','datenschutz/'];
 const results={engine,wordpressTested:false,realSafariTested:false,coverFilesAvailable:true,originalCoverHashesMatch:true,externalTargetsReachabilityTested:false,datesIncomplete:books.filter(b=>!b.published).map(b=>b.slug),layouts:[],audio:[],links:0};
 let commonFooter;
 try{
  for(const route of routes){for(const width of widths){
   await p.setViewportSize({width,height:width===1024?768:width===1180?820:width===390?844:1024});assert((await p.goto(base+route)).ok());await p.mouse.move(0,0);
   assert.equal(await p.locator('header nav a').count(),4);assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
   await p.evaluate(async()=>{for(const image of document.images){image.loading='eager';await image.decode();}});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow '+width);
   assert.equal(await p.locator('.cover-pending,.footer-link-pending').count(),0);assert(!/Designvorschau|wird ergänzt|werden noch ergänzt|Datei noch ausstehend|Reihenfolge wird|Platzhalter/.test(await p.locator('body').innerText()));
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
     if(width<=600){const parentWidth=await frame.evaluate(e=>(e.closest('.cover-link')?.parentElement||e.parentElement).getBoundingClientRect().width);assert(Math.abs(box.width/parentWidth-.7)<.015);}
    }
   }
   for(const image of await p.locator('.cover-frame img,.home-released-cover img').all()){
    const meta=await image.evaluate(e=>({width:e.naturalWidth,height:e.naturalHeight,fit:getComputedStyle(e).objectFit,filter:getComputedStyle(e).filter}));assert.deepEqual(meta,{width:800,height:800,fit:'contain',filter:'none'});
    const box=await image.boundingBox();assert(Math.abs(box.width-box.height)<1);
   }
   if(!route){
    assert.equal((await p.locator('h1').textContent()).replaceAll('\u00ad',''),'Meine Hörbuchproduktionen');assert(await p.locator('.compound').textContent().then(t=>t.includes('\u00ad')));assert.equal(await p.locator('.portfolio-claim').innerText(),'Geschichten, erzählt von Menschen für Menschen.');
    assert.equal(await p.locator('.portfolio-card').count(),3);assert(Math.abs(parseFloat(await p.locator('.portfolio-card h2').first().evaluate(e=>getComputedStyle(e).fontSize))-(width<=600?30:Math.min(42,Math.max(32,width*.03))))<.02,'Preserve existing card-title size');assert.equal(await p.locator('.cover-frame img').count(),3);
    const cols=await p.locator('.portfolio-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(cols,width<=600?1:2);
    assert.deepEqual(await p.locator('.portfolio-card h2').allTextContents(),['Die letzte Vorstellung','Dialoge höherer Art','Die Geschichte von den Watschlawanen']);
    for(let i=0;i<books.length;i++){assert.equal(await p.locator('.cover-link').nth(i).getAttribute('href'),books[i].slug+'/');}
    if(width>600){
     for(const selector of ['.cover-link','h2','.author','.speaker','.production-credit','.card-genre','.card-duration','.text-link']){
      const first=await p.locator('.portfolio-card').nth(0).locator(':scope > '+selector).boundingBox();
      const second=await p.locator('.portfolio-card').nth(1).locator(':scope > '+selector).boundingBox();
      assert(Math.abs(first.y-second.y)<1,'Unaligned '+selector+' at '+width);
      if(selector==='.cover-link')assert(Math.abs(first.y+first.height-second.y-second.height)<1);
     }
    }
    if(width===320){
     const lines=await p.locator('.compound').evaluate(e=>{const t=e.firstChild;return [...['Hörbuch','produktionen']].map((s,i)=>{const r=document.createRange(),start=i?8:0;r.setStart(t,start);r.setEnd(t,start+s.length);return [...r.getClientRects()].map(x=>({y:x.y,width:x.width}));});});
     assert(Math.max(...lines[0].map(r=>r.y))<Math.max(...lines[1].map(r=>r.y)),'Compound must break at soft hyphen on narrow screens');
    }
    assert.equal(await p.locator('.portfolio-gallery').evaluate(e=>getComputedStyle(e).paddingBottom),width<=600?'36px':'48px');
    const card=p.locator('.portfolio-card').filter({has:p.getByRole('heading',{name:'Dialoge höherer Art',exact:true})});assert.equal(await card.locator('.speaker').innerText(),'Sprecher: Ernst Scharrer');assert.equal(await card.locator('.production-credit').innerText(),'Audiorestaurierung: Andreas Scharrer');
   }
   if(route==='dialoge-hoeherer-art/'){
    assert.equal(await p.locator('.personal-note').innerText(),books.find(b=>b.slug==='dialoge-hoeherer-art').note);assert.equal(await p.locator('audio').count(),1);assert.equal(await p.locator('.personal-heading').innerText(),'Persönliche Anmerkung');
   }
   const book=books.find(b=>route===b.slug+'/');
   if(book){
    assert.deepEqual(await p.locator('.description').allTextContents(),book.description);
    assert.equal(await p.locator('.book-facts li').nth(1).innerText(),'Hörbuchdauer: '+book.duration);
    const [y,m,d]=book.published.split('-');assert.equal(await p.locator('.book-facts li').nth(2).innerText(),'Erscheinung: '+d+'.'+m+'.'+y);
    assert.equal(await p.locator('.sources a').count(),book.platforms.length);
    for(let i=0;i<book.platforms.length;i++)assert.equal(await p.locator('.sources a').nth(i).getAttribute('href'),book.platforms[i].url);
   }
   if(route==='startseite/'){assert.equal(await p.locator('#hoerbuecher .book').count(),2);assert.equal(await p.getByRole('link',{name:'Alle Hörbücher ansehen'}).count(),1);assert.equal(await p.locator('#released-books h4').innerText(),'Die letzte Vorstellung');assert.equal(await p.locator('.home-released-cover img').count(),1);}
   if([390,1024,1440].includes(width)){await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0);});await p.screenshot({path:path.join(out,(route.replaceAll('/','')||'overview')+'-'+width+'.png'),fullPage:true});}
   results.layouts.push({route,width});
  }
  await p.goto(base+route);for(const a of await p.locator('a[href]').all()){
   const href=await a.getAttribute('href');if(href.startsWith('mailto:')||href.startsWith('tel:'))continue;
   if(href.startsWith('#')){assert(await p.evaluate(id=>!!document.getElementById(id),decodeURIComponent(href.slice(1))),href);continue;}
   if(/^https?:/.test(href)){if(!await a.evaluate(e=>!!e.closest('.legal-content'))){assert.equal(await a.getAttribute('target'),'_blank');assert.match(await a.getAttribute('rel'),/noopener/);}continue;}
   const url=new URL(href,p.url());const response=await c.request.get(url.href);assert(response.ok(),href);if(url.hash){const html=await response.text();assert(html.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),href+' missing anchor');}results.links++;
  }
  }
  await p.setViewportSize({width:768,height:1024});await p.goto(base);
  await p.locator('.portfolio-card').first().locator('h2').evaluate(e=>e.textContent+=' – Ein zusätzlicher sehr langer Titel für die Rasterprüfung');
  await p.locator('.portfolio-card').first().locator('.author').evaluate(e=>e.textContent+=' mit einem längeren Namen in mehreren Zeilen');
  for(const selector of ['h2','.author','.speaker','.production-credit','.card-genre','.card-duration','.text-link']){
   const first=await p.locator('.portfolio-card').nth(0).locator(':scope > '+selector).boundingBox(),second=await p.locator('.portfolio-card').nth(1).locator(':scope > '+selector).boundingBox();assert(Math.abs(first.y-second.y)<1,'Dynamic grid track '+selector);
  }results.longContentSharedGrid=true;
  for(const book of books){await p.goto(base);await p.locator('.cover-link[href="'+book.slug+'/"]').click();assert.equal(new URL(p.url()).pathname,new URL(base+book.slug+'/').pathname);await p.getByRole('link',{name:'← Alle Hörbücher',exact:true}).click();assert.equal(p.url(),base);}
  await p.goto(base+'startseite/');await p.locator('header a[href="#hoerbuecher"]').click();assert.equal(new URL(p.url()).hash,'#hoerbuecher');await p.locator('.home-portfolio-link a').click();assert.equal(p.url(),base);results.navigationClicked=true;
  for(const route of books.map(b=>b.slug+'/')){
   await p.goto(base+route);const audio=p.locator('audio').first();assert.equal(await audio.getAttribute('autoplay'),null);assert.equal(await audio.getAttribute('controls'),'');
   assert(await audio.evaluate(a=>a.paused));assert.equal(await audio.evaluate(a=>getComputedStyle(a).display),'none');
   const play=p.locator('.play');assert.equal(await play.count(),1);
   await play.click();await p.waitForFunction(()=>document.querySelector('audio').currentTime>.2);
   assert.match(await play.getAttribute('aria-label'),/pausieren$/);
   await play.click();assert(await audio.evaluate(a=>a.paused));
   await p.locator('input[type=range]').evaluate(r=>{r.value=50;r.dispatchEvent(new Event('input',{bubbles:true}));});
   await p.waitForFunction(()=>{const a=document.querySelector('audio');return !a.seeking&&Math.abs(a.currentTime-a.duration*.5)<.5;});
   assert.match(await p.locator('.time-row').innerText(),/Pausiert/);
   const duration=await audio.evaluate(a=>a.duration);assert(Number.isFinite(duration)&&duration>1);
   await play.click();
   await p.evaluate(()=>{const extra=document.createElement('audio');extra.src=document.querySelector('audio').src;extra.id='concurrency-test';document.body.append(extra);const button=document.createElement('button');button.id='concurrency-trigger';button.textContent='Test';button.onclick=()=>extra.play();document.body.append(button);});
   await p.locator('#concurrency-trigger').click();await p.waitForFunction(()=>document.querySelector('#concurrency-test').currentTime>.1);
   assert(await audio.evaluate(a=>a.paused),'Concurrent playback was not stopped');
   results.audio.push({route,duration,playPauseSeek:true,singlePlayback:true});
  }
  await p.goto(base+'startseite/');assert.equal(await p.locator('.player.is-enhanced').count(),3);
  await p.locator('.play').nth(0).click();await p.waitForFunction(()=>document.querySelectorAll('audio')[0].currentTime>.1);
  await p.locator('.play').nth(1).click();await p.waitForFunction(()=>document.querySelectorAll('audio')[1].currentTime>.1);
  assert(await p.locator('audio').nth(0).evaluate(a=>a.paused));
  const homeStyle=await p.locator('.play').first().evaluate(e=>({width:getComputedStyle(e).width,height:getComputedStyle(e).height,radius:getComputedStyle(e).borderRadius,color:getComputedStyle(e).color,border:getComputedStyle(e).border}));
  await p.goto(base+'die-letzte-vorstellung/');
  assert.deepEqual(await p.locator('.play').evaluate(e=>({width:getComputedStyle(e).width,height:getComputedStyle(e).height,radius:getComputedStyle(e).borderRadius,color:getComputedStyle(e).color,border:getComputedStyle(e).border})),homeStyle);
  results.playerMatchesHome=true;
  const nojs=await b.newContext({javaScriptEnabled:false});const fallback=await nojs.newPage();
  for(const book of books){await fallback.goto(base+book.slug+'/');assert(await fallback.locator('audio[controls]').isVisible());}await nojs.close();results.nativeFallback=true;
  await p.goto(base+'die-letzte-vorstellung/');const author=p.locator('.detail-copy .author a');
  const normal=await author.evaluate(e=>({color:getComputedStyle(e).color,weight:getComputedStyle(e).fontWeight,decoration:getComputedStyle(e).textDecorationLine,size:getComputedStyle(e).fontSize}));
  assert.equal(normal.color,'rgb(120, 107, 112)');assert.equal(normal.weight,'400');assert.equal(normal.size,'24px');assert.match(normal.decoration,/underline/);
  await author.hover();assert.equal(await author.evaluate(e=>getComputedStyle(e).color),'rgb(89, 31, 48)');results.authorLinkStyle=normal;
  assert.deepEqual(errors,[]);results.paletteAndFullBleed=true;results.mobileCoverWidthPercent=70;results.footerIdenticalAcrossRoutes=true;results.footerLinkStyleAndHover=true;results.allEightCardTracksAligned=true;results.galleryBottomPadding={desktop:48,mobile:36};
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
 }catch(e){await p.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw e;}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
