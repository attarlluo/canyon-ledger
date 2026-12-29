const rechargeTiers=[1,6,45,68,118,198,348,648]
function validPeriod(d){
 return typeof d==='string'&&(/^20[0-9]{2}-(0[1-9]|1[0-2])$/.test(d)||(/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(d)&&new Date(d).toISOString().slice(0,10)===d))
}
function computeCharge(row){
 const {date,count,cash,points,gift,bound,channel,memo}=row
 check([cash,points,gift,bound,count,date,channel,memo].every(str))
 check(validPeriod(date))
 check(/^[1-9]\d{0,2}$/.test(count))
 check(!cash||/^\d{1,6}(\.\d{1,2})?$/.test(cash))
 for(let n of [points,gift,bound])check(!n||/^\d{1,6}$/.test(n))
 const money=cash===''?null:cents(cash)*count
 const credit=points===''?null:(+points + +gift)*count
 check(credit===null||credit<1e9)
 return {money,credit,bound:+bound*count,gift:+gift*count}
}
function calculate(rows){
 let out={money:0,credit:0,bound:0,gift:0}
 for(let row of rows){
 let v=computeCharge(row)
 for(let k of Object.keys(out))out[k]=v[k]===null||out[k]===null?null:out[k]+v[k]
 }
 out.unit=out.credit&&out.money!==null?Number((BigInt(out.money)*200n+BigInt(out.credit))/(2n*BigInt(out.credit))):null
 return out
}
function chargeTx(row,id){
 let v=computeCharge(row)
 check(v.money!==null||v.credit!==null)
 return {id,type:'充值',date:row.date,cash:v.money===null?'':(v.money/100).toFixed(2),points:v.credit??'',skins:[],split:{},memo:row.memo,calc:{...row}}
}
function verifyCharge(t){
 let v=chargeTx(t.calc,t.id)
 check(t.type==='充值'&&t.date===v.date&&t.cash===v.cash&&t.points===v.points)
}
function applyCharges(b,rows,editing){
 if(editing){let source=b.years[editing.date.slice(0,4)],i=source.transactions.findIndex(t=>t.id===editing.id);check(i>=0);source.transactions.splice(i,1)}
 for(let row of rows){
 let y=row.date.slice(0,4),a=b.years[y]??=blank()
 check(!known(a.cash)&&!known(a.credit))
 let t=chargeTx(row,editing?.id||'t-'+crypto.randomUUID())
 if(editing){
 t.originalDate=editing.originalDate||editing.date
 if(editing.date.length===10&&editing.date.slice(0,7)===row.date){t.date=t.calc.date=editing.date}
 if(editing.skins?.length)t.skins=editing.skins
 }
 check(!a.transactions.some(x=>x.type==='充值'&&x.date.slice(0,7)===row.date.slice(0,7)&&cents(x.cash)===cents(t.cash)&&cents(x.points)===cents(t.points)&&(x.memo||'')===row.memo&&(x.calc?.channel||'')===row.channel&&Number(x.calc?.bound||0)*Number(x.calc?.count||1)===Number(row.bound)*Number(row.count)))
 a.transactions.push(t)
 }
 return validate(b)
}
let editCharge
function mountCalc(d,a){
 let rows=[],editing=null,busy=false
 let list=el('div'),output=el('output','bill'),error=el('p'),plus=btn('＋ 添加一行',()=>add()),submit=btn('保存为充值流水',saveRows,'primary'),cancel=btn('取消编辑',reset)
 output.setAttribute('aria-live','polite');error.setAttribute('role','alert')
 let tags=el('datalist');tags.id='channelTags'
 for(let name of ['官方游戏内','Apple','微信','QQ','其他'])tags.append(new Option(name,name))
 d.append(el('p','','按每次实际支付填写。中国区 App Store 基础档位仅供核对，可改两边。未保存不记账。'),tags,list,plus,output,error,submit,cancel,el('p','','每百点成本含普通赠送，绑定点券单列。实付或到账留空表示未知，免费填 0。只记全年总额可跳过此处。'))
 const fmt=n=>n===null?'未知':'¥'+(n/100).toFixed(2)
 function update(){
 error.textContent=''
 try{
 let v=calculate(rows)
 output.replaceChildren()
 if(!rows.length||rows.every(r=>!r.cash&&!r.points&&!r.bound&&!r.gift)){
   output.append(el('span','','选档位或填写实付、到账其中一项。免费填 0。'))
 }else{
   let periods=[...new Set(rows.map(r=>r.date.slice(0,4)))]
   output.append(el('span','',periods.length>1?'跨年预览 · 保存时按月份分年':periods[0]+' 年 · '+rows.length+' 行预览，尚未保存'))
   for(let [label,value] of [['实付合计',fmt(v.money)],['普通到账',v.credit??'未知'],['绑定点券',v.bound],['每百普通点券',fmt(v.unit)]]){
     let tile=el('div');tile.append(el('small','',label),el('b','',String(value)));output.append(tile)
   }
   if(v.gift)output.append(el('span','','普通到账已含赠送 '+v.gift+' 点券'))
 }
 submit.disabled=busy||!rows.length||rows.some(r=>!r.cash&&!r.points)
 }catch{output.textContent='检查日期和次数，金额最多两位小数，点券填整数。';submit.disabled=true}
 }
 function add(initial){
 let row=initial?{...initial,date:initial.date.slice(0,7)}:{date:year===chinaDay().slice(0,4)?chinaDay().slice(0,7):year+'-01',cash:'',points:'',gift:'',bound:'',count:'1',channel:'',memo:''}
 rows.push(row)
 let box=el('div','calcRow'),grid=el('div','pair'),preset=el('select')
 preset.setAttribute('aria-label','基础充值档位');preset.add(new Option('选基础档位或直接填写',''))
 for(let n of rechargeTiers)preset.add(new Option('¥'+n+'　/　'+n*10+' 点券',n))
 box.append(preset,grid);list.append(box)
 let fields={}
 for(let [key,title] of Object.entries({cash:'实付 / 元',points:'普通到账（不含赠）',gift:'另赠普通点券',bound:'另赠绑定点券',date:'充值月份',count:'次数',channel:'渠道标签',memo:'备注 / 礼包'})){
 let l=el('label','',title),f=fields[key]=el('input');l.append(f);grid.append(l)
 if(key==='date')f.type='month'
 else if(key==='channel'){f.setAttribute('list','channelTags');f.placeholder='可自定义'}
 else if(key!=='memo')f.inputMode=key==='cash'?'decimal':'numeric'
 f.value=row[key];f.oninput=()=>{row[key]=f.value.trim();if(['cash','points'].includes(key))preset.value='';update()}
 }
 preset.onchange=()=>{if(preset.value){fields.cash.value=row.cash=preset.value;fields.points.value=row.points=String(+preset.value*10);update()}}
 if(!editing)box.append(btn('删除此行',()=>{box.remove();rows.splice(rows.indexOf(row),1);update()}))
 update()
 }
 function reset(){editing=null;rows=[];list.replaceChildren();plus.hidden=false;cancel.hidden=true;add()}
 editCharge=t=>{editing=t;rows=[];list.replaceChildren();plus.hidden=true;cancel.hidden=false;add(t.calc||{date:t.date,cash:String(t.cash??''),points:String(t.points??''),gift:'',bound:'',count:'1',channel:'',memo:t.memo||''});d.open=true;d.scrollIntoView({block:'start'})}
 function saveRows(){
 if(busy||submit.disabled)return
 let b=structuredClone(book)
 try{
 for(let row of rows){
 let y=row.date.slice(0,4),target=b.years[y]
 if(target&&(known(target.cash)||known(target.credit))){error.textContent=y+' 年已有简易充值，请先核对并清空该年汇总，避免重复。';return}
 if(row.date>chinaDay().slice(0,7)){error.textContent='未来月份只可试算，请按实际发生月保存。';return}
 }
 applyCharges(b,rows,editing)
 }catch{error.textContent='请检查输入。同月同金额、到账和标签的流水已拦截，同月多次请修改次数或填写不同备注。';return}
 if(!confirm('确认按以下月份'+(editing?'修改':'保存')+'充值流水？\n'+rows.map(r=>r.date+' × '+r.count).join('\n')+'\n'+Array.from(output.children,n=>n.children.length?n.firstChild.textContent+' '+n.lastChild.textContent:n.textContent).join('\n')))return
 busy=true;submit.disabled=true
 try{commitBook(b);sessionStorage.setItem(KEY+'paidYear',rows[0].date.slice(0,4));goYear(rows[0].date.slice(0,4))}
 catch{busy=false;submit.disabled=false;error.textContent='保存失败，请备份并刷新。'}
 }
 reset()
}
function chargeInfo(a,y){
 let list=ledger(a,y).filter(t=>t.type==='充值')
 if(!list.length)return null
 function total(k){
 let values=list.map(t=>k==='bound'?(t.calc?.bound?Number(t.calc.bound)*Number(t.calc.count):null):t[k])
 let ns=values.filter(known)
 if(!ns.length)return '—'
 let value=ns.reduce((s,n)=>s+cents(n),0)/100
 return (k==='cash'?'¥'+value.toFixed(2):value)+(values.length>ns.length?'*':'')
 }
 return ['充值实付 '+total('cash'),'普通到账 '+total('points'),'绑定到账 '+total('bound')]
}
function chargeStrip(a,y){
 let box=el('aside','chargeStrip'),grid=el('div','chargeGrid'),labels=chargeInfo(a,y)||['充值实付 —','普通到账 —','绑定到账 —']
 for(let s of labels){let [k,v]=s.split(' '),cell=el('div');cell.append(el('small','',k),el('b','',v));grid.append(cell)}
 box.append(grid,el('small','', '充值与皮肤分摊、点券消耗分别统计。'+(labels.some(s=>s.includes('*'))?'* 仅合计已知值。':'')+'— 表示未填。'))
 return box
}
