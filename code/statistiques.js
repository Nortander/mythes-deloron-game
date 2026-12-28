import {formatStatisticsNumber,formatStatisticsPercent} from './statistics-format.js';
import {STATISTICS_REWARDS} from './statistics-rewards.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {activeProfile} from './profiles-core.js';
import {productVersionLabel} from './product-version.js';
import {MAX_ACTIVE_DECKS} from './decks-model.js';
import {avatarAssetMedia} from './avatar-assets.v1.js';
import {loadStatisticsReference} from './statistics-reference.js';
import {achievementProgress,publicAchievement} from './statistics-achievements.js';
import {collectionStatistics,factionStatistics,selectedMatches,summarizeMatches,bestStreak,campaignStatistics,normalizeStatistics,FACTIONS} from './statistics-model.js';
import {CAMPAIGNS} from './campaign-definitions.js';
import {uiSuccess} from './ui-sounds.js';
let storage,profile,catalogue,definitions,matches=[],catalog=[],avatarDefs=[],achievementList=[],savedDecks=[],owned=new Map(),ownedDifferent=0,ownedCopies=0,maxCopies=0,ownedAvatars=0,ownedBacks=0,avatarTotal=0,backTotal=0,secretCount=0;
const maxDecks=MAX_ACTIVE_DECKS;
const tabs=[['style','Style de jeu'],['achievements','Hauts-faits'],['collection','Collection'],['campaigns','Campagnes'],['history','Historique des parties'],['misc','Divers']];
const modes={ai:'Contre l’ordinateur',multi:'Multijoueur',campaign:'Campagne'},difficulties=['Novice','Adepte','Maître','Mage du Cercle'],outcomes={win:'Victoire',loss:'Défaite',draw:'Match nul',unfinished:'Sans conclusion'};
const factions=FACTIONS,factionColors=['#7ba46d','#8fc0e2','#c6aa70','#be986d','#a3b877','#c57f6a','#83ad82','#aa8dc6','#b2b1ad','#b5aa75','#849990'];
const resourceDefs=[['aria','Aria','ari'],['bois','Bois','boi'],['fer','Fer','fer'],['lenya','Lenya','lny'],['nourriture','Nourriture','nrt'],['pierre','Pierre','pie'],['selene','Sélène','sln'],['echoGenerated','Échos','ame']];
const assets=Object.fromEntries(['ATK','PDV','ARI','AME','BOI','FER','LNY','NRT','PIE','SLN'].map(k=>[k.toLowerCase(),'../assets/icones/IC00000'+k+'.png']));
const $=s=>document.querySelector(s),fmt=formatStatisticsNumber,sum=(a,k)=>a.reduce((s,x)=>s+(x[k]||0),0),formatPct=formatStatisticsPercent;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),normalize=normalizeStatistics;
const state={tab:'style',period:'all',mode:'all',historyPage:0,historySearch:'',achievementPage:0,folds:{}};
const fmtTime=s=>{let h=Math.floor(s/3600),m=Math.floor((s%3600)/60);return h?h+' h '+String(m).padStart(2,'0'):m+' min';},fmtDur=s=>s?Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s':'—',dateStr=d=>new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'2-digit',year:'2-digit'}).format(d);
const styleMatches=()=>{const ids=new Set(selectedMatches(profile,{period:state.period}).map(m=>m.id));return matches.filter(m=>ids.has(m.id));},historyMatches=()=>styleMatches().filter(m=>m.mode!=='campaign'&&(state.mode==='all'||state.mode===m.mode));
const summarize=a=>({n:a.length,w:a.filter(m=>m.outcome==='win').length,l:a.filter(m=>m.outcome==='loss').length,d:a.filter(m=>m.outcome==='draw').length,u:a.filter(m=>m.outcome==='unfinished').length,duration:sum(a,'seconds')});
const winRate=a=>{const s=summarize(a);return formatPct(s.w,s.w+s.l+s.d);};
const avatarName=id=>avatarDefs.find(x=>x.id===id)?.name||id;
function kpi(label,value,sub="",green=false){return '<div class="kpi"><div class="kpi-label">'+label+'</div><strong class="kpi-value'+(green?' green':'')+'">'+value+'</strong>'+(sub?'<div class="kpi-sub">'+sub+'</div>':'')+'</div>'}
function goldTrack(n,total,color){return '<div class="track" role="progressbar" aria-valuenow="'+n+'" aria-valuemax="'+Math.max(1,total)+'" aria-valuemin="0"><div class="bar-gold" style="width:'+Math.min(100,total?n/total*100:0)+'%;'+(color?'background:'+color:'')+'"></div></div>'}
function panel(title,body,more="",cls=""){return '<section class="panel '+cls+'"><div class="panel-heading"><h3>'+title+'</h3>'+more+'</div><div class="panel-body">'+body+'</div></section>'}
function fold(id,title,body,open=true){const isopen=state.folds[id]??open;return '<details class="fold" data-fold="'+id+'" '+(isopen?'open':'')+'><summary>'+title+'</summary><div class="fold-contents">'+body+'</div></details>'}
function table(headers,rows){return '<div class="tbl-wrap"><table><thead><tr>'+headers.map(h=>'<th class="'+(h[1]||'')+'">'+h[0]+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td class="'+(headers[i][1]||'')+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length?"":'<div class="empty">Aucune partie dans cette sélection.</div>')+'</div>'}
const ncol=s=>[s,"num"];
function metric(label,value,icon=""){return '<div class="metric">'+(icon?'<img src="'+assets[icon]+'" alt="">':'')+'<span>'+label+'</span><strong>'+value+'</strong></div>'}

const factionStats=()=>factionStatistics(profile,catalogue);
function barLine(name,n,total,display,color){return '<div class="rank-line"><div class="line-top"><strong>'+esc(name)+'</strong><span>'+display+'</span></div>'+goldTrack(n,total,color)+'</div>'}
function stylePage(){
 let a=styleMatches(),classic=a.filter(m=>m.mode!=="campaign"),ai=classic.filter(m=>m.mode==="ai");
 let ar=avatarDefs.map(x=>({...x,n:classic.filter(m=>m.avatar===x.id).length})).sort((a,b)=>b.n-a.n);
 let fav=ar[0];let avatarBlock=classic.length?'<div class="fav-feature"><div class="portrait"><img src="'+assets[fav.id]+'" alt="Portrait de '+esc(fav.name)+'"></div><div><div class="fav-label">Avatar de prédilection</div><div class="fav-name">'+esc(fav.name)+'</div><div class="fav-count">'+fmt(fav.n)+' partie(s)</div></div></div><div class="rank-list avatar-rank">'+ar.map(x=>'<div class="avatar-rank-row"><img src="'+assets[x.id]+'" alt="">'+barLine(x.name,x.n,classic.length,fmt(x.n)+' · '+formatPct(x.n,classic.length))+'</div>').join("")+'</div>':'<div class="empty">Aucun avatar joué pendant cette période.</div>';
 let factionsData=factionStats();let factionBlock='<div class="rank-list faction-rank">'+factionsData.rows.map(x=>barLine(x.name,x.n,factionsData.total,formatPct(x.n,factionsData.total),factionColors[factions.indexOf(x.name)])).join("")+'</div>';
 let diffBlock='<div class="rank-list">'+difficulties.map((d,i)=>{let n=ai.filter(m=>m.difficulty===d).length;return barLine(d,n,ai.length,fmt(n)+' · '+formatPct(n,ai.length),["#8fb99a","#9bb4ce","#c3a16b","#af86c3"][i])}).join("")+'</div>';
 let modeBlock='<div class="rank-list">'+Object.entries(modes).map(([k,label],i)=>{let n=a.filter(m=>m.mode===k).length;return barLine(label,n,a.length,fmt(n)+' · '+formatPct(n,a.length),["#8cb9d4","#b39ac9","#c5a363"][i])}).join("")+'</div>';
 return '<div class="style-grid">'+panel("Avatars préférés",avatarBlock,'<span class="small-note">Parties classiques entamées</span>',"avatar-preference")+panel("Factions favorites",factionBlock,'<span class="small-note">Decks actuels</span>')+panel("Difficultés préférées",diffBlock,'<span class="small-note">Contre l’ordinateur uniquement</span>')+panel("Modes de jeu préférés",modeBlock,'<span class="small-note">Tous modes</span>')+'</div>';
}

const isDone=a=>a.acquired;
function achievementPage(){
 state.achievementPage=Math.min(state.achievementPage,Math.max(0,Math.ceil(achievementList.length/10)-1));
 const size=10,complete=achievementList.filter(isDone).length,start=state.achievementPage*size;
 const rows=achievementList.slice(start,start+size).map(a=>{
 let done=isDone(a),masked=a.secret&&!done,n=masked?0:a.secret?1:a.n,max=a.secret?1:a.target;
 let progress=done&&a.pair?a.pair.map(x=>'<div class="pair-counter"><span>'+x.label+'</span><strong>'+fmt(Math.min(x.n,x.max))+' / '+fmt(x.max)+'</strong></div>'+goldTrack(Math.min(x.n,x.max),x.max,"#81ae88")).join(""):'<strong>'+fmt(n)+' / '+fmt(max)+'</strong>'+(max>1?goldTrack(n,max,done?"#81ae88":null):"");
 return '<article class="achievement '+(done?"completed":"")+'"><div class="achievement-text"><h3>'+esc(a.title.toLocaleUpperCase("fr-FR"))+'</h3><p class="'+(masked?"masked":"")+'">'+esc(masked?"Succès masqué jusqu’à sa découverte":a.description)+'</p></div><div class="achievement-progress">'+progress+'</div></article>'
 }).join("");
 return '<div class="achievement-heading"><div class="achievement-count"><span>Haut(s)-fait(s) accompli(s)</span><strong>'+fmt(complete)+'</strong></div></div><section class="panel achievement-panel" aria-label="Liste des hauts-faits">'+rows+'<div class="pagination achievement-pagination"><button class="ctrl-btn" id="ach-prev" '+(start===0?"disabled":"")+'>Précédent</button><span>Page '+(state.achievementPage+1)+'</span><button class="ctrl-btn" id="ach-next" '+(start+size>=achievementList.length?"disabled":"")+'>Suivant</button></div></section>';
}
function collectionPage(){
 let tiles=kpi("Cartes uniques",fmt(ownedDifferent)+" / "+fmt(catalog.length),formatPct(ownedDifferent,catalog.length)+" des cartes obtenables")+kpi("Cartes possédées",fmt(ownedCopies)+" / "+fmt(maxCopies),formatPct(ownedCopies,maxCopies)+" des cartes obtenables")+kpi("Avatars débloqués",ownedAvatars+" / "+avatarTotal)+kpi("Dos de cartes débloqués",ownedBacks+" / "+backTotal)+kpi("Decks actifs",savedDecks.length+" / "+maxDecks)+kpi("Secrets découverts",fmt(secretCount));
 let typed=["Serviteur","Sort","Approvisionnement"].map(t=>{let c=catalog.filter(x=>x.type===t);let n=c.filter(x=>owned.get(x.id)>0).length;return barLine(({Serviteur:"Serviteurs",Sort:"Sorts",Approvisionnement:"Approvisionnements"})[t],n,c.length,fmt(n)+" / "+fmt(c.length)+" · "+formatPct(n,c.length))}).join("");
 return '<div class="kpis collection-kpis">'+tiles+'</div>'+fold("types","Cartes par type",'<div class="rank-list">'+typed+'</div>')+(secretCount?fold('secret-rewards','Secrets découverts',STATISTICS_REWARDS.filter(r=>profile.statistics.rewards[r.id]).map(r=>'<p><a class="ctrl-btn" href="'+esc(r.file)+'" download="'+esc(r.id)+'.png">Télécharger '+esc(r.name)+'</a></p>').join('')):'');
}
function historyUI(){return '<div class="tools-row"><div class="left"><label for="history-search" class="small-note">Rechercher</label><input id="history-search" type="search" placeholder="Avatar, deck, résultat…" value="'+esc(state.historySearch)+'"></div><span class="small-note">Du plus récent au plus ancien</span></div><div id="history-table"></div>'}
function renderHistory(a){
 let q=normalize(state.historySearch).trim();let items=a.slice().reverse().filter(m=>normalize(m.avatarName+" "+m.deck+" "+modes[m.mode]+" "+outcomes[m.outcome]+" "+dateStr(m.date)+" "+(m.difficulty||"")).includes(q));
 let pages=Math.max(1,Math.ceil(items.length/10));state.historyPage=Math.min(state.historyPage,pages-1);
 let rows=items.slice(state.historyPage*10,state.historyPage*10+10).map(m=>[dateStr(m.date),modes[m.mode],esc(m.avatarName),esc(m.deck),'<span class="out-'+m.outcome+'">'+outcomes[m.outcome]+'</span>',fmtDur(m.seconds),fmt(m.turns)]);
 $("#history-table").innerHTML=table([["Date"],["Mode"],["Avatar"],["Deck"],["Résultat"],ncol("Durée"),ncol("Tours")],rows)+'<div class="pagination"><span>'+fmt(items.length)+' partie(s) · Page '+(state.historyPage+1)+' / '+pages+'</span><button class="ctrl-btn" id="history-prev" '+(state.historyPage===0?"disabled":"")+'>Précédent</button><button class="ctrl-btn" id="history-next" '+(state.historyPage>=pages-1?"disabled":"")+'>Suivant</button></div>';
}
function historyPage(){
 let a=historyMatches(),s=summarize(a),completed=s.w+s.l+s.d;
 let avg=a.length?fmt(sum(a,"turns")/a.length):"—";
 let breakdown='<div class="result-bar" role="img" aria-label="Proportion des parties avec conclusion">'+[["win",s.w],["loss",s.l],["draw",s.d]].map(([k,n])=>'<span class="seg-'+k+'" style="width:'+(completed?n/completed*100:0)+'%"></span>').join("")+'</div><div class="result-legend">'+[["win","Victoire(s)",s.w],["loss","Défaite(s)",s.l],["draw","Match(s) nul(s)",s.d]].map(([k,label,n])=>'<div><i class="swatch '+k+'"></i><span>'+label+'</span><strong>'+fmt(n)+' · '+formatPct(n,completed)+'</strong></div>').join("")+'</div>';
 return '<div class="kpis history-kpis">'+kpi("Partie(s) jouée(s)",fmt(s.n))+kpi("Moyenne de tours par partie",avg)+kpi("Plus longue série de victoires",fmt(bestStreak(a)))+kpi("Sans conclusion",fmt(s.u))+'</div>'+panel("Résultats",breakdown)+'<div class="gap-block"></div>'+fold("history","Historique",historyUI());
}
function miscPage(){
 const val=k=>fmt(sum(matches,k)),m=(l,k,icon)=>metric(l,val(k),icon);
 return fold("misc-activity","Activité générale",'<div class="detail-grid"><div>'+m("Tours joués (hors adversaires)","turns")+m("Serviteurs invoqués","serv")+m("Cartes piochées","drawn")+'</div><div>'+m("Sorts lancés","spell")+m("Approvisionnements joués","sup")+'</div></div>')+
 fold("misc-combat","Combats et soins",'<div class="detail-grid"><div>'+m("Serviteurs adverses détruits","kills","atk")+m("Serviteurs alliés perdus","lost","atk")+m("Points de vie rendus","healing","pdv")+'</div><div>'+m("Dégâts infligés aux Serviteurs adverses","damageServ","atk")+m("Dégâts infligés aux avatars adverses","damageAvatar","atk")+'</div></div>')+
 fold("misc-resources","Ressources",'<div class="detail-grid"><div>'+resourceDefs.slice(0,4).map(([k,n,i])=>m(n+" généré",k,i)).join("")+'</div><div>'+resourceDefs.slice(4).map(([k,n,i])=>m(n+(k==="echoGenerated"?" générés":k==="selene"?" généré":" générée"),k,i)).join("")+m("Échos consommés","echoConsumed","ame")+'</div></div>')+
 fold("misc-actions","Actions particulières",'<div class="detail-grid"><div>'+m("Cartes adverses volées ou copiées","stolen")+'</div><div>'+m("Serviteurs « Mages du Cercle » joués","mages")+'</div></div>');
}

function campaignPage(){
const rows=campaignStatistics(profile),available=rows.filter(c=>c.definition.available),done=available.reduce((s,c)=>s+c.completed.length,0),total=available.reduce((s,c)=>s+c.definition.chapters.length,0),finished=available.filter(c=>c.finished).length,a=matches.filter(m=>m.mode==='campaign'),s=summarize([...Object.values(profile.statistics.legacyCampaign||{}).map(m=>({...m,seconds:0})),...a]);
const lines=rows.map(({definition:d,completed,finished})=>'<div class="campaign-line '+(d.available?'':'unavailable')+'"><img src="'+esc(d.emblem)+'" alt=""><div><h4>'+esc(d.name)+'</h4>'+(d.available?goldTrack(completed.length,d.chapters.length)+'<div class="small-note">'+fmt(d.chapters.length-completed.length)+' chapitre(s) restant à terminer</div>':'<div class="small-note">Prochainement disponible</div>')+'</div><div class="progress-n">'+(d.available?fmt(completed.length)+' / '+fmt(d.chapters.length):'—')+'</div></div>').join('');
const axes=available.map(({definition:d,completed})=>fold('axes-'+d.id,esc(d.name)+' · progression par axe','<div class="chapter-grid">'+d.axes.map((axis,i)=>'<div class="chapter-axis"><div class="axis-title">'+esc(axis.name)+'</div><div class="chapter-cells">'+d.chapters.filter(c=>c.axis===i).map(c=>'<span class="chapter-dot '+(completed.includes(c.id)?'done':'')+'" title="'+esc(c.name)+' · '+(completed.includes(c.id)?'Terminé':c.launchConfig?'Disponible':'Contenu à venir')+'"></span>').join('')+'</div></div>').join('')+'</div>')).join('');
return '<div class="kpis">'+kpi('Chapitre(s) terminé(s)',fmt(done)+' / '+fmt(total))+kpi('Campagne(s) terminée(s)',fmt(finished)+' / '+fmt(available.length),'Campagne(s) disponible(s)')+kpi('Partie(s) de campagne',fmt(s.n),'dont '+fmt(s.w)+' victoire(s)')+kpi('Temps de jeu en campagne',fmtTime(s.duration))+'</div>'+fold('campaign-progress','Progression par campagne',lines)+axes+fold('camp-records','Bilan des tentatives','<div class="detail-grid"><div>'+metric('Victoire(s)',fmt(s.w))+'</div><div>'+metric('Défaite(s)',fmt(s.l))+metric('Taux de victoire (tentatives)',formatPct(s.w,s.w+s.l+s.d))+'</div></div>',false);
}
function render({resetScroll=true}={}){
 $("#page-title").textContent=tabs.find(t=>t[0]===state.tab)[1];$("#nav").innerHTML=tabs.map(([id,label])=>'<button class="nav-btn '+(state.tab===id?'active':'')+'" data-tab="'+id+'" '+(state.tab===id?'aria-current="page"':'')+'><span class="diamond"></span><span>'+label+'</span><span class="chev">›</span></button>').join('');
 let temporal=["style","history"].includes(state.tab);
 $("#period").closest(".filter").hidden=!temporal;$("#mode").closest(".filter").hidden=state.tab!=="history";$("#scope-label").hidden=temporal;
 $("#scope-label").textContent=({collection:"État actuel de la collection",achievements:"",campaigns:"Progression globale · depuis le début",misc:"Depuis le début"})[state.tab]||"";
 $("#period").value=state.period;$("#mode").value=state.mode;
 let fn={style:stylePage,achievements:achievementPage,collection:collectionPage,campaigns:campaignPage,history:historyPage,misc:miscPage}[state.tab];$("#content").innerHTML=fn();
 if(state.tab==="history")renderHistory(historyMatches());
 $("#content").querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>{state.folds[d.dataset.fold]=d.open}));
 if(resetScroll)$("#content").scrollTop=0;
}
function go(tab){state.tab=tab;state.historyPage=0;render()}
$("#nav").addEventListener("click",e=>{let b=e.target.closest("[data-tab]");if(b){uiSuccess('menu');go(b.dataset.tab);}});
$("#content").addEventListener("click",e=>{
 let b=e.target.closest("button");if(!b||b.disabled)return;
 if(b.id==="history-prev"||b.id==="history-next"){state.historyPage+=b.id==="history-next"?1:-1;renderHistory(historyMatches())}
 if(b.id==="ach-prev"||b.id==="ach-next"){state.achievementPage+=b.id==="ach-next"?1:-1;render()}
});
$("#content").addEventListener("input",e=>{if(e.target.id==="history-search"){state.historySearch=e.target.value;state.historyPage=0;renderHistory(historyMatches())}});
$("#period").addEventListener("change",e=>{state.period=e.target.value;state.historyPage=0;render({resetScroll:false})});
$("#mode").addEventListener("change",e=>{state.mode=e.target.value;state.historyPage=0;render({resetScroll:false})});

let closed=false,reading=false,pending=false;
async function refresh(){if(closed)return;if(reading){pending=true;return;}reading=true;try{const saved=await storage.load();const next=activeProfile(saved);if(!next){window.EloronNavigateReplace('./bienvenue.html');return;}profile=next;
 const c=collectionStatistics(profile,catalogue);catalog=catalogue.cards.filter(c=>c.type!=='Avatar'&&c.obtainability==='OBTAINABLE'&&c.maxOwned>0);avatarDefs=catalogue.cards.filter(c=>c.type==='Avatar').map(c=>({id:c.id,name:c.name}));for(const c of avatarDefs)assets[c.id]=avatarAssetMedia[c.id].portrait;
 savedDecks=profile.decks||[];owned=new Map(Object.entries(profile.cards));ownedDifferent=c.different;ownedCopies=c.copies;maxCopies=c.maxCopies;ownedAvatars=profile.avatars.length;ownedBacks=profile.backs.length;avatarTotal=c.avatars;backTotal=c.backs;secretCount=c.secrets;
 matches=Object.values(profile.statistics.matches).sort((a,b)=>a.startedAt.localeCompare(b.startedAt)||a.id.localeCompare(b.id)).map(m=>({...m,...m.counters,mode:({solo:'ai',multiplayer:'multi',campaign:'campaign'})[m.mode],date:new Date(m.startedAt),difficulty:({novice:'Novice',adept:'Adepte',master:'Maître',circle:'Mage du Cercle'})[m.difficulty]}));
 achievementList=achievementProgress(profile,catalogue,definitions).filter(a=>a.available).map(publicAchievement);
 $('#tracking-since').textContent=profile.statistics.history==='since'?'Suivi depuis le '+new Intl.DateTimeFormat('fr-FR').format(new Date(profile.statistics.since))+'. Historique antérieur indisponible.':'';
 document.body.dataset.activeProfileId=profile.profileId;render({resetScroll:false});document.body.dataset.ready='true';document.body.setAttribute('aria-busy','false');
 }catch(error){$('#content').replaceChildren();const e=document.createElement('p');e.className='statistics-error';e.setAttribute('role','alert');e.textContent='Les statistiques ne peuvent pas être chargées. Vos données sont conservées. Rechargez cette page pour réessayer.';$('#content').append(e);console.error(error);document.body.dataset.ready='error';}finally{reading=false;if(pending){pending=false;void refresh();}}}
try{({catalogue,definitions}=await loadStatisticsReference());storage=await openProfileStorage();storage.subscribe(()=>void refresh());$('#product-version').textContent=await productVersionLabel();await refresh();}catch(e){console.error(e);$('#content').textContent='Le registre est indisponible. Vos données sont conservées.';document.body.dataset.ready='error';}
addEventListener('focus',()=>void refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});addEventListener('pagehide',()=>{closed=true;storage?.close();},{once:true});
