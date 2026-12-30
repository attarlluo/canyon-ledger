const pressTargets = '#go,#commit,#done,#activityNav button,#dock .primary,#stage .primary,#stage a.file,#fields>button.primary,#ledgerPanel button.primary';
let pressedControl = null;
function releaseControl(){
  if(!pressedControl)return;
  delete pressedControl.node.dataset.pressHeld;
  pressedControl=null;
}
document.addEventListener('pointerdown', event=>{
  if(event.button!==0)return;
  releaseControl();
  const node=event.target.closest(pressTargets);
  if(!node||node.matches(':disabled'))return;
  node.dataset.pressHeld='';
  pressedControl={node,id:event.pointerId};
});
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,event=>{
  if(pressedControl?.id===event.pointerId)releaseControl();
});
window.addEventListener('blur',releaseControl);
