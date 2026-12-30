/* Keep long native details collapsible from either end. Use delegated events so
   a fresh render never loses the affordance, and never touch report film DOM. */
(()=> {
 const selector='#history details.era,#list details:not(.ux-disclosure),#forecast details.agenda,#ledgerPanel details.ledgerCard,#catalogPanel>details,#backupHelp,#migration details,#fields details.ux-known-disclosure,#noteDisclosure,#journal details';
 let scheduled=false;
 function refreshBottomControls(){
  scheduled=false;
  for(const d of document.querySelectorAll(selector)){
   if(!d.open||!d.isConnected||!d.getBoundingClientRect().height)continue;
   let b=d.querySelector(':scope > .collapse-end');
   const substantial=d.matches('.era,.ledgerCard,.agenda,#list details,#catalogPanel>details')||d.scrollHeight>180;
   if(!substantial)continue;
   if(!b){b=document.createElement('button');b.type='button';b.className='collapse-end';b.textContent='收起 ⌃';b.setAttribute('aria-label','收起 '+(d.querySelector(':scope > summary')?.textContent||'内容').trim());}
   if(b!==d.lastElementChild)d.append(b);
  }
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(refreshBottomControls)}}
 document.addEventListener('toggle',event=>{if(event.target instanceof HTMLDetailsElement&&event.target.open)schedule()},true);
 document.addEventListener('click',event=>{
  const button=event.target.closest('button.collapse-end');if(!button)return;
  const section=button.parentElement,summary=section.querySelector(':scope > summary');
  event.preventDefault();event.stopPropagation();
  section.open=false;
  summary?.focus({preventScroll:true});
  summary?.scrollIntoView({block:'start',behavior:'auto'});
 });
 new MutationObserver(schedule).observe(document.querySelector('main'),{childList:true,subtree:true});
 schedule();
})();
