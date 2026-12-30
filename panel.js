function download(raw,name){let l=el('a');l.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));l.download=name+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)}
function transact(fn,y=year){
 try{let b=structuredClone(book);fn(b,b.years[year]);commitBook(b);goYear(y)}
 catch(e){alert('未写入。已填单款金额或点券需先清空才能关联消费。请检查金额、日期、关联，或刷新读取其他标签页的修改。')}
}
function refreshLedger(catalogOnly=false){
 let a=book.years[year],r=summary(book,year),p=$(catalogOnly?'catalogPanel':'ledgerPanel')
 p.replaceChildren()
 if(!catalogOnly){
  let hero=el('div','ledgerHero'),title=el('h2','','充值流水'),tag=el('span','ledgerYear',year)
  hero.append(title,tag)
  p.append(hero,chargeStrip(a,year))
 }
 if(!catalogOnly){
 let fmt=v=>v==null?'—':(v/100).toFixed(2)
 let balance=el('div','balanceTiles')
 for(let [k,v] of [['期初点券',r.opening],['推算余额',r.balance],['年末实录',r.closing]]){
 let cell=el('div');cell.append(el('small','',k),el('strong','',fmt(v)));balance.append(cell)}
 p.append(balance)
 if(r.carry||r.balance!=null&&r.closing!=null)p.append(el('small','balanceHint',(r.carry?'期初沿用上年实录。':'')+(r.balance!=null&&r.closing!=null?'实录差额 '+fmt(r.closing-r.balance):'')))
 }
 const detail=title=>{
 let d=el('details'),head=el('summary'),labels={
 '充值实付计算器':['＋','实付和到账，按月记录','calc'],
 '余额与简易充值':['◇','期初、期末与全年汇总','balance'],
 '其他流水 · 礼包 / 抽奖 / 调整':['◈','关联英雄皮肤、分摊或点券调整','other'],
 '流水明细与关联':['≡','逐笔核对、编辑、撤销','receipts']
 }
 if(!catalogOnly&&labels[title]){
 let [icon,hint,kind]=labels[title];d.className='ledgerCard';d.dataset.kind=kind
 let mark=el('span','ledgerIcon',icon),txt=el('span','ledgerCardText');txt.append(el('b','',title),el('small','',hint));head.append(mark,txt)
 }else head.textContent=title
 d.append(head);p.append(d);return d
 }
 function field(d,title,value='',type='text'){
 let l=el('label','',title),i=el('input');i.type=type;i.value=value??'';l.append(i);d.append(l);return i}
 function choose(d,title,values){let l=el('label','',title),i=el('select');values.forEach(v=>i.add(new Option(v,v)));l.append(i);d.append(l);return i}
 let d,byId=new Map(dictionary.concat(book.skins).map(s=>[s.id,s.name]))
 if(!catalogOnly){
 mountCalc(detail('充值实付计算器'),a)
 d=detail('余额与简易充值');let opening=field(d,'期初点券 · 留空沿用上年实录',a.opening),closing=field(d,'年末点券',a.closing),credit=field(d,'全年充值到账点券',a.credit)
 let detailed=a.transactions.some(t=>t.type==='充值')
 credit.disabled=$('cash').disabled=detailed
 d.append(detailed?el('p','','已有逐笔充值，年度汇总已锁定。'):uxDetails('年度汇总说明','充值现金在下方填写，切换逐笔前先清空两项充值汇总。'),btn('保存余额',()=>transact((b,x)=>Object.assign(x,{opening:opening.value,closing:closing.value,credit:credit.value}))))
 }
 function linkList(d,split){
  // Stable IDs; a two-stage selector groups heroes by pronounced pinyin initial.
  const initialByHero={阿:'A',艾:'A',安:'A',敖:'A',白:'B',百:'B',扁:'B',不:'B',蔡:'C',苍:'C',曹:'C',嫦:'C',程:'C',蚩:'C',达:'D',妲:'D',大:'D',狄:'D',典:'D',貂:'D',东:'D',盾:'D',朵:'D',暃:'F',干:'G',高:'G',戈:'G',公:'G',宫:'G',关:'G',鬼:'G',海:'H',韩:'H',后:'H',花:'H',黄:'H',姬:'J',伽:'J',姜:'J',金:'J',镜:'J',橘:'J',铠:'K',空:'K',狂:'K',莱:'L',兰:'L',澜:'L',老:'L',李:'L',廉:'L',刘:'L',卢:'L',鲁:'L',露:'L',吕:'L',马:'M',蒙:'M',梦:'M',米:'M',芈:'M',明:'M',墨:'M',哪:'N',娜:'N',牛:'N',女:'N',盘:'P',裴:'P',桑:'S',上:'S',少:'S',沈:'S',司:'S',苏:'S',孙:'S',太:'T',王:'W',武:'W',西:'X',夏:'X',项:'X',小:'X',心:'X',雅:'Y',亚:'Y',杨:'Y',瑶:'Y',曜:'Y',弈:'Y',嬴:'Y',影:'Y',虞:'Y',元:'Y',云:'Y',张:'Z',赵:'Z',甄:'Z',钟:'Z',周:'Z',诸:'Z',猪:'Z',庄:'Z'}
  const coll=new Intl.Collator('zh-u-co-pinyin'),groups=new Map(),links=new Map(),wrap=el('div','skinLinker'),picker=el('div','linkPicker'),box=el('div','linkedSkins')
  let heading=el('div','linkHeading');heading.append(el('b','','关联皮肤'),el('small','','可多选，不重复记账'));wrap.append(heading,picker,box)
  for(const s of dictionary.concat(book.skins)){
    if(split&&pos.has(s.id)&&!canListSkin(pos.get(s.id)))continue
    const i=s.name.indexOf(' · '),hero=i<0?'自填':s.name.slice(0,i),skin=i<0?s.name:s.name.slice(i+3)
    if(!groups.has(hero))groups.set(hero,[])
    groups.get(hero).push({id:s.id,skin,name:s.name})
  }
  const initial=h=>initialByHero[h[0]]||(/^[a-z]/i.test(h)?h[0].toUpperCase():'#')
  let heroLabel=el('label','','① 选择英雄'),hero=el('select'),skinLabel=el('label','','② 选择皮肤'),select=el('select')
  hero.setAttribute('aria-label','选择英雄（按拼音首字母）');select.setAttribute('aria-label','选择皮肤款式')
  hero.add(new Option('选择英雄',''));select.add(new Option('请先选英雄',''));select.disabled=true
  heroLabel.append(hero);skinLabel.append(select);picker.append(heroLabel,skinLabel)
  let buckets=new Map()
  const sortNames=(a,b)=>(initial(a)==='#'?1:0)-(initial(b)==='#'?1:0)||initial(a).localeCompare(initial(b),'en')||coll.compare(a,b)
  for(const h of [...groups.keys()].sort(sortNames)){
    let key=initial(h);if(!buckets.has(key)){let opt=el('optgroup');opt.label=key==='#'?'其他':key;buckets.set(key,opt);hero.append(opt)}
    buckets.get(key).append(new Option(h,h))
  }
  const hint=heading.lastChild
  hint.setAttribute('aria-live','polite')
  hero.onchange=()=>{
    select.replaceChildren(new Option(hero.value?'选择具体款式':'请先选英雄',''));select.disabled=!hero.value
    for(const s of (groups.get(hero.value)||[]).slice().sort((a,b)=>coll.compare(a.skin,b.skin)))if(!links.has(s.id))select.add(new Option(s.skin,s.id))
    let left=select.options.length-1
    if(hero.value){
      select.disabled=!left
      select.options[0].textContent=left?'可选 '+left+' 款':'该英雄已全选'
    }
    hint.textContent=links.size?'已关联 '+links.size+' 款 · 共一笔':'可多选，不重复记账'
  }
  select.onchange=()=>{let id=select.value;if(!id||links.has(id))return
    let n=byId.get(id),row=el('div','linkedSkin')
    let label=el('strong','',n);row.append(label);box.append(row)
    let f=split?field(row,'分摊元（选填）'):null
    if(f){f.inputMode='decimal';f.placeholder='不分摊可留空'}
    links.set(id,f)
    row.append(btn('移除',()=>{links.delete(id);row.remove();hero.onchange()},'removeSkin'))
    hero.onchange()
  }
  d.append(wrap);return links
 }
 if(!catalogOnly){
 d=detail('其他流水 · 礼包 / 抽奖 / 调整')
 d.append(uxDetails('流水填写说明','同一消费只录一次。多款在此关联后，清单只标持有，不再填点券或分摊。赠送、返还填正数，调整可负。'))
 let grid=el('div','ledgerFormGrid');d.append(grid);let type=choose(grid,'流水类型',types.slice(1)),date=field(grid,'发生月份',year===chinaDay().slice(0,4)?chinaDay().slice(0,7):year+'-01','month'),cash=field(grid,'现金元'),points=field(grid,'点券'),memo=field(d,'渠道或凭据备注'),links=linkList(d,true);cash.inputMode='decimal';points.inputMode='numeric'
 type.onchange=()=>{cash.disabled=!types.slice(0,2).includes(type.value);points.disabled=type.value==='直接支付'}
 type.onchange()
 d.append(btn('记一笔',()=>{let y=date.value.slice(0,4);if(!validPeriod(date.value)||date.value>chinaDay().slice(0,7))return alert('请选择实际发生月份');transact((b,x)=>{let target=b.years[y]??=blank();target.transactions.push({id:'t-'+crypto.randomUUID(),type:type.value,date:date.value,cash:cash.disabled?'':cash.value,points:points.disabled?'':points.value,memo:memo.value,skins:[...links.keys()],split:Object.fromEntries([...links].filter(([k,v])=>v.value).map(([k,v])=>[k,v.value]))})},y)}, 'primary'))
 d=detail('流水明细与关联')
 d.append(el('p','','非充值直接支付 '+(r.direct==null?'—':'¥'+(r.direct/100).toFixed(2))+' · 点券消耗 '+(r.spent==null?'—':r.spent/100)+' · 分摊 '+(r.allocated==null?'—':'¥'+(r.allocated/100).toFixed(2))+' · 分摊不完整 '+r.missing+' 笔'))
 for(let t of ledger(a,year)){
 if(t.type==='单款'){
 let id=t.skins[0],x=a.items[id],candidates=a.legacyLinks?.[id]||provenance(id,x,year,book)
 t.memo=(x.how||'')+(candidates.length?' · 活动候选 '+candidates.join(' / '):'')
 }
 let row=el('article','receipt');let m=+(t.date?.slice(5,7)||t.month||0);if(m)monthStyle(row,m);row.append(el('p','',[t.date?.slice(0,7)||year+(t.month?' / '+t.month+' 月':''),t.type,t.memo,known(t.cash)?t.cash+' 元':'',known(t.points)?t.points+' 点券':'',...t.skins.map(i=>byId.get(i)+(known(t.split[i])?' ¥'+t.split[i]:''))].filter(Boolean).join(' · ')),uxDetails('流水编号',el('small','receiptID',t.id)))
 if(t.type==='充值'&&t.date&&!t.calc)row.append(btn('编辑充值',()=>editCharge(t)))
 if(t.calc)row.append(el('p','',t.calc.channel+' · '+t.calc.count+' 次 · 含赠送 '+(t.calc.gift||0)+' · 另有绑定 '+(t.calc.bound||0)),btn('编辑充值',()=>editCharge(t)))
 if(a.transactions.includes(t))row.append(btn('撤销此笔',()=>confirm('确认撤销这笔流水？')&&transact((b,x)=>x.transactions=x.transactions.filter(u=>u.id!==t.id))))
 d.append(row)}
 return
 }
 d=detail('永久持有 · 首次记录年份')
 for(let [id,y] of holdings(book))d.append(el('p','',y+' · '+byId.get(id)))
 d=detail('登记活动 · 首发 / 返场')
 let title=field(d,'活动名称'),kind=choose(d,'性质',['返场','首发']),start=field(d,'开始',year+'-01-01','date'),end=field(d,'结束（可跨年）',year+'-01-01','date'),channel=field(d,'渠道'),price=field(d,'官方价格说明'),url=field(d,'来源网址'),verified=choose(d,'状态',['待核实','已核实']),skins=linkList(d,false)
 d.append(uxDetails('活动收录规则','待核实活动保存在备份内。只有标为已核实、提供 HTTPS 来源且已开场的活动会进入盘点。'))
 d.append(btn('保存活动',()=>transact(b=>{check(title.value.trim()&&start.value.startsWith(year)&&(verified.value!=='已核实'||httpsSource(url.value)));b.events.push({id:'e-'+crypto.randomUUID(),event:title.value,kind:kind.value,start:start.value,end:end.value,channel:channel.value,price:price.value,url:url.value,verified:verified.value==='已核实',skins:[...skins.keys()]})})))
}
;(()=>{
 let y=$('years')
 for(let k of Object.keys(book.years))y.add(new Option(k+' 年',k))
 y.add(new Option('＋ 新建年度','new'));y.add(new Option('历年总览 · 预留','later'));y.lastChild.disabled=true;y.value=year
 y.onchange=()=>{let val=y.value;y.value=year;if(val!=='new')return goYear(val)
 let k=prompt('输入年度（2000–2099）',String(+year+1));if(k&&/^20\d\d$/.test(k))transact(b=>b.years[k]??=blank(),k)}
 $('cash').addEventListener('change',()=>refreshLedger())
 $('dl').download=year+'王者账本.png'
 const panel=$('migration'),msg=el('p')
 const migrationGuide=uxDetails('旧版迁移与演示','正式站「备份 → 下载备份」，在这里选择「导入备份」。不同网址不共享记录。演示操作只使用合成数据。');panel.append(migrationGuide,msg)
 function preview(raw){
 try{let b=importing(book,raw)
 if(b===book||JSON.stringify(b)===JSON.stringify(book)){msg.textContent='已导入，无需重复操作';return}
 let baseline=snapshot;let years=Object.keys(b.years).filter(y=>JSON.stringify(book.years[y])!==JSON.stringify(b.years[y]))
 msg.replaceChildren(el('p','','将替换年度 '+(years.join('、')||'无')+'，保留其余年度。待确认 '+b.years[2026].pending.length+' 项。'),
 btn('下载导入原文',()=>download(raw,'原文')),btn('确认迁移',()=>{try{check(snapshot===baseline);localStorage.setItem(KEY+'.before',JSON.stringify(book));commitBook(b);goYear(years[0]||year)}catch{msg.textContent='写入失败，原账本未变'}},'primary'))
 }catch{msg.textContent='版本、格式或数据校验失败，未写入'}}
 migrationGuide.querySelector('.ux-explanation').append(btn('演示 v12 迁移',()=>preview(JSON.stringify(demo()))))
 if(localStorage.getItem(KEY+'.before'))panel.append(btn('回滚导入前快照',()=>{if(confirm('恢复整个快照？导入后的修改将丢失。')){commitBook(JSON.parse(localStorage.getItem(KEY+'.before')));goYear('2026')}}))
 book.archives.forEach((raw,i)=>panel.append(btn('下载旧档 '+(i+1),()=>download(raw,'v12-'+i))))
 for(let x of book.years[2026].pending)panel.append(el('p','','待确认 · '+JSON.stringify(x)))
 $('export').onclick=()=>download(JSON.stringify(book),'年鉴-P0-全部年度')
 $('import').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(f)preview(await f.text())}
})()
function demo(){return {custom:[dictionary[V12.base].name,'演示英雄 · 雪'],items:{0:{own:'付费持有',p:'660',m:'52.35',month:2,originMonth:2,autoMonth:true,颜值:5},1:{own:'免费持有'},2:{skip:true},797:{want:'想买'},798:{own:'付费持有',m:'0',p:'0',month:5}},cash:'100',estimate:'80',boards:[[0,798],[798,0],[797]],note:'合成演示 · 春节',pinned:[798]}}
