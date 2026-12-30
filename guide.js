function mountQuickGuide(){
 const details=el('details'),title=el('summary','','30 秒上手 · 可选')
 details.id='quickGuide'
 details.append(title)
 const content=el('div','guideContent')
 content.append(el('p','','用三款虚构示例试一试。这里的操作不会写入账本。'))
 const list=el('ul')
 function example(name,label,description){
  const row=el('li'),status=el('p','guideResponse',description),actions=el('div','guideActions')
  status.setAttribute('aria-live','polite')
  row.append(el('b','',name),actions,status);list.append(row)
  const exampleButton=btn(label,()=>{})
  actions.append(exampleButton)
  return {status,actions,exampleButton}
 }
 const owned=example('示例 · 星河袍','已有','点「已有」先记持有。')
 owned.exampleButton.onclick=()=>{
  owned.status.textContent='已打开示例精填。可以选付费、免费或保存待补充。'
  if(owned.actions.children.length>1)return
  for(const kind of ['免费持有','付费持有','保存待补充'])owned.actions.append(btn(kind,()=>{
   owned.status.textContent='演示结果 · '+(kind==='保存待补充'?'已有，待分类':kind)
  }))
 }
 const wish=example('示例 · 春信','心动','只想收藏进愿望单。')
 wish.exampleButton.onclick=()=>{wish.status.textContent='已放入示例愿望单。账本没有变化。'}
 const skip=example('示例 · 雨灯','略过','现在不想填也可以。')
 skip.exampleButton.onclick=()=>{skip.status.textContent='示例已略过，未判定是否持有。'}
 content.append(list,el('p','','点券填游戏内消耗，实付填现金。想不起来就留空。'),
  btn('跳过引导',()=>{title.textContent='盘点帮助';details.open=false;title.focus()}))
 details.append(content)
 return details
}
