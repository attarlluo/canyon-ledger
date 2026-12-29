const colors=['#982e40','#bc9257','#826995','#ac5362','#76a895','#30465c','#93694e','#879ead','#b34350','#a4b74b']
function splitPie(p,k,money){
let groups=new Map
for(let x of p){
if(money&&!has(x,'m'))continue
let l=x[k]||'未选'
if(!groups.has(l))groups.set(l,[])
groups.get(l).push(x)}
return {total:money?sum(p,'m'):p.length,parts:[...groups].map(([label,items])=>({label,items,value:money?sum(items,'m'):items.length})).filter(x=>x.value).sort((a,b)=>b.value-a.value)}
}
function compareIntent(p){return wants.slice(0,2).map(label=>{let a=p.filter(x=>x.want===label&&x.feel);return {label,n:a.length,g:a.filter(x=>yes.slice(0,2).includes(x.feel)).length}})}
function card(c,p,hide){
c.width=1080;c.height=1440
let g=c.getContext('2d'),ink='#132f41',soft='#53717d',teal=colors[0],gold='#ffbf37',white='#fff',money=!hide&&sum(p,'m')>0
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function txt(s,x,y,size,col=ink,align='left',max=960){g.textAlign=align;g.font='bold '+size+'px "Noto Sans CJK SC",system-ui,sans-serif';g.fillStyle=col;g.fillText(String(s),x,y,max)}
rect(0,0,1080,1440,'#f0f6f6');rect(0,0,1080,16,teal)
txt('王者荣耀    /    峡谷消费年报',62,89,32,teal);txt(year,1018,94,54,ink,'right')
txt('钱花在哪，买完香吗？',58,192,70)
txt('付费 '+p.length+' 笔    /    '+(money?'已填分摊 '+p.filter(x=>has(x,'m')).length+' 笔，合计 ¥'+sum(p,'m')+'    ·    非充值总额':'以下均按笔数统计'),65,252,31,soft)
for(let [j,k] of ['how','feel'].entries()){
let y=288+j*391,{parts,total}=splitPie(p,k,!j&&money)
let scale=partColors(k,parts);rect(52,y,976,371,white)
let cx=262,cy=y+190,start=-Math.PI/2
g.lineWidth=55
for(let [i,r] of parts.entries()){
let end=start+r.value/total*Math.PI*2
g.beginPath();g.strokeStyle=scale[i];g.arc(cx,cy,125,start,end-(parts.length>1?Math.min(.024,(end-start)*.09):0));g.stroke();start=end
let yy=cy+(i-(parts.length-1)/2)*Math.min(49,320/parts.length)+10
rect(464,yy-21,17,17,scale[i]);txt(r.label,500,yy,27,ink,'left',233);txt(!j&&money?'¥'+r.value:r.value+' 笔',867,yy,27,ink,'right',130);txt((100*r.value/total).toFixed(1)+'%',997,yy,26,soft,'right')
}
txt(j?'购买感受':'购买渠道',cx,cy-6,33,ink,'center');txt(!j&&money?'按金额':'按笔数',cx,cy+37,26,teal,'center')
}
rect(52,1070,976,316,ink)
txt('买之前有多想要，买完有多喜欢？',88,1135,39,white)
let [a,b]=compareIntent(p)
for(let [i,r] of [a,b].entries()){
let y=1199+i*62;txt(r.label,90,y,29,white);rect(308,y-22,484,21,'#375366');if(r.n)rect(308,y-22,484*r.g/r.n,21,i?gold:'#6cd5bb')
txt(r.n?r.g+' / '+r.n+'   '+(r.g*100/r.n).toFixed(1)+'%':'暂无',990,y,29,white,'right')}
txt('喜欢 = 买了超爱或买得值，仅对比两组已填感受的付费记录。',90,1342,26,'#bdd8df')
}
