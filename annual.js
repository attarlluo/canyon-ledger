const pine='#962f43',rose='#983f51',plum='#705c84',ink26='#282e38',paper='#faf8f3',gold26='#c5a067'
function profile(C,p){
let wrap=el('div','profile'),a=p.filter(x=>x.want),b=p.filter(x=>x.how),feel=p.filter(x=>x.feel)
let ratio=(arr,test)=>arr.length?Math.round(100*arr.filter(test).length/arr.length):null
let axes=[['观望后入手',ratio(a,x=>x.want===wants[1])],['折扣商店',ratio(b,x=>x.how===channels[2])],['抽奖获取',ratio(b,x=>x.how===channels[3])],...['手感','性价比','颜值'].map(k=>[k+'高分',ratio(p.filter(x=>x[k]),x=>x[k]>=4)])]
let [wait,shop,lot,touch,value,face]=axes.map(x=>x[1])
let all=rows(),{main,side}=persona26(all)
let hero=el('article','persona');hero.style.background=theme(main.label)[0]
hero.append(el('small','','01   /   我的消费人格     ·     '+all.length+' 条记录'+(all.length>0&&all.length<3?' · 初印象':'')),el('h2','',main.label),el('div','',main.line))
if(side)hero.append(el('div','badge26','隐藏属性  ✦  '+side.label))
wrap.append(hero);C.prepend(wrap)
if(!all.length)return
if(!p.length){
let base=all.filter(x=>x.own&&x.own!==pendingOwnership)
axes=[['免费获得',ratio(base,x=>x.own===owns[1])],['未持有',ratio(base,x=>x.own===owns[2])],['想买',ratio(all.filter(x=>x.want),x=>x.want===wants[0])],['仍心动',ratio(all.filter(x=>x.feel),x=>x.feel==='还在心动')],...['颜值','手感'].map(k=>[k+'高分',ratio(all.filter(x=>x[k]),x=>x[k]>=4)])]
}
let chart=el('article','breakdown'),c=el('canvas');c.width=900;c.height=690;c.style.cssText='width:100%;display:block;max-width:510px;margin:auto'
let g=c.getContext('2d'),xy=(i,r)=>[450+r*Math.sin(i*Math.PI/3),340-r*Math.cos(i*Math.PI/3)]
function poly(R,color,fill){g.beginPath();R.forEach((r,i)=>g.lineTo(...xy(i,r)));g.closePath();g.lineWidth=fill?5:2;g.strokeStyle=color;g.stroke();if(fill){g.fillStyle='#b9476338';g.fill()}}
for(let r=50;r<=250;r+=50)poly(axes.map(()=>r),'#d7c9bc')
axes.forEach((_,i)=>{g.beginPath();g.moveTo(450,340);g.lineTo(...xy(i,250));g.stroke()})
if(axes.every(x=>x[1]!=null))poly(axes.map(x=>x[1]*2.5),'#852849',true)
axes.forEach(([s,v],i)=>{let [x,y]=xy(i,307);if(i%3){x+=i<3?42:-42;y+=i===1||i===5?-18:3}g.textAlign='center';g.font='bold 34px sans-serif';g.fillStyle='#402d40';g.fillText(s,x,y,220);g.fillStyle=rose;g.fillText(v==null?'—':v+'%',x,y+41);if(v!=null){g.beginPath();g.arc(...xy(i,v*2.5),8,0,7);g.fill()}})
chart.append(uxHeading('b','02   /   消费偏好雷达',(p.length?'各轴按该项已填付费笔数计算。':'暂无付费记录，按各项已填记录展示。')+'高分为 4–5 分。折扣商店含神秘及奇幻商店。缺项以 — 表示，数据齐全后连线。','雷达图'),c)
wrap.append(chart)
let review=el('article','essay'),say=s=>review.append(el('p','',s))
review.append(el('b','','03   /   写给今年的你'))
if(main.proof)say(main.proof+'。比如「'+main.sample.name+'」'+(main.sample.feel?'，你给它的评语是「'+main.sample.feel+'」。':'，就很有代表性。'))
else say('你留下了 '+all.length+' 条记录。再补上购买意愿、渠道或感受，就有更多线索可以对照。')
if(side)say('另一面也藏不住。'+side.proof+'。'+side.line)
let [u,v]=compareIntent(p)
if(u.n&&v.n)say('原本想买的 '+u.n+' 笔里，'+u.g+' 笔被你评为超爱或买得值。曾经观望的 '+v.n+' 笔里，这个数字是 '+v.g+'。'+(u.g/u.n-v.g/v.n>.2?'下次纠结，先听听那个没点支付的自己。':v.g/v.n-u.g/u.n>.2?'看来犹豫的那段时间也没白花。':'这两组的喜欢比例挺接近。'))
let owned=all.filter(held),fav=owned.find(x=>x.fav)||owned.find(x=>['买了超爱','超爱'].includes(x.feel)),miss=all.find(x=>x.feel==='后悔没买'),unused=owned.filter(x=>x.feel==='很少用')
if(fav&&fav!==main.sample)say('如果今年只留一张皮肤海报，我会提名「'+fav.name+'」。你亲手给它盖了「'+(fav.fav?'年度最爱':fav.feel)+'」的章。')
if(miss)say('今年的意难平留给「'+miss.name+'」。如果它明天回来，你想补的是这款皮肤，还是当初错过的那一次？')
else if(unused.length&&main.label!=='衣柜策展人')say('还有 '+unused.length+' 款被标了很少用。下次想换新衣，先问问「'+unused[0].name+'」上回出场是哪一天。')
let priced=p.filter(x=>+x.m>0).sort((a,b)=>b.m-a.m)
if(priced.length>1){let x=priced[0];say('「'+x.name+'」独占已填分摊的 '+(100*x.m/sum(priced,'m')).toFixed(1)+'%。'+(x===fav?'花费榜和心动榜，这次坐在了同一桌。':x.feel==='后悔买了'?'最贵的一课，你已经给它写好了评语。':'它在你的红榜上也能坐到这个位置吗？'))}
review.append(uxDetails('消费人格计算口径','仅供娱乐。各偏好按占比、命中笔数与特征权重综合排序，选出主人格和不同维度的隐藏属性。只在本机计算。'));const letter=uxDetails('写给今年的你 · 阅读长评',review);letter.classList.add('ux-long-review');wrap.append(letter)
}
const boardTitles=['红榜','黑榜','愿望单'],hues=[rose,ink26,"#096784"],tiers=['夯','顶级','人上人','NPC','拉'],tierColors=['#ff6976','#ffc345','#52d5b0','#4568aa','#452f6b']
function ranking(){
let groups=tiers.map(()=>[]),wish=[]
for(let x of rows()){
if(/英雄本体/.test(x.name))continue
if(!held(x)){
let priority=['后悔没买','还在心动'].indexOf(x.feel)
if(priority>=0||(!x.feel&&[wants[0],wants[3],wants[4]].includes(x.want)))wish.push({...x,pref:priority<0?2:priority})
continue}
let t=x.fav?0:({'买了超爱':0,'超爱':0,'买得值':1,'还不错':1,'喜欢但买贵了':2,'买了还行':3,'很少用':3,'后悔买了':4,'不合心意':4})[x.feel]
if(!Number.isInteger(t))continue
let vals=scores.filter(k=>x[k]).map(k=>+x[k])
groups[t].push({...x,power:(x.fav?100:0)+(x.feel==='很少用'?5:0)+(vals.length?(t>=3?-1:1)*(vals.reduce((a,b)=>a+b)/vals.length-3):0)})
}
groups.forEach(g=>g.sort((a,b)=>b.power-a.power||a.i-b.i))
wish.sort((a,b)=>a.pref-b.pref||(b.颜值||0)-(a.颜值||0)||a.i-b.i)
let picks=rows().filter(x=>paid(x)&&x.pick)
let auto=[groups[0].concat(groups[1]),groups[4].concat(groups[3].filter(x=>x.feel==='很少用')),wish].map((g,j)=>[...picks.filter(x=>x.pick===boardTitles[j]),...g.filter(x=>!x.pick)].slice(0,5).map(x=>x.i))
return {groups:groups.map(g=>g.slice(0,5)),auto}
}
let boardHistory=[],panel26=0
function showBoards(){
let {auto,groups}=ranking(),all=listNames(),board=auto.map((v,j)=>[...new Set(Array.isArray(db.boards?.[j])?db.boards[j]:v)].filter(i=>Number.isInteger(i)&&all[i]&&!state(i).skip).slice(0,5))
let root=$('boards'),nav=el('div','wrap')
root.replaceChildren(nav)
;['我的三榜','从夯到拉','饼图'].forEach((s,i)=>nav.append(btn(s,()=>{panel26=i;showBoards()},i===panel26?'primary':'')))
let refresh=()=>{let c=el('canvas');$('pic').alt=['我的年度三榜','从夯到拉排名','消费渠道与感受分布'][panel26]
if(panel26===2)card(c,rows().filter(paid),$('hide').checked)
else drawPoster(c,panel26?groups:board.map(g=>g.map(i=>({name:all[i]}))),panel26)
$('pic').src=$('dl').href=c.toDataURL();$('dl').onclick=e=>{saveYearbookPng(e);notice('已准备好图片，也可长按保存')};$('dl').download=['年度三榜','从夯到拉','消费分布'][panel26]+'.png';$('pic').hidden=$('dl').hidden=false}
$('moneyOpt').hidden=panel26!==2;$('hide').onchange=refresh
if(panel26===0){
let tool=el('div','boardTools'),undo=btn('撤销调榜',()=>{let after=positions('#boards .entry');db.boards=boardHistory.pop();save();showBoards();after();notice('已撤销上次榜单修改')})
undo.disabled=!boardHistory.length
tool.append(undo,btn('查看成图 ↓',()=>$('pic').scrollIntoView({behavior:motionOK()?'smooth':'instant',block:'center'})))
root.append(tool)
root.append(uxDetails('调榜说明','每榜最多 5 款。拖动左侧手柄或点箭头调序，移除只影响分享卡。快选红黑榜优先，未评价不猜喜恶。手动编辑后点恢复推荐可重新同步。'))
board.forEach((ids,j)=>{
let d=el('article','breakdown'),top=el('div','flex'),body=el('div')
function commit(reset=false){boardHistory.push(db.boards?.map(x=>x?.slice()||null)||[]);if(boardHistory.length>12)boardHistory.shift();let after=positions('#boards .entry');db.boards=auto.map((_,k)=>j===k?(reset?null:ids):db.boards?.[k]??null);save();showBoards();after();notice(reset?'已恢复推荐':boardTitles[j]+'已更新')}
top.append(el('b','',boardTitles[j]+'　'+ids.length+'/5'),btn('恢复推荐',()=>commit(true)));d.dataset.board=j;top.style.color=hues[j];d.append(top,body);root.append(d)
function move(i,k){if(k<0||k>=ids.length||i===k)return;ids.splice(k,0,ids.splice(i,1)[0]);commit()}
ids.forEach((id,i)=>{
let r=el('div','entry'),handle=btn('⠿',()=>{}),up=btn('↑',()=>move(i,i-1)),down=btn('↓',()=>move(i,i+1))
up.disabled=!i;down.disabled=i===ids.length-1;handle.style.touchAction='none'
r.dataset.track=j+'-'+id;bindReorder(handle,r,body,i,move)
up.setAttribute('aria-label','上移 '+all[id]);down.setAttribute('aria-label','下移 '+all[id])
r.append(handle,el('span','',all[id]),up,down,btn('×',()=>{ids.splice(i,1);commit()}));body.append(r)})
if(ids.length<5)d.append(btn('＋ 添加皮肤',()=>{
let D=$('picker'),q=el('input'),pool=el('div','wrap');q.placeholder='搜索英雄或皮肤'
let options=all.map((n,i)=>i).filter(i=>!state(i).skip&&!ids.includes(i)&&!nIsHero(all[i])).sort((a,b)=>Number(active(state(b)))-Number(active(state(a))))
q.oninput=()=>{let matches=options.filter(i=>norm(all[i]).includes(norm(q.value)));pool.replaceChildren(...matches.slice(0,60).map(i=>btn(all[i],()=>{ids.push(i);D.close();commit()})));if(matches.length>60)pool.append(el('p','','显示前 60 款，可输入名称缩小范围。'));if(!matches.length)pool.append(el('p','','没有匹配，请先在清单自填或取消略过。'))}
D.replaceChildren(btn('关闭',()=>D.close()),el('h2','','添加到'+boardTitles[j]),q,pool);q.oninput();D.showModal();D.scrollTop=0
}))
})
}else if(panel26===1)root.append(uxDetails('分档规则','按已持有皮肤分档。夯＝年度最爱或超爱，顶级＝买得值或还不错，人上人＝喜欢但买贵了，NPC＝很少用或还行，拉＝后悔或不合心意。每档最多 5 款，最爱和很少用在各自档内优先，再按好评取高分、低评取低分，同分按库顺序。未评价或还没试够暂不排。'))
refresh()
}
function nIsHero(n){return /英雄本体/.test(n)}
function drawPoster(c,lists,tier){
c.width=1080;c.height=1440
let g=c.getContext('2d')
function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function text(s,x,y,size,color=ink26,max=940,align='left'){g.font='bold '+size+'px "Noto Sans CJK SC",system-ui,sans-serif';g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y,max)}
box(0,0,1080,1440,paper);yearThread(g,18)
text('王者荣耀     /     我的皮肤年鉴',58,92,32,pine);text(year,1020,95,57,pine,300,'right')
text(tier?'我的皮肤，从夯到拉':'红榜、黑榜与愿望单',54,205,78)
let h=tier?216:360
lists.forEach((list,j)=>{
let y=258+h*j,col=(tier?tierColors:hues)[j]
let lake=!tier&&j===2;box(54,y,972,h-16,lake?'#f0fbff':'#fff');box(54,y,158,h-16,lake?'#7cdafa':col)
text((tier?tiers:boardTitles)[j],133,y+h/2+6,40,lake?'#094f69':tier&&j<3?'#231826':'#fff',134,'center')
if(!list.length)text('—',263,y+h/2,35,col)
list.forEach(({name},i)=>{
let [hero,...rest]=name.split(/\s*·\s*|\s+/),skin=rest.join('·')
if(tier){
let x=295+i*158
g.fillStyle=col;g.beginPath();g.arc(x,y+52,34,0,7);g.fill()
text(hero.slice(0,1),x,y+65,34,j<3?'#231826':'white',60,'center')
text(hero,x,y+126,29,ink26,146,'center')
let parts=skin.length>6?[skin.slice(0,5),skin.slice(5)]:[skin]
parts.forEach((s,k)=>text(s,x,y+161+29*k,24,ink26,147,'center'))
}else{
let yy=y+55+63*i;text('0'+(i+1),257,yy,28,col);text(hero,342,yy,34,col,220);text(skin,580,yy,34,ink26,425)
if(i<list.length-1)box(256,yy+16,720,1,'#dedcd4')
}
})
})
text(tier?'个人体验排序    /    每档最多五款':'年度私选    /    仅代表个人偏好',60,1395,28,pine);text('✦',998,1396,40,gold26)
}
function persona26(all){
const p=all.filter(paid),owned=all.filter(held),un=all.filter(x=>x.own===owns[2]),pool=[]
function add(group,label,line,base,test,weight=1,min=.3,desc=label){
let hits=base.filter(test),n=hits.length
if(!n||n/base.length<min)return
pool.push({group,label,line,score:weight*n/(base.length+2),proof:desc+'（'+n+'/'+base.length+'）',sample:hits.find(x=>x.fav)||hits[0],n})
}
let intent=p.filter(x=>x.want),channel=p.filter(x=>x.how),emotion=p.filter(x=>x.feel),rated=owned.filter(x=>x.颜值&&x.手感)
add('意愿','犹豫型行动派','嘴上说再看看，手已经在输支付密码。',intent,x=>x.want===wants[1],1.25,.4,'标过意愿的付费款中，观望后入手')
add('意愿','心愿清单执行官','你给愿望单安排的结局，通常是已拥有。',intent,x=>x.want===wants[0],.84,.6,'标过意愿的付费款中，原本就想买')
add('意愿','真香现场目击者','“我不买”这句话，保质期有点短。',intent,x=>x.want===wants[2],1.3,.2,'付费前标了不想买')
add('意愿','蹲点艺术家','返场和折扣，总有一个得先来敲门。',intent,x=>wants.slice(3).includes(x.want),1,.4,'标过意愿的付费款中，曾等返场或折扣')
;[[2,'折扣猎手','你看的是折扣，商店看的是你的出勤率。',1.15],[3,'祈愿池常客','别人点开商城看价格，你点开先看概率公示。',1.2],[1,'明码标价派','比起惊喜，你更爱一个写得明明白白的购买按钮。',.72],[6,'礼包拆箱师','单品让你心动，打包让你觉得这事儿能谈。',1],[0,'福利册研究员','翻得最勤的一本书，可能叫月度福利册。',1],[4,'战令通勤族','买张通行证，顺便给自己排了个班。',1]].forEach(([i,l,s,w])=>add('渠道',l,s,channel,x=>x.how===channels[i],w,.3,'已填付费渠道中，'+channels[i]))
add('审美','原画优先体验官','眼睛已经点了确定，手指还在申请复议。',rated,x=>+x.颜值>+x.手感&&x.颜值>=4,1.12,.4,'持有款双评分中，颜值高分且超过手感')
add('审美','指尖评审团','海报负责吸引你，真正拍板的是拇指。',rated,x=>+x.手感>+x.颜值&&x.手感>=4,1.12,.4,'持有款双评分中，手感高分且超过颜值')
add('审美','双满分收藏家','眼睛和手指难得开会，全票通过。',rated,x=>x.手感==5&&x.颜值==5,1.1,.4,'持有款双评分中，两项满分')
for(let [key,l,s] of [['颜值','颜值收藏家','选皮肤这件事，眼睛有一票决定权。'],['手感','手感鉴赏家','指尖觉得顺，这钱就花得有了点底气。'],['性价比','性价比点赞官','付完钱，还愿意给价格点个赞。']])
add('审美',l,s,owned.filter(x=>x[key]),x=>x[key]>=4,.68,.6,'已评分持有款中，'+key+'至少四分')
;[['很少用','衣柜策展人','衣柜的更新速度，远远领先于排位出场表。'],['后悔买了','退款键考古学家','如果商城有时光机，你已经知道第一站去哪儿了。'],['喜欢但买贵了','心动与心痛双修','喜欢是真的，付款时想闭眼也是真的。'],['买了还行','还行文学主编','一场盛大的购买仪式，换来一句淡淡的“还行”。']].forEach(([f,l,s])=>add('感受',l,s,emotion,x=>x.feel===f,1.1,.3,'已评价付费款中，'+f))
add('感受','买完还想夸','付款前的你，收到了付款后的你发来的感谢信。',emotion,x=>yes.slice(0,2).includes(x.feel),.9,.55,'已评价付费款中，超爱或买得值')
add('持有','零元穿搭师','衣柜照样换季，付款记录可以休息。',owned.filter(x=>x.own!==pendingOwnership),x=>x.own===owns[1],1,.6,'已分类持有中，免费获得')
add('未入手','愿望单钉子户','购物车关了，心里的那个页面还开着。',all,x=>x.own===owns[2]&&['还在心动','后悔没买'].includes(x.feel)||!x.own&&[wants[0],wants[3],wants[4]].includes(x.want),.95,.35,'全部记录中，仍心动、遗憾或仅标想入手')
add('未入手','冷静期赢家','当时忍住的那几秒，后来越想越满意。',un.filter(x=>x.feel),x=>x.feel==='幸好没买',.9,.5,'已评价未持有款中，幸好没买')
add('感受','时光机预约户','要是能回到付款前，你已经有了明确的行程。',p.filter(x=>x.regret),x=>['挺后悔','非常后悔'].includes(x.regret),1.1,.5,'已填后悔程度中，挺后悔或非常后悔')
let namesByHero=new Map
for(let x of owned){let h=x.name.split(/[ ·]/)[0];namesByHero.set(h,(namesByHero.get(h)||0)+1)}
for(let [h,n] of namesByHero)if(n>=2)add('英雄','本命衣橱管理员','其他英雄在选皮肤，'+h+'在安排一周穿搭。',owned,x=>x.name.split(/[ ·]/)[0]===h,1.4,.4,'持有记录中，'+h+'的款数')
pool.sort((a,b)=>b.score-a.score||b.n-a.n||a.label.localeCompare(b.label,'zh'))
let main=pool[0]||{label:!all.length?'等你开第一笔':!owned.length?'橱窗漫游者':'自由混搭派',line:!all.length?'填一笔就能解锁第一版结果。':!owned.length?'先逛完再决定，钱包今天可以晚点上班。':'每次心动都有自己的理由，暂时没有谁占上风。'}
let side=pool.find(x=>x.group!==main.group&&x.score>=main.score*.5&&x.n>=2)
return {main,side}
}

// Use a short local URL for downloads. Keep the original PNG on the image for long press.
function saveYearbookPng(event){
 const source=event.currentTarget
 if(!source.href.startsWith('data:image/png;base64,')||!URL.createObjectURL)return
 const raw=atob(source.href.split(',')[1]),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
 link.href=url;link.download=source.download;link.hidden=true;document.body.append(link)
 event.preventDefault()
 try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
}
