// Presentation-only progressive disclosure. Ledger data and storage format are untouched.
let uxSeq=0, uxActive=null, uxShowRows=false
const uxSeenKey='annual.guideSeen.r5'
function uxMarkGuide(){try{localStorage.setItem(uxSeenKey,'1')}catch{}}
function uxGuideSeen(){try{return localStorage.getItem(uxSeenKey)==='1'}catch{return false}}
function uxNode(tag,cls='',text=''){
 const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n
}
function uxDetails(label,...parts){
 if(parts.length===1&&typeof parts[0]==='string'&&/说明|口径|规则|如何点亮/.test(label))return uxHint(label,parts[0])
 const d=uxNode('details','ux-disclosure'),s=uxNode('summary','',label),content=uxNode('div','ux-explanation')
 d.append(s,content)
 for(const part of parts){if(typeof part==='string'){if(part)content.append(uxNode('p','',part))}else if(part)content.append(part)}
 return d
}
function uxCloseHint(){
 if(!uxActive)return
 const {trigger,panel}=uxActive;uxActive=null
 trigger.setAttribute('aria-expanded','false')
 trigger.removeAttribute('aria-describedby');if(typeof panel.hidePopover==='function'){if(panel.matches(':popover-open'))panel.hidePopover()}else panel.hidden=true
}
function uxPositionHint(trigger,panel){
 const margin=12,rect=trigger.getBoundingClientRect(),w=Math.max(0,Math.min(330,innerWidth-2*margin))
 panel.style.width=w+'px'
 const max=Math.max(80,Math.min(360,innerHeight-2*margin))
 panel.style.maxHeight=max+'px'
 const h=panel.offsetHeight,gap=8,below=innerHeight-rect.bottom-margin
 panel.style.left=Math.max(margin,Math.min(rect.left+rect.width/2-w/2,innerWidth-w-margin))+'px'
 panel.style.top=Math.max(margin,Math.min(below>=h+gap?rect.bottom+gap:rect.top-h-gap,innerHeight-h-margin))+'px'
}
function uxHint(label,text){
 const wrap=uxNode('span','ux-hint'),trigger=uxNode('button','ux-hint-trigger','?'),panel=uxNode('span','ux-tip',text)
 const id='ux-tip-'+(++uxSeq),native=typeof panel.showPopover==='function'
 trigger.type='button';trigger.setAttribute('aria-label',/说明|规则|口径|如何点亮/.test(label)?label:label+'说明');trigger.setAttribute('aria-controls',id);trigger.setAttribute('aria-expanded','false')
 panel.id=id;panel.setAttribute('role','note');const close=uxNode('button','ux-tip-close','×');close.type='button';close.setAttribute('aria-label','关闭说明');close.onclick=e=>{e.stopPropagation();uxCloseHint();trigger.focus({preventScroll:true})};panel.append(close)
 if(native){panel.setAttribute('popover','manual');panel.addEventListener('toggle',()=>{if(!panel.matches(':popover-open')){trigger.setAttribute('aria-expanded','false');if(uxActive?.panel===panel)uxActive=null}})}
 else panel.hidden=true
 trigger.onclick=e=>{
   e.stopPropagation()
   if(uxActive?.trigger===trigger){uxCloseHint();return}
   uxCloseHint();uxActive={trigger,panel}
   trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-describedby',id)
   panel.hidden=false;if(native)panel.showPopover()
   uxPositionHint(trigger,panel)
 }
 wrap.append(trigger,panel);return wrap
}
function uxHeading(tag,label,explanation,helpLabel=label){
 const n=uxNode(tag,'ux-heading',label);if(explanation)n.append(uxHint(helpLabel,explanation));return n
}
document.addEventListener('click',e=>{if(uxActive&&!uxActive.panel.contains(e.target)&&!uxActive.trigger.contains(e.target))uxCloseHint()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&uxActive){e.preventDefault();e.stopPropagation();const t=uxActive.trigger;uxCloseHint();t.focus({preventScroll:true})}},true)
document.addEventListener('scroll',e=>{if(uxActive&&!uxActive.panel.contains(e.target))uxCloseHint()},true)
window.addEventListener('resize',uxCloseHint)
function uxSetRows(show){
 uxShowRows=show;document.getElementById('list').classList.toggle('showRowDetails',show)
 const b=document.getElementById('uxRowDetails');if(b){b.textContent=show?'收起记录详情':'记录详情';b.setAttribute('aria-expanded',String(show))}
}
