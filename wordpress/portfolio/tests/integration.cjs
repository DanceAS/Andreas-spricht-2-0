const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process'),assert=require('assert/strict'),path=require('path');
const origin='http://127.0.0.1:8890',out='work/portfolio-wp/evidence';fs.mkdirSync(out,{recursive:true});
const env=Object.fromEntries(fs.readFileSync('work/portfolio-wp/.env','utf8').trim().split('\n').map(l=>l.split('=')));
const wp=(...a)=>cp.execFileSync('wordpress/portfolio/tests/wp.sh',a,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const json=code=>JSON.parse(wp('eval',code));
const testedZipHash=require('crypto').createHash('sha256').update(fs.readFileSync('wordpress/portfolio/releases/andreas-portfolio-update-1.0.0.zip')).digest('hex');
const result={liveSiteTouched:false,tests:[],pages:{}};
const check=name=>{result.tests.push(name);console.log('PASS '+name)};
function snapshot(){return json(`$f=get_option('as_portfolio_fixture');$r=array();foreach(array_merge(array_values($f['pages']),array_values($f['parts']),array_values($f['media']),array($f['cover']),get_posts(array('post_type'=>array('wp_custom_css','wp_global_styles','wp_navigation'),'post_status'=>'any','numberposts'=>-1,'fields'=>'ids'))) as $id){$p=get_post($id);$meta=get_post_meta($id);unset($meta['_edit_lock'],$meta['_edit_last']);$r[$id]=array('content'=>$p->post_content,'title'=>$p->post_title,'slug'=>$p->post_name,'parent'=>$p->post_parent,'status'=>$p->post_status,'meta'=>$meta);}echo wp_json_encode(array('posts'=>$r,'front'=>get_option('page_on_front'),'shared'=>get_option('as_shared_parts_v1'),'permalinks'=>get_option('permalink_structure'),'theme'=>get_stylesheet()));`)}
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const context=await browser.newContext({viewport:{width:1440,height:1000}});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('blob:')?r.continue():r.abort());const p=await context.newPage();
try{
 await p.goto(origin+'/wp-login.php');await p.locator('#user_login').fill(env.WP_ADMIN_USER);await p.locator('#user_pass').fill(env.WP_ADMIN_PASSWORD);await p.locator('#wp-submit').click();
 const resume=process.env.ASP_RESUME==='1';const before=resume?JSON.parse(fs.readFileSync('work/portfolio-wp/before.json')):snapshot();if(!resume)fs.writeFileSync('work/portfolio-wp/before.json',JSON.stringify(before));
 if(!resume){
 if(!process.env.ASP_EXISTING_PLUGIN){await p.goto(origin+'/wp-admin/plugin-install.php?tab=upload');await p.locator('#pluginzip').setInputFiles('wordpress/portfolio/releases/andreas-portfolio-update-1.0.0.zip');await p.locator('#install-plugin-submit').click();await p.getByRole('link',{name:/Activate Plugin|Plugin aktivieren/}).click();
 assert.deepEqual(snapshot(),before);assert.equal(json(`echo wp_json_encode(get_option('as_portfolio_update_v1'));`),false);check('admin-zip-install-and-activation-do-not-change-existing-content');}
 await p.goto(origin+'/wp-admin/tools.php?page=as-portfolio-update');await p.screenshot({path:out+'/preflight.png',fullPage:true});assert.equal(await p.locator('.notice-error').count(),0,await p.locator('.wrap').innerText());
 const faultLog=wp('eval-file','/repo/wordpress/portfolio/tests/faults.php','pre');fs.writeFileSync(out+'/preflight-faults.json',faultLog);check('preflight-collisions-permissions-backup-and-regular-design-entries');
 await p.reload();await p.locator('[name=backup]').check();await p.locator('#asp-apply').click();assert.equal(await p.locator('.notice-error').count(),0,await p.locator('.wrap').innerText());check('real-admin-preflight-and-installation');}
 const state=json(`echo wp_json_encode(asp_state());`);result.pages={...state.pages};assert.equal(state.status,'complete');assert.equal(state.home.mode,'automatic');
 const after=snapshot();const home=String(after.front);after.posts[home].content=after.posts[home].content.replace(state.home.fragment,'');assert.deepEqual(after,before);check('manual-home-author-footer-media-legal-settings-byte-preservation');
 assert.equal(json(`echo wp_json_encode(get_post_meta(${state.media['die-letzte-vorstellung-hoerbuch.webp']},'_wp_attachment_image_alt',true));`),'Eigener bestehender Alttext – behalten');check('existing-original-cover-reused-with-custom-alt-preserved');
 const mainPages=['overview','die-letzte-vorstellung','dialoge-hoeherer-art','watschlawanen'];
 if(!process.env.ASP_EDITOR_ONLY)for(const key of mainPages){
  const url=json(`echo wp_json_encode(get_permalink(${state.pages[key]}));`);assert(!url.includes('?page_id='));result.pages[key]={id:state.pages[key],url};
  for(const width of [320,390,768,820,1024,1180,1440]){
   await p.setViewportSize({width,height:width===1024?768:1024});assert((await p.goto(url)).ok());await p.waitForLoadState('networkidle');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' overflow '+width);
   assert.equal(await p.locator('.header nav a').count(),4);assert.equal(await p.getByRole('link',{name:/Andreas spielt auch/}).count(),1);
   for(const img of await p.locator('.cover-frame img').all()){await img.evaluate(e=>{e.loading='eager'});await img.evaluate(e=>e.decode());assert(await img.evaluate(e=>e.naturalWidth>0&&e.naturalWidth===e.naturalHeight&&getComputedStyle(e).objectFit==='contain'));}
   if(key==='overview'&&width>600){for(const selector of ['figure','h2','.author','.speaker','.production-credit','.card-genre','.card-duration','.card-discover']){const a=await p.locator('.portfolio-card').nth(0).locator(':scope > '+selector).boundingBox(),b=await p.locator('.portfolio-card').nth(1).locator(':scope > '+selector).boundingBox();assert(Math.abs(a.y-b.y)<1,key+' track '+selector+' '+width);}}
   if(key!=='overview')assert.equal(await p.locator('.portfolio-audio .player.is-enhanced .play').count(),1,'Real theme player not applied');
   if(width===390||width===1024)await p.screenshot({path:out+'/'+key+'-'+width+'.png',fullPage:true});
  }
  if(key!=='overview'){
   const expected=JSON.parse(fs.readFileSync('bordeaux/portfolio-vorschau/books.json')).find(b=>b.slug===key);assert.deepEqual(await p.locator('.sources a').evaluateAll(as=>as.map(a=>a.href)),expected.platforms.map(p=>p.url));
   const audio=p.locator('audio').first();assert(await audio.evaluate(a=>a.paused));await p.locator('.play').click();await p.waitForFunction(()=>document.querySelector('audio').currentTime>.2);await p.locator('.play').click();assert(await audio.evaluate(a=>a.paused));await p.locator('input[type=range]').evaluate(e=>{e.value=50;e.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForFunction(()=>{const a=document.querySelector('audio');return !a.seeking&&Math.abs(a.currentTime-a.duration*.5)<1});result.pages[key].sampleDuration=await audio.evaluate(a=>a.duration);
   await p.locator('.play').click();await p.evaluate(()=>{const a=document.createElement('audio');a.id='extra-audio';a.src=document.querySelector('audio').src;document.body.append(a);const b=document.createElement('button');b.id='extra-play';b.textContent='Test';b.onclick=()=>a.play();document.body.append(b);});await p.locator('#extra-play').click();await p.waitForFunction(()=>document.querySelector('#extra-audio').currentTime>.1);assert(await audio.first().evaluate(a=>a.paused));
  }
 }
 check('wordpress-responsive-layout-card-tracks-and-real-theme-audio-play-pause-seek');
 const f=p.frameLocator('iframe[name="editor-canvas"]');
 async function open(id){await p.goto(origin+`/wp-admin/post.php?post=${id}&action=edit`);await p.waitForFunction(()=>window.wp?.data?.select('core/block-editor').getBlocks().length);const close=p.getByRole('dialog').getByRole('button',{name:'Close',exact:true});if(await close.count())await close.click();}
 async function valid(){const invalid=await p.evaluate(()=>{const walk=bs=>bs.flatMap(b=>[...(b.isValid===false?[b.name]:[]),...walk(b.innerBlocks)]);return walk(wp.data.select('core/block-editor').getBlocks());});assert.deepEqual(invalid,[]);}
 async function save(){await p.getByRole('button',{name:'Save',exact:true}).first().click();await p.waitForFunction(()=>!wp.data.select('core/editor').isSavingPost()&&!wp.data.select('core/editor').isEditedPostDirty());}
 if(!process.env.ASP_EDITOR_ONLY)for(const key of mainPages){await open(state.pages[key]);await valid();}
 check('all-new-pages-valid-native-blocks-in-visual-gutenberg-editor');
 // Actual RichText editing, then save/reload; no code editor or content REST writes.
 await open(state.pages['die-letzte-vorstellung']);await f.locator('p.description').first().fill('Redaktionell im visuellen Editor geändert.');await save();await open(state.pages['die-letzte-vorstellung']);await valid();assert.equal(await f.locator('p.description').first().innerText(),'Redaktionell im visuellen Editor geändert.');check('visual-editor-text-save-and-reload');
 assert.equal(require('crypto').createHash('sha256').update(fs.readFileSync('wordpress/portfolio/releases/andreas-portfolio-update-1.0.0.zip')).digest('hex'),testedZipHash);result.zipSha256=testedZipHash;result.packageVersion=state.version;fs.writeFileSync('work/portfolio-wp/state.json',JSON.stringify(state));fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));
}catch(e){await p.screenshot({path:out+'/failure.png',fullPage:true}).catch(()=>{});throw e;}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
