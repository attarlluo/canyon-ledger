const $=id=>document.getElementById(id),el=(t,c='',s='')=>{let e=document.createElement(t);e.className=c;e.textContent=s;return e},btn=(s,fn,c='')=>{let b=el('button',c,s);b.onclick=fn;return b},key=KEY+year,channels=['月度福利册','直购','神秘 / 奇幻商店','祈愿 / 抽奖','战令','兑换','礼包','赠送','其他'],scores=['性价比','颜值','手感'],owns=['付费持有','免费持有','未持有',pendingOwnership],wants=['想买','观望 / 犹豫','不想买','等返场','等折扣'],yes=['买了超爱','买得值','喜欢但买贵了','买了还行','很少用','后悔买了','还没试够'],no=['后悔没买','幸好没买','错过已释怀','还在心动','无感'],free=['超爱','还不错','很少用','不合心意','还没试够'];
let db={items:{},custom:[],note:'',cash:''},filter='全部',current,tab=0;
db=project(annualData)
let listNames=()=>names.concat(db.custom),state=i=>db.items[i]||{},paid=x=>x.own===owns[0],active=x=>Object.keys(x).some(k=>!['skip','autoMonth','originMonth'].includes(k)&&x[k]!==''&&x[k]!=null&&x[k]!==false),rows=()=>listNames().map((name,i)=>({...state(i),i,name})).filter(r=>!r.skip&&active(state(r.i))),sum=(a,k)=>a.reduce((t,r)=>t+Math.round(Number(r[k]||0)*100),0)/100,has=(x,k)=>x[k]!=null&&x[k]!=='',avg=(a,k)=>{let f=a.filter(x=>x[k]);return f.length?(sum(f,k)/f.length).toFixed(1):'—'};
let mode=0;
const norm=n=>n.replace(/[·\s]/g,''),tabs=['活动时间线','福利册返场','自填','奇幻商店','全部皮肤'],index=new Map();
listNames().forEach((n,i)=>index.set(norm(n),i));
for(let e of calendar){e.ids=e.skins.map(id=>pos.get(id));e.month=Number(e.date.slice(0,2));e.label=e.book?'月度福利册 · 限定返场':e.event;e.day=e.date.slice(0,2)+'.'+e.date.slice(2)}
const legacyMarket=e=>e.id.startsWith('v12-')&&e.event.includes('奇幻商店')
const official=new Set(calendar.filter(e=>!legacyMarket(e)).flatMap(e=>e.ids))
const skinCutoff=pageDay<year+'-12-31'?pageDay:year+'-12-31'
const canListSkin=i=>i>=names.length||catalogSkinAvailable(catalog[i].id,skinCutoff)||active(state(i))||state(i).skip||db.pinned?.includes(i)
for(let i=0;i<=12;i++)$('series').add(new Option(i?i+' 月':'全年活动',i)); tintOptions($('series'))
for(let s of ['已填渠道 · 全部',...channels])$('channel').add(new Option(s));
function head(root,e){let h=el('div','event'),a=el('a','','来源 ↗');a.href=e.url;a.target='_blank';a.rel='noopener noreferrer';h.append(el('b','',e.day),el('strong','',e.label+(e.continuation?' · 延续':'')),a);if(e.continuation)h.append(el('small','','原始开场 '+e.start));if(!e.url)a.remove();if(e.id.startsWith('e-'))h.append(el('small','',[e.kind,e.channel,e.start+' 至 '+e.end,e.verified?'已核实':'待核实'].join(' · ')));root.append(h,el('div','price',e.price));if(e.note){let l=el('a','','兑换资料 ↗');l.href='https://m.sohu.com/a/1060392099_100077602';l.target='_blank';l.rel='noopener noreferrer';root.append(uxDetails('兑换补充资料',e.note,l))}}
function switchMode(k){focusEvent=null;if($('focusCaption'))$('focusCaption').textContent='';mode=k;$('q').value='';$('series').selectedIndex=0;$('channel').selectedIndex=0;filter='全部';render()}
function save(){
 const label=$('saved')
 try{persist();label.textContent='✓ 已保存';label.dataset.saveState='ok';return true}
 catch{label.textContent='未保存，请备份';label.dataset.saveState='failed';return false}
}
function meta(){let a=rows(),own=ownershipCounts(a);$('meta').textContent='已填 '+a.length+'　已有 '+own.total+'　付费 '+own.paid+'　略过 '+Object.values(db.items).filter(r=>r.skip).length}
function render(){let finishMove=positions('#list details[open] .quickRow');
meta();$('filters').replaceChildren(...['全部','已填','想买','观望',...stateFilters].map(s=>btn(s,()=>{filter=s;render()},filter===s?'on':'')));
$('mode').replaceChildren(...tabs.map((s,i)=>btn(s,()=>switchMode(i),mode===i?'on':'')));
flow();finishMove();monthStyle($('series'),+$('series').value);$('series').classList.toggle('selectedMonth',!!+$('series').value);$('refine').textContent=(filter!=='全部'||+$('series').value||$('channel').selectedIndex)?'已筛选':'筛选'}
$('q').oninput=$('channel').onchange=render;
$('series').onchange=()=>{focusEvent=null;if($('focusCaption'))$('focusCaption').textContent='';render()};
function openRow(i,m=tab===0?entryMonths.get(i):0,shop=false){uxCloseHint();editingMonth=+state(i).originMonth||m;shopEdit=shop;undoBatch=null;current=i;$('title').textContent=listNames()[i];drawFields();$('edit').showModal();$('edit').scrollTop=0
 if(state(i).own===pendingOwnership)$('fields').querySelector('[data-option="own"] button')?.focus({preventScroll:true})
}
function drawFields(){uxCloseHint();let mm=+state(current).month||editingMonth;monthStyle($('edit'),mm);$('edit').classList.toggle('hasMonth',!!mm);let x=db.items[current]??={},F=$('fields');F.replaceChildren();
const finishLabel=x.own===pendingOwnership?'保存待补充':'完成';$('done').textContent=finishLabel;const events=(activityIndex.bySkin.get(catalog[current]?.id)||[]).filter(e=>!legacyMarket(e));if(events.length){let eventInfo=el('div');for(let e of events)head(eventInfo,e);let d=uxDetails('活动、价格与来源 · '+events.length+' 场',eventInfo);d.classList.add('ux-known-disclosure');F.append(d)}if(prior(current))F.append(uxHeading('h3',prior(current),'可只填今年评分和意愿，无需重复记购入。'));
function choices(k,t,opts){const notes={own:x.own===pendingOwnership?'已有，获取方式待分类。记得时可选付费或免费，忘了可保留待分类。':'',want:'可回填入手前的想法。',heart:'现在有多喜欢？1 分最低，5 分最高，点已选分数取消。'};F.append(notes[k]?uxHeading('h3',t,notes[k]):el('h3','',t));let w=el('div','wrap');for(let o of opts)w.append(btn(o,()=>{let value=x[k]===o?'':o;if(k==='own'&&paid(x)&&value!==owns[0]&&(has(x,'m')||has(x,'p'))&&!confirm('更改持有分类会清除这款已填的现金分摊和点券。继续吗？'))return;x[k]=value;if(active(x)&&editingMonth&&!x.originMonth)x.originMonth=editingMonth;if(k==='own'){autoMonth(x,editingMonth);delete x.pick;x.feel='';if(!paid(x)){delete x.heart;delete x.month;delete x.autoMonth;delete x.regret;x.p=x.m='';delete x['性价比']}if(!held(x))x.fav=false}let pos=$('edit').scrollTop;save();drawFields();$('edit').scrollTop=pos;let group=[...F.querySelectorAll('[data-option]')].find(g=>g.dataset.option===k);let item=group?.children[opts.indexOf(o)];if(item){item.focus({preventScroll:true});glide(item,[{transform:'scale(.9)'},{transform:'scale(1)'}],150)}},x[k]===o?'on':''));w.dataset.option=k
if(typeof opts[0]==='number')w.classList.add('ratings')
for(let [i,b] of [...w.children].entries()){toneButton(b,k,opts[i]);b.setAttribute('aria-pressed',String(x[k]===opts[i]));if(w.classList.contains('ratings')&&+x[k]>i)b.classList.add('filled')}
F.append(w)}
function tick(k,label){let l=el('label'),v=el('input');v.type='checkbox';v.checked=!!x[k];l.append(v,label);if(k==='skip')v.setAttribute('aria-label','略过本款，保留记录但不统计');v.onchange=()=>{x[k]=v.checked;if(k==='fav'&&x[k])for(let y of Object.values(db.items))if(y!==x)y.fav=false;save()};F.append(l)}
tick('skip','略过本款（不统计）');choices('own','今年持有情况',owns);
choices('want','购买意愿',wants);
if(x.own)choices('feel',x.own===owns[2]?'未持有感受':'持有感受',paid(x)?yes:held(x)?free:no);
if(held(x))tick('fav','我的年度最爱（单选）');
if(paid(x)){choices('heart','心动值',[1,2,3,4,5]);let month=el('select');month.add(new Option('购买月份 · 未知',''));for(let j=1;j<=12;j++)month.add(new Option(j+' 月',j));tintOptions(month);month.value=x.month||'';month.onchange=()=>{x.month=month.value;delete x.autoMonth;save();drawFields()};F.append(uxHeading('h3','实际购买月份',x.autoMonth?'已按活动开场月预填，可修改。':''),month)}
if(paid(x))choices('regret','后悔程度',['不后悔','有一点','挺后悔','非常后悔']);if(paid(x)){let grid=el('div','grid');for(let [k,t]of [['p','点券'],['m','实付分摊 / 元']]){let l=el('label','',t),input=el('input');input.type='number';input.min=0;input.step=k==='p'?1:.01;input.inputMode=k==='p'?'numeric':'decimal';input.disabled=linked(current);input.placeholder=input.disabled?'已关联独立流水':'选填';input.value=x[k]??'';input.oninput=()=>{x[k]=input.validity.valid?input.value:'';save()};input.onblur=()=>input.value=x[k]??'';l.append(input);grid.append(l)}F.append(uxHeading('h3','消费记录','点券填游戏内消耗，实付分摊填现金。记不清可留空，整池或礼包费用只记一次。'),grid)}
choices('how','获取渠道',channels);
F.append(uxHeading('h3','评分','1 分最低，5 分最高。不了解可留空，再点一次取消。未持有的性价比仅是预期，不计入实购平均。'));for(let k of scores)if(k!=='性价比'||paid(x)||x.own===owns[2])choices(k,k+(k==='性价比'&&!paid(x)?'（预期）':''),[1,2,3,4,5]);
F.append(el('h3'),btn(finishLabel,()=>$('edit').close(),'primary'))}
$('edit').onclose=()=>{uxCloseHint();let old=[...document.querySelectorAll('#list details[open]')].map(d=>d.querySelector('span').textContent),y=scrollY;save();render();if(tab===1)analyze();scrollTo(0,y);$('list').querySelector('[data-track="'+current+'"] .nameQ')?.focus({preventScroll:true})};
$('done').onclick=()=>$('edit').close();
function addSkin(n){
let i=listNames().findIndex(x=>norm(x)===norm(n))
if(i>=0&&!canListSkin(i)){notice('这款皮肤尚未进入可填写清单，请等已核实活动开场。');return}
if(i<0){db.custom.push(n.slice(0,50));i=listNames().length-1}
if(storeMonth){
 const x=state(i)
 if(!active(x)&&!x.skip){
  db.items[i]={own:pendingOwnership,originMonth:storeMonth}
  save()
 }
 $('picker').close();openRow(i,storeMonth,true);return
}
if(!official.has(i))db.pinned=[...new Set([...(db.pinned||[]),i])]
$('picker').close();switchMode(official.has(i)?activityIndex.bySkin.get(catalog[i]?.id).find(e=>!legacyMarket(e)).book?1:0:2);save();openRow(i)
}
$('new').onclick=()=>{storeMonth=0;
let D=$('picker'),q=el('input'),h=el('select'),area=el('div','wrap'),raw=el('input'),map=new Map
for(let [i,n] of listNames().entries()){
if(!canListSkin(i))continue
let hero=n.split(/[ ·]/)[0]
if(!map.has(hero))map.set(hero,new Map)
map.get(hero).set(norm(n),[n,i])
}
q.placeholder='搜英雄或皮肤名';raw.placeholder='没找到？输入英雄＋皮肤名';raw.maxLength=50
function show(){area.replaceChildren()
for(let [n,i] of map.get(h.value)?.values()||[]){
if(!norm(n).includes(norm(q.value.trim())))continue
let b=btn(n.slice(h.value.length).replace(/^\s*·?\s*/,'')||n,()=>addSkin(n))
if(official.has(i)||active(state(i))||state(i).skip)b.append(el('small','',state(i).skip?' · 已略过':active(state(i))?' · 已填':' · 活动内'))
area.append(b)}
if(!area.children.length)area.append(el('p','','库里没找到，可以直接手填。'))}
q.oninput=()=>{h.replaceChildren();for(let k of [...map.keys()].sort((a,b)=>a.localeCompare(b,'zh-CN')))if([...map.get(k).keys()].some(v=>v.includes(norm(q.value.trim()))))h.add(new Option(k,k));show()}
h.onchange=show;q.oninput()
D.replaceChildren(btn('关闭',()=>D.close()),el('h2','','按英雄补录'),q,h,area,uxDetails('补录说明','点皮肤进入填写；已有款会打开原记录。'),raw,btn('手动添加',()=>{if(raw.value.trim())addSkin(raw.value.trim())},'primary'))
D.showModal();D.scrollTop=0
}
for(let k of ['note','cash']){$(k).value=db[k];$(k).oninput=()=>{db[k]=$(k).validity.valid?$(k).value:'';save()}}
function analyze(){let a=rows(),p=a.filter(paid),m=p.filter(x=>has(x,'m')),z=p.filter(x=>has(x,'p')),C=$('charts'),stats=el('div','stats');C.replaceChildren(stats);
for(let [l,v] of [['付费款数',p.length],['实付分摊',m.length?'¥'+sum(m,'m'):'—'],['消耗点券',z.length?sum(z,'p'):'—']]){let d=el('div');d.append(el('small','',l),el('b','',v));stats.append(d)}
const own=ownershipCounts(a);C.append(el('p','','已有 '+own.total+' 款 · '+ownershipLine(own)));
C.append(uxDetails('统计口径','已填实付 '+m.length+' 款、点券 '+z.length+' 款；未填金额不计入合计。皮肤分摊和充值是不同口径。'));
let cardGuess=el('article','prediction')
C.append(cardGuess)
if(has(db,'estimate')){
let delta=Math.round(sum(m,'m')*100)-Math.round(db.estimate*100)
cardGuess.append(el('small','','我的预估　¥'+db.estimate+'　 /　已填 '+m.length+' 笔分摊'),el('h2','',!m.length?'等第一笔金额揭晓':delta>0?'已比预估多花 ¥'+delta/100:delta<0?'目前比预估少 ¥'+(-delta/100):'目前和预估分毫不差'),uxDetails('预估比较口径',(p.length>m.length?'还有 '+(p.length-m.length)+' 笔付费记录未填金额。':'')+'按已填分摊动态比较，全年充值另记。'))
}
cardGuess.append(btn(has(db,'estimate')?'修改预估':'补填个人预估',()=>askGuess(false)))
function bars(title,pairs,max){C.append(el('h2','',title));let g=el('div');C.append(g);if(!pairs.length)g.append(el('p','','尚无对应记录'));for(let [k,n,s]of pairs){let d=el('div','bar'),t=el('div','track'),i=el('i');i.style.width=(100*n/(max||1))+'%';if(title.startsWith('实购评分'))i.style.background=tierColors[5-Math.round(n)];t.append(i);d.append(el('span','',k),t,el('strong','',s??n+' 款'));g.append(d)}}
function dist(title,arr,k){let count=new Map();for(let x of arr)if(x[k])count.set(x[k],(count.get(x[k])||0)+1);bars(title,[...count].sort((a,b)=>b[1]-a[1]),arr.filter(x=>x[k]).length)}
let money=m.length>0
const host=el('div'),controls=el('div','wrap')
C.append(controls,host)
function draw(){
controls.replaceChildren(...['实付分摊','付费笔数'].map((s,i)=>btn(s,()=>{money=!i;draw();plotMotion()},money===!i?'primary':'')))
host.replaceChildren()
for(let [title,k] of [['从哪里买','how'],['买完什么感受','feel']]){
let {parts,total}=splitPie(p,k,money),block=el('article','breakdown')
host.append(block);block.append(uxHeading('h2',title,'点色块或分类，展开对应明细。'))
if(!total){block.append(el('p','','暂无数据，试试切换统计口径。'));continue}
let colors=partColors(k,parts),ring=el('div','ring'),core=el('div'),detail=el('div','drill'),start=0,segments=[]
core.append(el('small','',money?'已填分摊':'付费记录'),el('b','',money?'¥'+total:total+' 笔'));ring.append(core);block.append(ring)
for(let [j,{label,value,items}] of parts.entries()){
let end=start+value/total*100
let gap=parts.length===1?0:Math.min(.32,(end-start)*.09)
segments.push(colors[j]+' '+start+'% '+(end-gap)+'%', '#fffaf5 '+(end-gap)+'% '+end+'%');start=end
let b=btn('',()=>{let same=detail.dataset.open===label;detail.replaceChildren();detail.dataset.open=same?'':label;block.querySelectorAll('.legend').forEach(e=>e.setAttribute('aria-expanded',String(e===b&&!same)));if(!same){b.after(detail);glide(detail,[{opacity:.3,transform:'translateY(-5px)'},{opacity:1,transform:'none'}]);detail.append(el('b','',label));for(let r of items)detail.append(el('p','',r.name+'　'+(has(r,'m')?'¥'+r.m:'金额未填')))}},'legend')
let dot=el('i');dot.style.background=colors[j];b.style.setProperty('--slice',colors[j]);b.append(dot,el('span','',label),el('b','',money?'¥'+value:value+' 笔'),el('span','',(100*value/total).toFixed(1)+'%'));block.append(b)
}
ring.style.background='conic-gradient('+segments.join(',')+')';block.append(detail)
ring.onclick=e=>{let r=ring.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<r.width*.325)return
let v=((Math.atan2(y,x)/(2*Math.PI)+1.25)%1)*total;let ix=parts.findIndex(t=>(v-=t.value)<0);block.querySelectorAll('.legend')[ix]?.click()}
}}
draw()
profile(C,p);extraCharts(C,p)
bars('实购评分 · 满分 5 分',scores.filter(k=>p.some(x=>x[k])).map(k=>[k,avg(p,k),avg(p,k)+' / '+p.filter(x=>x[k]).length+'款']),5);
dist('未持有的感受',a.filter(x=>x.own===owns[2]),'feel');dist('购买意愿',a,'want');
let waste=p.filter(x=>['后悔买了','很少用'].includes(x.feel)&&has(x,'m'));if(waste.length)C.append(el('p','','很少用或后悔买的记录中，已填金额的 '+waste.length+' 款合计 ¥'+sum(waste,'m')+'。'));C.append(btn('生成分享卡 →',()=>jump(2),'primary'));plotMotion()}
function jump(i){uxCloseHint();wheelClose();let entering=tab!==4;stopFilm();flushPlots();tab=i;navState(i);document.querySelectorAll('main>section').forEach((s,j)=>s.hidden=i!==j);document.body.classList.toggle("cinema",i===4);if(i===4){if(entering){conversion=null;reportVisible=false};gala(scene)};if(i===1){analyze();refreshLedger(true)}if(i===5)refreshLedger();if(i===2){$('log').hidden=true;showBoards()}scrollTo(0,0)}
buildNav();$('go').onclick=()=>jump(1);
$('txt').onclick=()=>{let a=rows();$('log').value=[year+' 王者皮肤账本',...a.map(x=>[x.name,x.own,x.want,x.feel,x.how,...scores.map(k=>x[k]?k+x[k]:''),x.fav?'★':'',...($('hide').checked||!paid(x)?[]:[has(x,'p')?x.p+'点券':'',has(x,'m')?'¥'+x.m:''])].filter(Boolean).join(' / ')),'个人备注：'+db.note].join('\n');$('log').hidden=false;$('log').select()};


$('link').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('alert').textContent='链接已复制，粘贴至浏览器打开。'}catch{prompt('复制链接',location.href)}};
$('refine').onclick=()=>{let d=$('drawer');d.hidden=!d.hidden;$('refine').setAttribute('aria-expanded',String(!d.hidden));if(!d.hidden)glide(d,[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}])}
render();
function keepPlace(){try{sessionStorage.setItem(key+'place',JSON.stringify({y:scrollY,activity:activityPlace(),historyRoute:historyRoute(),journalMonth:document.querySelector(".inJournal .journalMonths [aria-pressed=true]")?.textContent,deep,tab,filter,mode,q:$('q').value,series:$('series').selectedIndex,channel:$('channel').selectedIndex,drawer:!$('drawer').hidden,open:[...document.querySelectorAll('#list details[open]')].map(d=>d.querySelector('span').textContent),editing:$('edit').open?current:null}))}catch{}}
window.addEventListener('pagehide',keepPlace);document.addEventListener('visibilitychange',()=>{if(document.hidden)keepPlace()})
function restorePlace(){
try{let pos=JSON.parse(sessionStorage.getItem(key+'place'));if(pos){$('drawer').hidden=!pos.drawer;$('refine').setAttribute('aria-expanded',String(!!pos.drawer));deep=!!pos.deep;mode=pos.mode||0;filter=pos.filter;$('q').value=pos.q;$('series').selectedIndex=pos.series;$('channel').selectedIndex=pos.channel;restoreActivityPlace(pos.activity);render();for(let d of document.querySelectorAll('#list details')){d.open=pos.open.includes(d.querySelector('span').textContent);if(d.open){d.ontoggle?.();d.dispatchEvent(new Event('toggle'))}}jump(pos.tab);if(pos.tab===0&&!focusEvent){if(pos.journalMonth)restoreJournal(pos.journalMonth);else restoreHistoryRoute(pos.historyRoute)};scrollTo(0,pos.y);if(pos.editing!=null&&listNames()[pos.editing])openRow(pos.editing)}}catch{}
}
function askGuess(first){
$('amount').value=db.estimate??'';$('estimateYear').textContent=year
$('commit').textContent=first?'记下，开始盘点 →':'保存预估'
$('pass').textContent=first?'先跳过':'取消'
$('guess').showModal()
}
$('estimate').onsubmit=e=>{
e.preventDefault()
if(!e.target.reportValidity())return
db.estimate=Number($('amount').value);save();$('guess').close()
if(tab===1)analyze()
maybeStartGuide()
}
$('pass').onclick=()=>{if(!has(db,'estimate')){db.estimate='';save()}$('guess').close();maybeStartGuide()}
if(!('estimate' in db)&&!$('edit').open)askGuess(true)
