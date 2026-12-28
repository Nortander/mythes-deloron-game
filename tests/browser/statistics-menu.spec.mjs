import {test,expect} from '@playwright/test';

// Disposable browser storage only. Native readers run muted; saved preferences stay unchanged.
async function isolatedProfiles(page){
  await page.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){this.muted=true;return play.apply(this,args);};});
  await page.goto('/code/bienvenue.html');
  await page.waitForFunction(()=>window.EloronMenuHost);
  return page.evaluate(async()=>{
    const {openProfileStorage}=await import('./profiles-indexeddb.js');
    const {createProfilesService}=await import('./profiles-core.js');
    const initial=await fetch('./initial-collection.v1.json').then(r=>r.json());
    const storage=await openProfileStorage(),service=createProfilesService(storage,initial);
    await service.createFirstProfile('Menu — premier profil isolé');
    let state=await storage.load();
    await service.createProfile('Menu — second profil isolé',state.revision);
    state=await storage.load();
    await service.selectProfile(state.profiles[0].profileId,state.revision);
    state=await storage.load();storage.close();return state;
  });
}
async function snapshot(page){return page.evaluate(async()=>{const {openProfileStorage}=await import('./profiles-indexeddb.js'),storage=await openProfileStorage();try{return await storage.load();}finally{storage.close();}});}
async function ready(page,name){
  await page.waitForFunction(name=>{const f=document.querySelector('#menu-view');return f?.contentWindow.location.pathname==='/code/'+name&&f.contentDocument?.body?.dataset.ready==='true'&&!!f.contentWindow.EloronSounds;},name);
  return page.frameLocator('#menu-view');
}
async function menu(page){await page.goto('/code/menu-principal.html');return ready(page,'menu-principal.html');}
async function auditGem(frame){
  await expect(frame.locator('#menu-row > .menu-mount')).toHaveCount(6);
  const fifth=frame.locator('#menu-row > .menu-mount').nth(4);
  await expect(fifth).toHaveAttribute('id','stats-gem');
  await expect(fifth.locator('a')).toHaveAttribute('href','./statistiques.html');
  await expect(fifth.locator('a')).toHaveAccessibleName('Statistiques');
  await expect(fifth).not.toContainText('PROCHAINEMENT');
  await expect(fifth.locator('.crystal')).toHaveAttribute('src','../assets/menu/menu-statistiques-silver.png');
  await expect(frame.locator('#menu-multi')).toBeDisabled();
  const geometry=await fifth.evaluate(n=>{const image=n.querySelector('.crystal'),label=n.querySelector('span'),box=n.getBoundingClientRect(),r=image.getBoundingClientRect(),t=label.getBoundingClientRect();return{loaded:image.complete&&image.naturalWidth===1254,contained:r.left>=box.left&&r.right<=box.right&&r.top>=box.top&&r.bottom<=box.bottom,textFits:t.left>r.left&&t.right<r.right,filter:getComputedStyle(n.querySelector('.crystal-shell')).filter};});
  expect(geometry.loaded).toBe(true);expect(geometry.contained).toBe(true);expect(geometry.textFits).toBe(true);
}

test('fifth gem: real host, two profiles, mouse and keyboard, single reader and no business writes',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const initial=await isolatedProfiles(page);let f=await menu(page);await auditGem(f);
  await f.locator('#menu-stage').click({position:{x:10,y:10}});
  await page.waitForFunction(()=>!!window.EloronMenuHost.music.audio&&!EloronMenuHost.music.audio.paused&&EloronMenuHost.music.audio.currentTime>0.1);
  await page.evaluate(()=>{EloronMenuHost.music.audio.currentTime=12;});
  await page.evaluate(()=>{window.__statisticsAudio=EloronMenuHost.music.audio;window.__statisticsCycle=EloronMenuHost.cycle;window.__statisticsLoads=0;document.querySelector('#menu-view').addEventListener('load',()=>window.__statisticsLoads++);});
  for(const [index,profile] of initial.profiles.entries()){
    if(index){await page.evaluate(async id=>{const {openProfileStorage}=await import('./profiles-indexeddb.js'),{createProfilesService}=await import('./profiles-core.js'),initial=await fetch('./initial-collection.v1.json').then(r=>r.json()),s=await openProfileStorage(),state=await s.load();await createProfilesService(s,initial).selectProfile(id,state.revision);s.close();},profile.profileId);}
    const before=await snapshot(page);
    for(let pass=0;pass<2;pass++){
      f=await ready(page,'menu-principal.html');await expect(f.locator('body')).toHaveAttribute('data-active-profile-id',profile.profileId);
      // The global UI throttle is one second. Await it without altering its saved timestamp.
      await page.waitForFunction(()=>Date.now()-Number(sessionStorage.getItem('eloron-ui-sound-last')||0)>1050);
      const audioBefore=await page.evaluate(()=>({position:EloronMenuHost.music.audio.currentTime,loads:window.__statisticsLoads,cycle:EloronMenuHost.cycle,src:EloronMenuHost.music.audio.src}));
      if(pass){await f.locator('#menu-stats').focus();await expect(f.locator('#menu-stats')).toBeFocused();await page.keyboard.press('Enter');}
      else await f.locator('#menu-stats').click();
      f=await ready(page,'statistiques.html');
      await page.waitForFunction(count=>window.__statisticsLoads>=count,audioBefore.loads+1);
      await expect(f.locator('[data-tab]')).toHaveCount(6);await expect(f.locator('#page-title')).toHaveText('Style de jeu');
      await expect(f.locator('body')).toHaveAttribute('data-active-profile-id',profile.profileId);
      const observed=await page.evaluate(()=>{const h=EloronMenuHost,f=document.querySelector('#menu-view').contentWindow;return{same:h.music.audio===window.__statisticsAudio,cycle:h.cycle,position:h.music.audio.currentTime,src:h.music.audio.src,loads:window.__statisticsLoads,frames:window.frames.length,nested:f.frames.length,sounds:f.EloronSounds.trace.filter(e=>e.status==='requested').map(e=>e.id)};});
      expect(observed.same).toBe(true);expect(observed.cycle).toBe(audioBefore.cycle);expect(observed.src).toBe(audioBefore.src);expect(observed.position).toBeGreaterThanOrEqual(audioBefore.position);
      expect(observed.loads).toBe(audioBefore.loads+1);expect(observed.frames).toBe(1);expect(observed.nested).toBe(0);
      expect(observed.sounds).toEqual(['SOUNDS000018']);
      await f.locator('#main-menu').click();f=await ready(page,'menu-principal.html');await auditGem(f);
      expect(await page.evaluate(()=>EloronMenuHost.music.audio===window.__statisticsAudio&&EloronMenuHost.cycle===window.__statisticsCycle)).toBe(true);
    }
    expect(await snapshot(page)).toEqual(before);
  }
  expect(errors).toEqual([]);
});

test('gem visual bounds, hover and keyboard focus at Full HD and 1280 × 720',async({page},testInfo)=>{
  await isolatedProfiles(page);let f=await menu(page);
  for(const size of [{width:1920,height:1080},{width:1280,height:720}]){
    await page.setViewportSize(size);await auditGem(f);await page.mouse.move(2,2);
    const gem=f.locator('#menu-stats'),before=await gem.boundingBox();
    await page.screenshot({path:testInfo.outputPath('menu-'+size.width+'-rest.png')});
    await gem.hover();expect(await gem.boundingBox()).toEqual(before);
    expect(await f.locator('#stats-gem .crystal-shell').evaluate(n=>getComputedStyle(n).filter)).toContain('drop-shadow');
    await page.screenshot({path:testInfo.outputPath('menu-'+size.width+'-hover.png')});
    await page.mouse.move(2,2);await gem.focus();
    expect(await gem.evaluate(n=>n.matches(':focus-visible'))).toBe(true);
    await page.screenshot({path:testInfo.outputPath('menu-'+size.width+'-focus.png')});
    expect(await f.locator('body').evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight)).toBe(true);
    await gem.click();f=await ready(page,'statistiques.html');await page.screenshot({path:testInfo.outputPath('statistics-from-gem-'+size.width+'.png')});await f.locator('#main-menu').click();f=await ready(page,'menu-principal.html');
  }
});

test('existing 4K selection and Full HD/original fallbacks survive the fifth gem',async({browser})=>{
  for(const blocked of [[],['3840x2160'],['3840x2160','1920x1080']]){
    const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:2});
    const page=await context.newPage();
    await page.route('**/assets/menu/menu-p8h-background-*.png*',route=>blocked.some(s=>route.request().url().includes(s))?route.fulfill({status:503,body:'Intentional isolated fallback test'}):route.continue());
    try{await isolatedProfiles(page);const f=await menu(page);await auditGem(f);await expect(f.locator('#menu-image')).toHaveAttribute('data-resolution',blocked.length===0?'uhd':blocked.length===1?'hd':'original');}
    finally{await context.close();}
  }
});