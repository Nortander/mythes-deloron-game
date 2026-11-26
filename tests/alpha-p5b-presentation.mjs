import assert from 'node:assert/strict';

// Targeted review, called with an isolated native Firefox page containing the P5 deck fixture.
// Storage reads bracket consultation/selection; presentation stress cases never edit a profile.
export async function verifyP5B({p,report,save,ready,stored,loaded,shot,verifyContrast}){
  const initial=await stored(p),ids=await p.locator('.solo-deck').evaluateAll(ns=>ns.map(n=>n.dataset.deckId));
  assert(ids.length>=3,'Review fixture needs several real deck definitions');
  const geometry=()=>p.locator('.gem-button').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return{id:n.id,x:r.x,y:r.y,w:r.width,h:r.height};}));
  for(const size of [{width:1920,height:947},{width:1920,height:900},{width:1100,height:800}]){
    await p.setViewportSize(size);await loaded(p);
    const layout=await p.evaluate(()=>{const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};};return{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,actions:rect(document.querySelector('.solo-actions')),panel:rect(document.querySelector('.opponents-panel')),portraits:[...document.querySelectorAll('#opponents button')].map(rect),caption:rect(document.getElementById('rules-profile'))};});
    assert(layout.scrollWidth<=size.width+1);assert(layout.scrollHeight<=size.height+1,'No global desktop scroll');assert(layout.actions.bottom<size.height);
    assert(layout.portraits.every(r=>r.w>0&&Math.abs(r.w-r.h)<1&&r.bottom<=layout.panel.bottom-12),'All fourteen circles remain contained');
    report.layouts??=[];report.layouts.push(layout);
    const typography=await p.evaluate(async()=>{
      const {renderProfileCaption}=await import('./solo-typography.js'),target=document.getElementById('rules-profile'),original=target.textContent;
      const cases=['Aïna <b> & « P5 » — Mage du Cercle des brumes','É'.repeat(50),'e\u0301'.repeat(50),'Mage🧙🏽‍♂️duCercle'.repeat(3),'Éléonore — « la Mage » !','旅人'.repeat(25),'Aïna & <b> « Maître » :'];
      const result=cases.map(pseudo=>{renderProfileCaption(target,pseudo);const tail=target.lastElementChild,r=tail.getBoundingClientRect(),bounds=document.querySelector('.rules-panel').getBoundingClientRect(),range=document.createRange();range.selectNodeContents(tail);return{pseudo,text:target.textContent,tail:tail.textContent,tailLines:[...range.getClientRects()].map(r=>({y:r.y,h:r.height})),inside:r.right<=bounds.right-10&&r.left>=bounds.left,markup:target.querySelectorAll('b,script,img').length};});
      const {openProfileStorage}=await import('./profiles-indexeddb.js'),s=await openProfileStorage();try{const st=await s.load();renderProfileCaption(target,st.profiles.find(x=>x.profileId===st.activeProfileId).pseudo);}finally{s.close();}return{original,cases:result};
    });
    for(const t of typography.cases){assert.equal(t.text,'(Profil de «\u00a0'+t.pseudo+'\u00a0»)');assert.equal(t.markup,0);assert(t.inside,'Terminal group stays inside panel');assert.equal(new Set(t.tailLines.map(r=>Math.round(r.y))).size,1,'Useful tail and closers share one rendered line');assert(t.tail.length>3);}
    report.typography??=[];report.typography.push({size,...typography});await shot(p,'VERIF-SOLO-'+size.width+'x'+size.height);
  }
  await p.setViewportSize({width:1920,height:947});
  const gradient=await p.locator('h1').evaluate(n=>({color:getComputedStyle(n).color,background:getComputedStyle(n).backgroundImage,text:n.textContent}));assert(gradient.background.includes('linear-gradient'));assert(gradient.text.includes('ordinateur'));
  // Native Firefox's BiDi emulateMedia currently leaves forced-colors inactive.
  // The harness uses a separate isolated Firefox with document colors forced on.
  const contrast=await verifyContrast();assert.equal(contrast.active,true,'Forced colors really active');assert.notEqual(contrast.color,'rgba(0, 0, 0, 0)');assert.equal(contrast.background,'none');
  const fallback=await p.evaluate(()=>{const sheet=[...document.styleSheets].find(s=>s.href?.endsWith('/preparation-solo.css')),i=[...sheet.cssRules].findIndex(r=>r.conditionText?.includes('background-clip')),css=sheet.cssRules[i].cssText;sheet.deleteRule(i);const n=document.querySelector('h1'),result={color:getComputedStyle(n).color,background:getComputedStyle(n).backgroundImage};sheet.insertRule(css,i);return result;});assert.notEqual(fallback.color,'rgba(0, 0, 0, 0)');assert.equal(fallback.background,'none');report.titleModes={gradient,contrast,fallback};
  report.checks.push('Real pseudo wrapping at three widths, literal HTML, accents/combining graphemes/emoji/no-space/final punctuation; gradient, solid fallback and forced colors');save();

  const base=await geometry();
  for(const id of ['open-collection','open-settings','return-menu']){
    await p.locator('#'+id).hover();await p.waitForFunction(id=>getComputedStyle(document.querySelector('#'+id+' .gem-glow')).opacity==='1',id);assert.deepEqual(await geometry(),base);await shot(p,'VERIF-HOVER-'+id);
    await p.locator('#'+id).focus();if(id==='return-menu'){await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');}else{await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');}assert(await p.locator('#'+id).evaluate(n=>n.matches(':focus-visible')));assert.deepEqual(await geometry(),base);await shot(p,'VERIF-FOCUS-'+id);await p.mouse.move(4,4);
  }
  const hits=await p.locator('.gem-button').evaluateAll(ns=>ns.map(n=>{const b=n.getBoundingClientRect();return{id:n.id,center:document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button,a')?.id,corner:document.elementFromPoint(b.x+1,b.y+1)?.closest('button,a')?.id};}));assert(hits.every(x=>x.center===x.id&&x.corner!==x.id),'Decorative aura does not enlarge hit areas');
  await p.locator('#play-solo').hover({force:true});assert.equal(await p.locator('#play-solo .gem-glow').evaluate(n=>getComputedStyle(n).opacity),'0');await p.locator('#play-solo').focus();await p.keyboard.press('Enter');await p.keyboard.press('Space');assert(p.url().includes('/preparation-solo.html'));assert.equal(await p.locator('#play-solo').getAttribute('aria-disabled'),'true');assert.equal(await p.locator('#play-solo').getAttribute('aria-describedby'),'launch-note selection-note');
  const note=await p.locator('#launch-note').evaluate(n=>({color:getComputedStyle(n).color,border:getComputedStyle(n).borderColor,background:getComputedStyle(n).backgroundColor,role:n.getAttribute('role')}));assert.equal(note.background,'rgb(20, 32, 44)');assert.equal(note.color,'rgb(196, 217, 230)');assert.equal(note.role,null);
  report.checks.push('Three silhouette glows, stable geometry, keyboard focus, transparent corners, blue technical note and disabled launch by pointer/Enter/Space');report.hits=hits;report.note=note;save();

  const list=p.locator('#solo-decks'),rail=p.locator('.settings-scrollbar[aria-controls="solo-decks"]');await rail.waitFor({state:'visible'});
  const paint=await rail.evaluate(n=>({track:getComputedStyle(n,'::before').backgroundColor,stripe:getComputedStyle(n.firstElementChild,'::before').content,diamond:getComputedStyle(n.firstElementChild,'::after').content,native:getComputedStyle(document.getElementById('solo-decks')).scrollbarWidth}));assert.equal(paint.stripe,'none');assert.equal(paint.native,'none');assert.equal(paint.diamond,'""');report.scrollPaint=paint;
  await rail.focus();for(const key of ['Home','ArrowDown','PageDown','PageUp','End','ArrowUp','Home']){const before=await list.evaluate(n=>n.scrollTop);await p.keyboard.press(key);await p.waitForFunction(({key,before})=>{const n=document.getElementById('solo-decks');return key==='Home'?n.scrollTop===0:key==='End'?Math.abs(n.scrollTop-(n.scrollHeight-n.clientHeight))<1:['ArrowDown','PageDown'].includes(key)?n.scrollTop>before:n.scrollTop<before;},{key,before});}
  await rail.hover();await p.mouse.wheel(0,180);await p.waitForFunction(()=>document.getElementById('solo-decks').scrollTop>0);await rail.focus();await p.keyboard.press('Home');
  const thumb=await rail.locator('.settings-scrollbar-thumb').boundingBox(),rb=await rail.boundingBox();await p.mouse.move(thumb.x+thumb.width/2,thumb.y+thumb.height/2);await p.mouse.down();assert.equal(await rail.getAttribute('data-dragging'),'true');await p.mouse.move(rb.x-65,rb.y+rb.height*.8,{steps:12});assert.equal(await rail.getAttribute('data-dragging'),'true');assert(await list.evaluate(n=>n.scrollTop>n.clientHeight));assert((await rail.evaluate(n=>getComputedStyle(n).cursor)).includes('data:image/svg+xml'));const cursor=await p.evaluate(({x,y})=>getComputedStyle(document.elementFromPoint(x,y)).cursor,{x:rb.x-65,y:rb.y+rb.height*.8});assert(cursor.includes('data:image/svg+xml'),'Chart cursor remains on the lateral drag surface');await p.mouse.up();assert.equal(await rail.getAttribute('data-dragging'),null);report.lateralCursor=cursor;
  for(const [name,index,align]of [['HAUT',0,'start'],['MILIEU',6,'center'],['BAS',12,'end']]){
    const row=p.locator('.solo-deck').nth(index);await row.evaluate((n,align)=>n.scrollIntoView({block:align}),align);await row.click();await p.waitForFunction(id=>document.querySelector('.solo-deck[aria-pressed=true]')?.dataset.deckId===id,ids[index]);
    // Leave enough room above/below a fully visible selection, including the end padding.
    await list.evaluate((n,index)=>{const row=n.children[index],r=row.getBoundingClientRect(),b=n.getBoundingClientRect();if(r.top<b.top+30)n.scrollTop-=b.top+30-r.top;if(r.bottom>b.bottom-30)n.scrollTop+=r.bottom-b.bottom+30;},index);
    assert.equal(await p.locator('.solo-deck[aria-pressed=true]').count(),1);await shot(p,'VERIF-HALO-'+name);
  }
  await list.evaluate(n=>n.scrollTop=n.scrollHeight-n.clientHeight-70);await shot(p,'VERIF-HALO-PARTIEL');
  await list.evaluate(n=>{for(const row of [...n.children].slice(1))row.hidden=true;n.scrollTop=0;});await p.waitForFunction(()=>document.querySelector('.settings-scrollbar[aria-controls="solo-decks"]').hidden);await shot(p,'VERIF-SANS-DEBORDEMENT');await list.evaluate(n=>{for(const row of n.children)row.hidden=false;});await rail.waitFor({state:'visible'});
  report.checks.push('One track and diamond; native bar hidden, overflow/no-overflow, all seven keyboard directions, wheel, capture drag off handle and custom cursor; selected glow top/middle/bottom/partial');save();

  // Contextual returns must remain read-only, and all three Menu consumers are inspected.
  for(const [id,name]of [['open-settings','PARAMETRES'],['open-collection','COLLECTION']]){await p.locator('#'+id).click();await ready(p);await loaded(p);assert(await p.locator('.solo-return-link').isVisible());await shot(p,'VERIF-'+name+'-REPOS');await p.locator('#return-menu').hover();await p.waitForFunction(()=>getComputedStyle(document.querySelector('#return-menu .gem-glow')).opacity==='1');await shot(p,'VERIF-'+name+'-MENU-HOVER');await p.locator('.solo-return-link').click();await ready(p);}
  assert.deepEqual(await stored(p),initial,'Consultation, typography and selections never mutate saved data');
  await p.locator('#return-menu').click();await ready(p);await loaded(p);
  for(const size of [{width:1920,height:947},{width:1920,height:900},{width:1100,height:800}]){
    await p.setViewportSize(size);await loaded(p);const base=await p.locator('#menu-stage,#menu-image,.menu-zone').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return{id:n.id,x:r.x,y:r.y,w:r.width,h:r.height};}));await p.mouse.move(4,4);await shot(p,'VERIF-MENU-'+size.width+'x'+size.height+'-REPOS');
    const alignment=await p.evaluate(()=>{const a=document.getElementById('menu-image').getBoundingClientRect(),b=document.querySelector('.menu-gold-contours').getBoundingClientRect();return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.width-b.width)+Math.abs(a.height-b.height);});assert(alignment<.1,'Contours and image share exact scene plane');
    for(const [id,name]of [['menu-collection','VERT'],['menu-settings','AMBRE'],['menu-solo','VIOLET']]){await p.locator('#'+id).hover();await p.waitForFunction(id=>getComputedStyle(document.querySelector('#'+id).parentElement.querySelector('.gem-aura')).opacity==='1',id);assert.deepEqual(await p.locator('#menu-stage,#menu-image,.menu-zone').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return{id:n.id,x:r.x,y:r.y,w:r.width,h:r.height};})),base);await shot(p,'VERIF-MENU-'+size.width+'x'+size.height+'-'+name);await p.mouse.move(4,4);await p.waitForFunction(()=>[...document.querySelectorAll('.gem-aura')].every(n=>getComputedStyle(n).opacity==='0'));}
  }
  assert.equal(await p.locator('#menu-multi').isDisabled(),true);assert.equal(await p.locator('#menu-campaign').isDisabled(),true);assert.equal(await p.locator('#menu-stats').isDisabled(),true);
  await p.setViewportSize({width:1920,height:947});await p.locator('#menu-solo').click();await ready(p);assert.deepEqual(await stored(p),initial);await list.evaluate(n=>n.scrollTop=0);await p.locator('.solo-deck').first().click();await p.mouse.move(4,4);await shot(p,'VERIF-FINAL-STRESS');
  report.checks.push('Settings/Collection Menu shared glow and return paths; three distinct source-plane menu contours at three sizes, original P2C wall/floor lights and unavailable engravings; saved state unchanged');
  assert.deepEqual(report.errors,[],'All Firefox occurrences retained; none allowed by this targeted review');assert.deepEqual(report.httpErrors,[]);report.passed=true;save();
}
