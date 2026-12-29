const reduceQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let quiet=false
try{quiet=localStorage.getItem('annual.quiet')==='1'}catch{}
const motionOK=()=>!quiet&&!reduceQuery?.matches&&!!window.requestAnimationFrame
const easeOut='cubic-bezier(.18,.75,.24,1)'
let stopFilm=()=>{},flushPlots=()=>{},toastTimer,arrived=new Map()
function notice(s){
 let n=$('notice');n.textContent=s;n.hidden=false;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>n.hidden=true,1750)
}
function syncMotion(){
 document.documentElement.classList.toggle('quiet',!motionOK())
 document.getElementById('quiet').textContent=motionOK()?'减少动效':'已减少动效'
 document.getElementById('quiet').setAttribute('aria-pressed',String(!motionOK()))
 if(!motionOK()){stopFilm();flushPlots();document.getAnimations?.().forEach(x=>x.cancel())}
}
document.getElementById('quiet').onclick=()=>{if(reduceQuery?.matches)return notice('已跟随系统减少动态效果');quiet=!quiet;try{localStorage.setItem('annual.quiet',quiet?'1':'0')}catch{}syncMotion()}
reduceQuery?.addEventListener?.('change',syncMotion)
syncMotion()
function glide(node,frames,duration=190,delay=0){
 if(!motionOK()||!node.animate)return
 return node.animate(frames,{duration,delay,easing:easeOut,fill:'backwards'})
}
function positions(selector){
 let before=new Map()
 if(motionOK())for(let e of document.querySelectorAll(selector)){
 let r=e.getBoundingClientRect();if(r.width&&r.bottom>=-100&&r.top<innerHeight+100)before.set(e.dataset.track,r)}
 return ()=>{if(!before.size)return
 for(let e of document.querySelectorAll(selector)){
 let b=before.get(e.dataset.track);if(!b)continue
 let r=e.getBoundingClientRect(),x=b.left-r.left,y=b.top-r.top
 if((x||y)&&Math.abs(y)<420)glide(e,[{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],225)
 }}
}
function bindReorder(handle,r,body,i,move){
 handle.setAttribute('aria-label','拖动调整排名')
 handle.onpointerdown=e=>{
 if(e.button!==0)return
 handle.setPointerCapture(e.pointerId)
 let group=[...body.children],boxes=group.map(n=>n.getBoundingClientRect()),dest=i
 let start=e.clientY,r0=boxes[i];r.classList.add('held')
 handle.onpointermove=m=>{
 let dy=Math.min(boxes.at(-1).bottom-r0.bottom,Math.max(boxes[0].top-r0.top,m.clientY-start))
 r.style.transform='translateY('+dy+'px)'
 let cy=(r0.top+r0.bottom)/2+dy
 let next=boxes.findIndex(b=>cy<b.bottom);if(next===-1||next===dest)return
 dest=next
 group.forEach((n,k)=>{if(k!==i)n.style.transform='translateY('+(i<k&&k<=dest?-r0.height:dest<=k&&k<i?r0.height:0)+'px)'})
 }
 handle.onlostpointercapture=handle.onpointerup=handle.onpointercancel=end=>{
 handle.onpointermove=handle.onlostpointercapture=handle.onpointerup=handle.onpointercancel=null
 if(end.type==='pointerup'&&i!==dest){move(i,dest);return}
 r.classList.remove('held');group.forEach(n=>n.style.transform='')
 }
 }
}
function expandMonth(d,s,g){
 let run
 s.onclick=e=>{
 if(!motionOK()||!g.animate)return
 e.preventDefault();let open=run?!run.open:!d.open,h=d.open?g.getBoundingClientRect().height:0
 run?.cancel();d.open=true
 const a=g.animate([{height:h+'px',opacity:h?1:.3},{height:(open?g.scrollHeight:0)+'px',opacity:open?1:.2}],{duration:open?260:185,easing:easeOut})
 run=a;a.open=open;a.onfinish=()=>{if(run===a){d.open=open;run=null}}
 a.oncancel=()=>{if(run===a){d.open=open;run=null}}
 }
}
const playedPlots=new Map()
function plotMotion(){
 flushPlots()
 if(!motionOK()||!window.IntersectionObserver){if($('skipPlots'))$('skipPlots').hidden=true;return}
 let running=[],waiting=[],control=$('skipPlots')
 let observer=new IntersectionObserver(entries=>{for(let e of entries)if(e.isIntersecting){let node=e.target;observer.unobserve(node);let anim=node.playPlot();if(anim)running.push(anim)}},{threshold:.08})
 flushPlots=()=>{observer.disconnect();running.forEach(a=>a.cancel?.());waiting.forEach(n=>{n.style.visibility='';n.classList.remove('preplot');n.style.removeProperty('--arc')});if(control)control.hidden=true}
 if(control){control.hidden=false;control.onclick=()=>{flushPlots();notice('已显示完整图表')}}
 document.querySelectorAll('#charts .ring,#charts .profile canvas,#charts .track i,#charts .monthsG i,#charts .stats b').forEach((n,i)=>{
 let key=n.classList.contains('ring')?n.parentNode.querySelector('h2').textContent:n.tagName+i
 let signature=n.style.background+n.style.width+n.style.height+n.textContent+(n.tagName==='CANVAS'?JSON.stringify(rows().map(x=>[x.want,x.how,x.颜值,x.手感,x.性价比])):'')
 if(playedPlots.get(key)===signature)return
 waiting.push(n);n.classList.add('preplot')
 n.playPlot=()=>{
 playedPlots.set(key,signature);n.classList.remove('preplot')
 if(n.classList.contains('ring'))return glide(n,[{'--arc':'0deg'},{'--arc':'360deg'}],900)
 if(n.tagName==='CANVAS')return glide(n,[{clipPath:'circle(0% at center)'},{clipPath:'circle(74% at center)'}],1100)
 if(n.tagName==='B'){
 let final=n.textContent,num=Number(final.replace('¥',''));if(!(num>0))return
 let from=performance.now(),id,dec=(final.split('.')[1]||'').length
 function step(t){let f=Math.min(1,Math.max(0,(t-from)/720));n.textContent=(final.startsWith('¥')?'¥':'')+(num*(1-(1-f)**3)).toFixed(dec);if(f<1)id=requestAnimationFrame(step);else n.textContent=final}
 id=requestAnimationFrame(step);return {cancel(){cancelAnimationFrame(id);n.textContent=final}}
 }
 return glide(n,[{transform:n.closest('.monthsG')?'scaleY(0)':'scaleX(0)'},{transform:'none'}],750,(i%5)*42)
 };observer.observe(n)
 })
}
function cinematic(frame,img,old,dir,art,j,signature,force){
 let button=$('skipScene'),inFlight=[],id=0,layer=null,dead=false
 let initial=arrived.get(j)!==signature||force
 arrived.set(j,signature)
 function settle(){
 if(dead)return
 dead=true;if(id)cancelAnimationFrame(id)
 inFlight.forEach(a=>a.cancel());old?.remove();layer?.remove()
 button.textContent='重新播放';button.hidden=false;button.onclick=()=>gala(j,true)
 }
 stopFilm=settle
 button.onclick=settle
 if(!motionOK()||!img.animate){settle();button.hidden=true;return}
 let transition=old&&dir?940:0
 let intro=transition?670:90
 let page=el('div','sheet');frame.append(page);page.append(img)
 if(transition){
 old.className='leaving';frame.prepend(old)
 let timing={duration:transition,easing:'cubic-bezier(.32,.02,.17,1)',fill:'both'}
 let exit=old.animate([{transform:'translateX(0) scale(1)'},{opacity:0,transform:'scale(.98) translateX('+(-dir*16)+'%)'}],timing)
 let enter=page.animate([{opacity:0,transform:'perspective(1000px) rotateY('+(-dir*4)+'deg) translateX('+(dir*19)+'%)'},{transform:'translateX(0)'}],timing)
 inFlight.push(exit,enter);exit.onfinish=()=>old.remove()
 }
 if(!initial){if(transition)inFlight.at(-1).onfinish=settle;else settle();return}
 layer=el('canvas');layer.width=1080;layer.height=1440;page.append(layer)
 let ctx=layer.getContext('2d'),bg=ctx.getImageData?art.getContext('2d').getImageData(2,2,1,1).data:null
 let base=bg?'rgb('+bg[0]+','+bg[1]+','+bg[2]+')':paper
 let start=performance.now()+intro
 let amount=j===0&&reportVisible?summary(book,year).allocated:null,value=(amount/100).toFixed(2),[integer,decimal]=value.split('.')
 let size=161
 ctx.font='bold '+size+'px "Noto Sans CJK SC",system-ui,sans-serif'
 let ratio=Math.min(1,910/ctx.measureText('¥'+value).width),left=540-ctx.measureText('¥'+value).width*ratio/2
 let bill=amount!=null,end=bill?(integer.length-1)*235+1550:1550
 let clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-(1-clamp(v))**3
 function draw(t){
 if(dead)return
 let ms=(t-start)/1.35
 ctx.clearRect(0,0,1080,1440);ctx.fillStyle=base
 if(bill){
 ctx.fillRect(0,525,1080,245)
 ctx.save();ctx.globalAlpha=1-clamp((ms-end+400)/370);ctx.fillRect(0,922,1080,185);ctx.restore()
 ctx.save();ctx.translate(left,0);ctx.scale(ratio,1);ctx.fillStyle=paper
 ctx.fillText('¥',0,723);let x=ctx.measureText('¥').width
 for(let k=0;k<integer.length;k++){
 let w=ctx.measureText(integer[k]).width,f=clamp((ms-235*(integer.length-1-k))/860),pos=+integer[k]-8*(1-ease(f))
 ctx.save();ctx.beginPath();ctx.rect(x-1,567,w+2,177);ctx.clip()
 if(!f){ctx.globalAlpha=.25;ctx.fillText('·',x+w*.32,723)}
 else for(let v=Math.floor(pos);v<=Math.ceil(pos);v++)ctx.fillText((v+10)%10,x,723+(v-pos)*177)
 ctx.restore();x+=w
 }
 ctx.globalAlpha=ease((ms-end+690)/330);ctx.fillText('.'+decimal,x,723);ctx.restore()
 }else if(j===7){
 for(let row=0;row<3;row++){
 let y=258+360*row,f=ease((ms-220*row)/740)
 ctx.fillRect(0,y,1080,352);ctx.save();ctx.beginPath();ctx.rect(0,y,1080,352);ctx.clip();ctx.globalAlpha=f;ctx.drawImage(art,0,y,1080,352,(1-f)*76,y,1080,352);ctx.restore()
 }
 }else if(j===6){
 let f=clamp(ms/1210),theta=-Math.PI/2+Math.PI*2*(f*f*(3-2*f))
 ctx.fillRect(0,288,1080,986)
 ctx.save();ctx.beginPath();ctx.moveTo(540,700);ctx.arc(540,700,690,-Math.PI/2,theta);ctx.closePath();ctx.clip();ctx.drawImage(art,0,0);ctx.restore()
 if(f>0&&f<1){ctx.save();ctx.strokeStyle='#aa6d466e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(540,700);ctx.lineTo(540+300*Math.cos(theta),700+300*Math.sin(theta));ctx.stroke();ctx.restore()}
 ctx.globalAlpha=1-clamp((ms-1120)/380);ctx.fillRect(0,1105,1080,162);ctx.globalAlpha=1
 }else{
 let strips=j===0?[[290,510,0],[510,900,265],[900,1260,670]]:[[290,784,0],[784,940,375],[940,1080,615],[1080,1260,830]]
 for(let [y,y2,delay] of strips){
 let f=ease((ms-delay)/610),h=y2-y
 ctx.fillRect(0,y,1080,h);ctx.save();ctx.globalAlpha=f
 ctx.translate(540,y+h/2+18*(1-f));if(y===290)ctx.rotate((1-f)*-.18);ctx.scale(y===290?.82+.18*f:1,y===290?.82+.18*f:1)
 ctx.drawImage(art,0,y,1080,h,-540,-h/2,1080,h);ctx.restore()
 }}
 if(j>=1&&j<=5)awardFoil(ctx,ms)
 if(j<6&&ms>0&&ms<1200){ctx.save();ctx.fillStyle="#ffdf98";for(let k=0;k<14;k++){let f=clamp((ms-k*23)/850);ctx.globalAlpha=.72*Math.sin(f*Math.PI);ctx.beginPath();ctx.arc((k%2?975:105)+42*Math.sin(k+f*4),1180-k*58-145*f,2+k%4,0,7);ctx.fill()}ctx.restore()}
 if(ms>=end)settle();else id=requestAnimationFrame(draw)
 }
 draw(performance.now())
}
