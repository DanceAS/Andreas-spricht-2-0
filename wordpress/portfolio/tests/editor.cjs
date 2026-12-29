const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const origin='http://127.0.0.1:8890',out='work/portfolio-wp/evidence',state=JSON.parse(fs.readFileSync('work/portfolio-wp/state.json'));
const env=Object.fromEntries(fs.readFileSync('work/portfolio-wp/.env','utf8').trim().split('\n').map(l=>l.split('=')));
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const p=await browser.newPage({viewport:{width:1440,height:1000}});const results=[];
try{
 await p.goto(origin+'/wp-login.php');await p.locator('#user_login').fill(env.WP_ADMIN_USER);await p.locator('#user_pass').fill(env.WP_ADMIN_PASSWORD);await p.locator('#wp-submit').click();
 const f=p.frameLocator('iframe[name="editor-canvas"]');
 async function open(id){await p.goto(origin+`/wp-admin/post.php?post=${id}&action=edit`);await p.waitForFunction(()=>window.wp?.data?.select('core/block-editor').getBlocks().length);const c=p.getByRole('dialog').getByRole('button',{name:'Close',exact:true});if(await c.count())await c.click();}
 async function valid(){const invalid=await p.evaluate(()=>{const walk=bs=>bs.flatMap(b=>[...(b.isValid===false?[b.name]:[]),...walk(b.innerBlocks)]);return walk(wp.data.select('core/block-editor').getBlocks());});assert.deepEqual(invalid,[]);const names=await p.evaluate(()=>{const walk=bs=>bs.flatMap(b=>[b.name,...walk(b.innerBlocks)]);return walk(wp.data.select('core/block-editor').getBlocks());});assert(names.every(n=>['core/group','core/heading','core/paragraph','core/image','core/audio'].includes(n)));}
 async function save(){await p.getByRole('button',{name:'Save',exact:true}).first().click();await p.waitForFunction(()=>!wp.data.select('core/editor').isSavingPost()&&!wp.data.select('core/editor').isEditedPostDirty());}
 async function replace(selector,id,audio=false){await f.locator(selector).first().click({position:audio?{x:20,y:15}:{x:100,y:100}});await p.getByRole('button',{name:'Replace',exact:true}).click();await p.getByRole('menuitem',{name:'Open Media Library'}).click();await p.getByRole('tab',{name:'Media Library',exact:true}).click();const item=p.getByRole('dialog').locator(`[data-id="${id}"][role="checkbox"]`);await item.waitFor();if(await item.getAttribute('aria-checked')!=='true')await item.click();await p.getByRole('dialog').getByRole('button',{name:'Select',exact:true}).click();}
 async function link(selector,url){await f.locator(selector).first().click();await p.getByRole('button',{name:'Edit link',exact:true}).click();await p.getByPlaceholder('Search or type URL').fill(url);const control=p.locator('.block-editor-link-control');const apply=control.getByRole('button',{name:/^(Apply|Save)$/});await apply.click();await p.keyboard.press('Escape');}
 if(!process.env.ASP_PATTERN_ONLY){
 await open(state.pages['die-letzte-vorstellung']);await valid();
 await f.locator('.detail-copy h1').fill('Geänderter Buchtitel – Editorprüfung');await f.locator('.speaker').fill('Sprecher: Redaktioneller Test');await f.locator('.book-facts p').nth(0).fill('Genre: Editorprüfung');await f.locator('.book-facts p').nth(1).fill('Hörbuchdauer: 38 Min.');await f.locator('.book-facts p').nth(2).fill('Erscheinung: 15.12.2026');
 await link('.author a','https://simon-harth.de/?editor-test=1');await link('.sources a','https://www.audible.de/pd/Die-letzte-Vorstellung-Hoerbuch/B0HV9Y6CM5?editor-test=1');
 await replace('.cover-frame',state.media['watschlawanen-hoerbuch.webp']);await replace('.portfolio-audio [data-type="core/audio"]',state.media['001_liebesschwuere.mp3'],true);await save();
 await open(state.pages['die-letzte-vorstellung']);await valid();assert.match(await f.locator('.cover-frame img').getAttribute('src'),/watschlawanen/);assert.match(await f.locator('.portfolio-audio audio').getAttribute('src'),/001_liebesschwuere/);assert.match(await f.locator('.author a').getAttribute('href'),/editor-test=1/);await p.screenshot({path:out+'/editor-media-replaced.png',fullPage:true});results.push('visual-text-book-data-author-shop-cover-audio-edit-save-reload');
 await p.goto(origin+`/?page_id=${state.pages['die-letzte-vorstellung']}`);await p.locator('.play').click();await p.waitForFunction(()=>document.querySelector('audio').currentTime>.2);assert(Math.abs(await p.locator('audio').evaluate(a=>a.duration)-264.56325)<1);results.push('editor-replaced-audio-actually-plays-through-real-theme-player');assert.equal(await p.locator('.sources a').first().evaluate(e=>getComputedStyle(e).fontSize),'16px');assert.match(await p.locator('.sources a').first().evaluate(e=>getComputedStyle(e).textDecorationLine),/underline/);assert.equal(await p.locator('.sources a').first().getAttribute('target'),'_blank');
 await open(state.pages['dialoge-hoeherer-art']);await f.locator('.production-credit').fill('Audiorestaurierung: Im Editor bearbeitet');await f.locator('.personal-note').fill('Persönliche Anmerkung im visuellen Editor geändert.');await save();await open(state.pages['dialoge-hoeherer-art']);await valid();assert.match(await f.locator('.production-credit').innerText(),/Im Editor bearbeitet/);results.push('production-service-and-personal-note-editable');
 }
 // A new detail page is inserted from the native, unsynced pattern via the inserter.
 await p.goto(origin+'/wp-admin/post-new.php?post_type=page');await p.waitForFunction(()=>!!window.wp?.data?.select('core/editor'));
 await p.getByRole('dialog').first().waitFor({timeout:5000}).catch(()=>{});const close=p.getByRole('dialog').getByRole('button',{name:'Close',exact:true});if(await close.count())await close.click();
 await p.getByRole('button',{name:'Block Inserter',exact:true}).click();await p.getByRole('tab',{name:'Patterns',exact:true}).click();
 await p.getByText('My patterns',{exact:true}).click();
 await p.getByText('Hörbuchdetail – neue Produktion',{exact:true}).click();
 await p.getByRole('button',{name:'Block Inserter',exact:true}).click();
 await f.locator('.editor-post-title__input').fill('Vierte Produktion – nur Integrationstest');await f.locator('.as-portfolio h1').fill('Vierte Produktion – nur Integrationstest');
 await valid();await p.getByRole('button',{name:'Publish',exact:true}).first().click();
 const confirm=p.getByRole('button',{name:'Publish',exact:true});if(await confirm.count())await confirm.last().click();
 await p.waitForFunction(()=>wp.data.select('core/editor').getCurrentPost().status==='publish');
 const fourth=await p.evaluate(()=>({id:wp.data.select('core/editor').getCurrentPostId(),url:wp.data.select('core/editor').getCurrentPost().link}));
 results.push('fourth-detail-created-via-native-unsynced-pattern-without-code');await p.screenshot({path:out+'/fourth-production-editor.png',fullPage:true});
 fs.writeFileSync('work/portfolio-wp/fourth.json',JSON.stringify(fourth));
 fs.writeFileSync(out+'/editor-results.json',JSON.stringify({tests:results},null,2));
}catch(e){await p.screenshot({path:out+'/editor-failure.png',fullPage:true}).catch(()=>{});throw e;}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
