let scene=0,monthG=0,stamp=-1
const acts=['花费揭晓','消费人格','年度最爱','最佳性价比','最后悔入手','最意难平','偏好雷达','年度三榜']
function theme(t){
return /犹豫|心痛|真香/.test(t)?['#712d59','#ffb56b','心']:/手感|指尖/.test(t)?['#19375b','#dae6f0','触']:/折扣|福利|性价比/.test(t)?['#07564a','#ffda87','券']:/原画|颜值|衣柜|收藏/.test(t)?['#533c71','#ffd4e3','赏']:/祈愿|愿望/.test(t)?['#29366c','#fee295','愿']:/后悔|退款|时光/.test(t)?['#782f38','#ffdcac','忆']:['#932f42','#f9ceb0','奖']
}
function awards(){
let a=rows().filter(x=>!nIsHero(x.name)),p=a.filter(paid),o=a.filter(held),rank=x=>['不后悔','有一点','挺后悔','非常后悔'].indexOf(x.regret)
return [o.find(x=>x.fav)||o.find(x=>['买了超爱','超爱'].includes(x.feel)),p.filter(x=>x.性价比>=4||x.feel==='买得值'&&!x.性价比).sort((x,y)=>(y.性价比||0)-(x.性价比||0)||Number(y.feel===yes[1])-Number(x.feel===yes[1]))[0],p.filter(x=>rank(x)>=2||!x.regret&&x.feel==='后悔买了').sort((x,y)=>rank(y)-rank(x))[0],a.find(x=>x.feel==='后悔没买')]
}
let reportVisible=false
function storyArt(i,f=1){
let c=el('canvas');c.width=1080;c.height=1440
let a=rows(),p=a.filter(paid),{main,side}=persona26(a)
if(i===7){let all=listNames();let podium=ranking().auto.map((ids,j)=>(Array.isArray(db.boards?.[j])?db.boards[j]:ids).filter(k=>all[k]&&!state(k).skip).slice(0,5).map(k=>({name:all[k],id:k})))
drawPoster(c,podium,false)
let ctx=c.getContext('2d');ctx.fillStyle=pine;ctx.font='bold 37px system-ui';ctx.textAlign='right';ctx.fillText('共 '+new Set(podium.flat().map(t=>t.id)).size+' 款上榜',1020,200,230);return c}
let [bg,accent,seal]=theme(i===1?main.label:['','', '心痛','折扣','退款','愿望','手感'][i]),g=c.getContext('2d')
if(i>0&&i<6){
bg=[null,'#362852','#761d51','#00504f','#792539','#1b285e'][i]
accent=[null,'#efd5ff','#ffe4aa','#bcffde','#ffdbbb','#cfedff'][i]
}
if(i===6){bg='#fff9ef';accent='#76324a'}
function text(s,y,size,color=i===6?'#392438':paper,x=540,max=910){g.font=(size>=70?'700 ':'550 ')+size+'px "Noto Sans CJK SC",system-ui,sans-serif';g.fillStyle=color;g.textAlign='center';g.fillText(s,x,y,max)}
function line(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function ring(r,y){g.strokeStyle=accent;g.lineWidth=3;g.beginPath();g.arc(540,y,r,0,Math.PI*2);g.stroke()}
line(0,0,1080,1440,bg)
if(i>0&&i<6){
 let glow=g.createRadialGradient(475,460,45,540,520,738)
 glow.addColorStop(0,['','#8963a7','#cb4667','#09867b','#bd503b','#49579f'][i]);glow.addColorStop(1,bg)
 line(0,0,1080,1440,glow)
}
line(52,56,976,3,accent);text('峡 谷 消 费 年 报     /     '+year.split('').join(' '),142,38,accent)
text('第 0'+(i+1)+' 幕    ·    '+acts[i],248,54)
if(i===0){
const r=summary(book,year),info=chargeInfo(book.years[year],year)
if(!reportVisible){
text('这一年，我在峡谷',462,58,accent)
const own=ownershipCounts(a)
text(own.total?'已持有 '+own.total+' 款':'暂无持有记录',718,102)
text('金额与点券已隐藏',930,52,accent)
text(ownershipLine(own),1150,43)
}else{
const complete=r.allocated!=null&&!r.missing
text('皮肤分摊   /   '+(r.missing?r.missing+' 笔待补全':'仅统计已填金额'),425,52,accent)
text(r.allocated==null?'尚未填写':'¥'+(r.allocated*f/100).toFixed(2),723,r.allocated==null?114:161)
let diff=r.allocated-cents(db.estimate)
text(complete&&has(db,'estimate')?(diff===0?'与预估相符':(diff>0?'比预估多 ':'比预估少 ')+'¥'+(Math.abs(diff)/100).toFixed(2)):'充值与直接支付不另加到分摊',835,45)
const points=n=>n==null?'—':n/100
text(info?info[0]:'暂无充值记录',960,53,accent)
if(info)text(info.slice(1).join('    ·    '),1042,45)
text('点券消耗 '+points(r.spent)+'    ·    期末实记 '+points(r.closing),1140,45)
text('— 未填'+(info?.some(v=>v.includes('*'))?'    * 仅部分已填':'')+'    ·    绑定点券单列',1232,38,accent)
}
}else if(i===6){
let d=el('div');profile(d,p);let graph=d.querySelector('canvas')
if(graph){g.drawImage(graph,36,319,1008,773)}
else text('先选一款，点亮雷达',710,60)
text((p.length?'付费记录 '+p.length:'全部记录 '+a.length)+' 款   /   各项按已填笔数计算',1165,37,accent);text('4–5 分为高分   ·   横线表示未填写',1233,32,'#715b53')
}else{
// Keep the existing reveal bands. All ornaments are drawn into the exported art.
let x=i===1?null:awards()[i-2],tau=2*Math.PI
let foil=g.createLinearGradient(-196,-124,190,160)
;['#fff3bf','#ffb492','#fde2fa','#a0e5f4','#fff0a3'].forEach((color,j)=>foil.addColorStop(j/4,color))
g.save();g.translate(540,532)
function path(d,fill=foil,stroke=null,w=3){
 let p=new Path2D(d)
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
}
function ellipse(rx,ry,rot,col=foil,width=4){
 g.beginPath();g.ellipse(0,0,rx,ry,rot,0,tau);g.strokeStyle=col;g.lineWidth=width;g.stroke()
}
function gleam(dx,dy,r){
 g.save();g.translate(dx,dy);g.scale(r/50,r/50)
 path('M0 -65 Q5 -5 50 0 Q5 5 0 65 Q-5 5 -50 0 Q-5 -5 0 -65');g.restore()
}
if(i===1){
 for(let k=0;k<5;k++)ellipse(345-k*19,104+k*17,(k-2)*.23,foil,k===2?8:2)
 gleam(-284,89,28);gleam(290,-83,39)
 g.fillStyle=bg;g.beginPath();g.arc(0,0,132,0,tau);g.fill();ellipse(132,132,0,foil,9)
}else if(i===2){
 for(let k=0;k<20;k++){
  g.rotate(tau/20);g.globalAlpha=k%2?.52:1
  path('M0 -71 Q-83 -158 0 -218 Q83 -158 0 -71',null,foil,4)
 }
 g.globalAlpha=1
 path('M0 130 C-298 -90 -87 -191 0 -87 C87 -191 298 -90 0 130')
 for(let sign of [-1,1]){gleam(sign*290,-45,37);gleam(sign*335,48,14)}
}else if(i===3){
 g.rotate(-.095)
 path('M-353 -158 H353 V-44 A44 44 0 0 0 353 44 V158 H-353 V44 A44 44 0 0 0 -353 -44Z')
 g.setLineDash([12,10]);path('M-233 -158V158 M233 -158V158',null,bg,4)
 g.setLineDash([])
 for(let k=0;k<12;k++)path('M'+(-290+k*5)+' 65v55',null,bg,k%3+1)
 g.rotate(.095)
}else if(i===4){
 g.save();g.rotate(-.14)
 for(let k=0;k<9;k++){g.globalAlpha=.86-k*.08;ellipse(230+k*27,135+k*9,-.19,foil,3)}
 g.restore();g.globalAlpha=1
 path('M-19 165 C-428 -70 -122 -240 -12 -109 L-62 -11 L-5 12 L-49 77 Z')
 path('M18 181 L-8 89 L53 -4 L-12 -31 L46 -122 C234 -241 351 -28 18 181')
}else{
 for(let k=0;k<6;k++){g.globalAlpha=.58-.08*k;ellipse(390+k*20,91+k*12,-.22,foil,3)}
 g.globalAlpha=1
 path('M73 -179 A193 193 0 1 0 184 56 A164 164 0 0 1 73 -179')
 gleam(89,-68,53);gleam(233,-155,17);gleam(-256,68,19)
}
g.restore()
let context=''
if(i===1){
 text(seal,578,124,accent);text(main.label,873,95)
 text(main.line,1008,46,accent)
 text(side?'隐藏属性   /   '+side.label:main.proof||'这一页，等你写下第一笔',1110,41)
 context='已记录 '+a.length+' 款   ·   已填感受 '+a.filter(r=>r.feel).length+' 款'
}else{
 if(i===3){g.save();g.translate(540,532);g.rotate(-.095);text(x?.性价比?x.性价比+' / 5':x?'买得值':'待评',48,125,bg,0,425);g.restore()}
 text(x?x.name:'本届暂缺',866,87)
 text(x?[x.fav?'年度最爱':'',x.feel,i===4?x.regret:''].filter(Boolean).join('   ·   ')||'个人评分提名':['勾选年度最爱，或评为超爱','给性价比打高分，或选买得值','选择后悔买了，或填写较高后悔程度','在未持有感受中选择后悔没买'][i-2],993,49,accent)
 let rated=p.filter(r=>r.性价比),reg=p.filter(r=>r.regret)
 context=['已持有 '+ownershipCounts(a).total+' 款   ·   标为最爱 '+a.filter(r=>r.fav).length+' 款',
 rated.length?'付费款中，性价比 4–5 分   '+rated.filter(r=>r.性价比>=4).length+' / '+rated.length:'暂无付费款性价比评分',
 reg.length?'挺后悔或非常后悔   '+reg.filter(r=>['挺后悔','非常后悔'].includes(r.regret)).length+' / '+reg.length+' 款已评':'暂无付费款后悔程度评分',
 '后悔没买 '+a.filter(r=>r.feel==='后悔没买').length+' 款   ·   想买 '+a.filter(r=>r.want==='想买').length+' 款'][i-2]
 if(x)text(scores.filter(k=>x[k]&&!(i===3&&k==='性价比')).map(k=>k+' '+x[k]+'/5').join('    ')||x.how||'',1100,43)
}
line(436,1157,208,3,foil);text(context,1240,42,accent)
}
g.save();g.globalAlpha=.22;g.strokeStyle=accent;g.lineWidth=1.8
for(let side of [0,1080])for(let n=0;n<12;n++){g.beginPath();g.ellipse(side,1344,88+n*10,46+n*5,0,0,Math.PI*2);g.stroke()}
g.restore();if(i===6)yearThread(g,1302);else line(52,1306,976,2,accent);text('个人颁奖典礼      ✦      0'+(i+1)+'   /   08',1380,31,accent)
return c
}
function gala(i,force=false){
stopFilm()
let previous=scene,old=$('stage').querySelector('.film img:not(.leaving)'),dir=i>=previous?1:-1
if(old&&i!==previous&&(i<0||i>7))return
scene=Math.max(0,Math.min(7,i))
if(scene!==0||previous!==0)reportVisible=false
let s=$('stage'),img=el('img'),links=el('div','steps'),buttons=el('div','wrap'),a=el('a','file','保存本幕'),tip=el('div','ux-report-help');tip.append(uxHint('年报操作','左右滑动翻页，长按图片也可保存。'))
img.alt=scene===0?acts[scene]+' · '+ownershipLine(ownershipCounts(rows())):acts[scene];img.decoding='sync';img.className=scene===1?'reveal':''
acts.forEach((t,k)=>{let b=btn('',()=>gala(k),k<=scene?'lit':'');b.setAttribute('aria-label',t);b.setAttribute('aria-current',String(k===scene));links.append(b)})
let last=btn('上一幕',()=>gala(scene-1));last.disabled=!scene
let c=storyArt(scene);img.src=a.href=c.toDataURL();a.download='峡谷年报_'+acts[scene]+'.png'
buttons.append(last,a,btn(scene===7?'编辑三榜':'下一幕',()=>{if(scene===7){panel26=0;jump(2)}else gala(scene+1)},'primary'))
let x,y
img.ontouchstart=e=>{if(e.touches.length!==1){x=null;return}x=e.touches[0].clientX;y=e.touches[0].clientY}
img.ontouchend=e=>{if(x==null||e.touches.length)return;let d=e.changedTouches[0].clientX-x;if(Math.abs(d)>44&&Math.abs(d)>Math.abs(e.changedTouches[0].clientY-y))gala(scene+(d<0?1:-1))}
let frame=el('div','film');frame.append(img);let skip=btn('跳过动画',()=>{});skip.id='skipScene';let info=el('div','flex');info.append(el('b','',String(scene+1).padStart(2,'0')+' / 08　'+acts[scene]),skip)
s.replaceChildren(links,info,frame,buttons,tip,btn('完整分析 →',()=>jump(1)),btn('从夯到拉 →',()=>{panel26=1;jump(2)}))
let controls=el('div','reportControls')
if(scene===0){
let toggle=btn(reportVisible?'隐藏金额与点券':'查看金额与点券',()=>{reportVisible=!reportVisible;gala(0);$('reportReveal').focus({preventScroll:true})})
toggle.id='reportReveal';toggle.setAttribute('aria-pressed',String(reportVisible));controls.append(toggle)
tip.replaceChildren(uxHint('年报操作',reportVisible?'左右滑动翻页，长按图片也可保存。当前图片含账目，保存前可先隐藏。':'保存和长按均隐藏账目；左右滑动翻页。'));if(reportVisible){let w=el('p','ux-report-warning','当前图片含账目');tip.prepend(w)}
a.textContent=reportVisible?'保存含金额图':'保存本幕'
if(reportVisible){if(!conversion||previous!==0)conversion=sampleCost();exchange()}
}
let calm=btn(motionOK()?'减少动效':'已减少动效',()=>{$('quiet').click();gala(scene);$('reportMotion').focus({preventScroll:true})})
calm.id='reportMotion';calm.setAttribute('aria-pressed',String(!motionOK()));controls.append(calm);frame.before(controls)
a.onclick=e=>{stopFilm();saveYearbookPng(e);notice('已准备好原图，若未下载可长按保存')}
cinematic(frame,img,old,previous===scene?0:dir,c,scene,JSON.stringify([year,reportVisible,summary(book,year),db.items,db.estimate,db.boards,chargeInfo(book.years[year],year)]),force)
}
function extraCharts(C,p){
let article=el('article','breakdown'),grid=el('div','awardsG')
article.append(uxHeading('h2','年度颁奖台','点击奖项看颁奖卡。'),grid)
awards().forEach((x,j)=>grid.append(btn(acts[j+2]+'\n'+(x?x.name:'暂缺')+'  ›',()=>{scene=j+2;jump(4)})))
article.append(uxDetails('奖项评选规则','最爱优先本人勾选，性价比取最高的 4–5 分，其次看买得值。后悔程度优先，意难平只看后悔没买。性价比同分优先买得值，再按库顺序。'))
C.append(article)
let q=el('article','breakdown'),points=p.filter(x=>has(x,'m')&&x.heart),area=el('div','quad'),out=el('div')
q.append(uxHeading('h2','心动值 × 实付分摊','点款名查看详情。','心动四象限'),el('p','',points.length+' 款同时填写'))
if(points.length){
let vals=points.map(x=>+x.m).sort((a,b)=>a-b),mid=(vals[Math.floor(vals.length/2)]+vals[Math.floor((vals.length-1)/2)])/2
;['捡到宝','贵但值','买了个寂寞','年度冤种'].forEach((name,j)=>{
let b=el('div');b.append(el('b','',name))
points.filter(x=>(x.heart>=4?0:2)+(+x.m>mid?1:0)===j).forEach(x=>b.append(btn(x.name+' · '+x.heart+'分 / ¥'+x.m,()=>openRow(x.i))))
area.append(b)})
q.append(area,uxDetails('四象限口径','横轴按分摊中位数 ¥'+Number(mid.toFixed(3))+' 划分，等于中位数在左。纵轴 4–5 分在上，1–3 分在下。'))
}else q.append(uxDetails('如何点亮','精填时补上心动值和实付分摊即可点亮，不用颜值或手感代替。'))
C.append(q)
let d=el('article','breakdown'),track=el('div','monthsG'),detail=el('div')
d.append(el('h2','','十二个月的消费轨迹'),el('div','spectrum'),uxDetails('月度统计口径','按归档月统计，默认首次填写时的活动开场月，精填可改。？表示未知，* 表示金额未填全。点月份查看记录。'),track,detail)
let sets=Array.from({length:13},(_,i)=>p.filter(x=>(+x.month||0)===i)),max=Math.max(1,...sets.slice(1).map(a=>sum(a,'m')))
function choose(i){
monthG=i;monthStyle(detail,i);detail.classList.toggle('monthDetail',!!i);detail.replaceChildren(el('h3','',i?i+' 月':'月份待补'))
track.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('primary',k+1===i))
if(!sets[i].length)detail.append(el('p','',i?'没有购买月记录，消费未知。':'暂无待补记录。'))
for(let x of sets[i])detail.append(btn([x.name,x.autoMonth?'活动月预填':'',has(x,'m')?'¥'+x.m:'金额未知',x.feel,x.regret].filter(Boolean).join(' · '),()=>openRow(x.i)))
}
sets.slice(1).forEach((a,k)=>{let n=a.filter(x=>has(x,'m')).length,total=sum(a,'m'),b=btn('',()=>choose(k+1)),bar=el('i')
monthStyle(b,k+1);bar.style.height=(n?Math.max(2,74*total/max):0)+'px';b.append(el('small','',n?'¥'+total+(n<a.length?'*':''):'？'),bar,el('b','',k+1+'月'));track.append(b)})
d.insertBefore(btn('月份待补 · '+sets[0].length,()=>choose(0)),detail);choose(monthG);C.append(d)
}

const wagePool=Object.entries({广东:25.4,江苏:25,山东:24,浙江:25,四川:23,河南:23,湖北:24,福建:23.5,上海:25,湖南:22})
const priceSources=["https://www.yingkou.gov.cn/006/006004/20260927/e20f3741-d1dd-47af-b369-7771e48d9e2d.html","https://www.jiangle.gov.cn/zfxxgkzl/zfxxgkml/zdgkdqtxx/202611/t20261118_2337096.htm","https://www.bjhr.gov.cn/zjhr/tzhr/yscy/202510/t20251011_4220907.html","https://english.beijing.gov.cn/specials/beijinglifeonthesubway/noticeforpassengers/202504/t20250423_4072294.html","https://www.apple.com.cn/newsroom/2025/09/apple-debuts-iphone-17/","https://finance.sina.com.cn/cj/2025-03-03/doc-ineniuqn9407353.shtml"]
const goodsPool=[
 ['大米',5.28,'公斤','营口 · 2026-09-27 · 标一，按每500克2.64元折算',0],
 ['鸡蛋',11.2,'公斤','营口 · 2026-09-27 · 鲜蛋，每500克5.60元',0],
 ['牛肉',71.62,'公斤','营口 · 2026-09-27 · 鲜去骨，每500克35.81元',0],
 ['纯牛奶',3.83,'盒','阳泉 · 2026-10-30 · 250毫升','https://fgw.yq.gov.cn/jggl/jgjc/202610/t20261030_2252804.html'],
 ['瓶装水',1.5,'瓶','六安 · 2026-09-30 · 550毫升，三店中位价','https://www.luan.gov.cn/content/article/10792976'],
 ['电影票',36.64,'张','中国内地 · 2025 国庆档平均票价',2],
 ['珍珠奶茶',6,'杯','中国内地 · 2025-03-03 报道 · 蜜雪冰城常见价',5],
 ['地铁短途出行',3,'次','北京 · 2025-04-23 · 普通线路6公里内起步价',3],
 ['洗衣液',19.8,'瓶','福建将乐 · 2026-10-26 · 蓝月亮薰衣草香1公斤',1],
 ['iPhone 17',5999,'部','中国大陆 · 2025-09 · 256GB 上市起售价',4]]
let conversion
function sampleCost(random=Math.random){
 const wage=random()<.5,pool=wage?wagePool:goodsPool
 const [name,price,unit='小时',note,source]=pool[Math.floor(random()*pool.length)]
 return {wage,name,price,unit,note,source}
}
function exchange(){
 const r=summary(book,year)
 if(r.allocated==null||r.missing)return
 const {wage,name,price,unit,note,source}=conversion
 const n=r.allocated/100/price
 const value=n>0&&n<.01?'不足 0.01':'约 '+Number(n.toFixed(2)).toLocaleString('zh-CN')
 const box=el('aside','exchange'),d=el('details')
 box.append(el('strong','',wage?'按最低时薪折算，'+value+' 小时':value+' '+unit+' '+name))
 d.append(el('summary','','换算依据与来源'),el('p','',(wage?name+' · 截至 2026-10-01 · 非全日制最低小时工资最高档':note)+' · '+price+' 元/'+unit+'。按已填金额等值折算，'+(wage?'仅作比较，不代表实际收入。':'仅作参考，价格因地区和时间而异。')))
 function link(label,url){let a=el('a','',label+' ↗');a.href=url;a.target='_blank';a.rel='noreferrer';d.append(a)}
 if(wage){link('人社部标准表','https://www.jxxf.gov.cn/xfxxxgk/c100776/202610/b1800e22a22c47439e730564f500bd2a.shtml');link('2025 GDP 前十','https://www.fj.gov.cn/xwdt/fjyw/202602/t20260211_7091893.htm')}
 else link('价格出处',priceSources[source]??source)
 box.append(d);$('stage').querySelector('.film').after(box)
}
