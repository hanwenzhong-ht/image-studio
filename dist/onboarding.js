// Import shortcuts and a repeatable first-visit guide.
(()=>{
 const upload=()=>{if(!importing&&!jobActive)$('files').click()};
 const empty=$('emptyWork');empty.replaceChildren();
 let title=document.createElement('strong');title.textContent='把图片整理成 PDF';
 let add=document.createElement('button');add.className='primary';add.textContent='＋ 添加图片 / PDF';add.onclick=upload;
 let hint=document.createElement('p');hint.textContent='点击上传、拖入文件，或按 Ctrl+V / ⌘V 粘贴图片';empty.append(title,hint,add);bindDrop(empty,()=>null);
 let headerAdd=document.createElement('button');headerAdd.textContent='＋ 添加素材';headerAdd.onclick=upload;$('topExport').before(headerAdd);
 document.addEventListener('paste',e=>{
  if(e.defaultPrevented||e.target.closest?.('input,textarea,[contenteditable="true"]')||document.querySelector('dialog:modal'))return;
  const files=[...(e.clipboardData?.items||[])].filter(i=>i.kind==='file'&&i.type.startsWith('image/')).map(i=>i.getAsFile()).filter(Boolean);
  if(!files.length)return;e.preventDefault();if(importing||jobActive)return;importFiles(files);
 });
 const steps=[['1 · 导入素材','点击“添加素材”，也可以把图片或 PDF 拖进来。复制图片后按 Ctrl+V（Mac：⌘V）即可粘贴。'],['2 · 调整图片','点击左侧素材进入编辑。先识别边缘，再拖动角点微调，放大镜帮助对齐；也能裁剪、旋转。完成后点“保存并确认”。'],['3 · 批量与删除','勾选左侧素材后可以批量处理。上传错了？点素材右上角 × 删除，删除后可以撤销。'],['4 · 排版并导出','切换“PDF 排版”，设置每页行数和每行图片数，拖动图片调整位置。检查效果后导出 PDF。']];
 let modal=null;
 function guide(){if(modal)return;modal=document.createElement('dialog');modal.className='welcome-guide';modal.setAttribute('aria-label','新手操作指南');let index=0;
 const close=()=>{try{localStorage.setItem('imgstudio-guide-v1','seen')}catch{}modal.close();modal.remove();modal=null};
 function show(){modal.replaceChildren();let count=document.createElement('small');count.textContent=`快速上手 · ${index+1} / ${steps.length}`;let h=document.createElement('h2');h.textContent=steps[index][0];let p=document.createElement('p');p.textContent=steps[index][1];let actions=document.createElement('div');let skip=document.createElement('button');skip.textContent='跳过';skip.onclick=close;let prev=document.createElement('button');prev.textContent='上一步';prev.disabled=index===0;prev.onclick=()=>{index--;show()};let next=document.createElement('button');next.className='primary';next.textContent=index===steps.length-1?'开始使用':'下一步';next.onclick=()=>{if(index===steps.length-1)close();else{index++;show()}};actions.append(skip,prev,next);modal.append(count,h,p,actions);next.focus()}
 document.body.append(modal);modal.oncancel=e=>{e.preventDefault();close()};show();modal.showModal();}
 let help=document.createElement('button');help.textContent='使用指南';help.onclick=guide;$('topExport').before(help);
 try{if(!localStorage.getItem('imgstudio-guide-v1'))guide()}catch{guide()}
})();
