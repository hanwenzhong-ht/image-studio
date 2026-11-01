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
 const steps=[
 ['#upload','导入图片或 PDF','点击这里选择文件，也可以拖入文件。复制图片后按 Ctrl+V（Mac：⌘V）即可粘贴。','edit'],
 ['.assets','管理你的素材','素材会显示在左侧。点击一张进入编辑；右上角 × 可删除，误删后可以撤销。','edit'],
 ['#editor[open] #viewport, #emptyWork','裁剪与矫正','选择素材后，在这里拖动角点对齐文档边缘，圆形放大镜帮助精确定位；右侧实时显示结果。没有素材时，先记住这个工作区，结束引导后即可上传。','edit'],
 ['#editor[open] .edit-grid>aside, #editTab','保存图片处理结果','编辑器中可以切换矫正与裁剪、旋转图片、调整扫描效果。完成后点“保存并确认”，结果就能用于排版。','edit'],
 ['#batch','批量处理','先勾选左侧素材，再点击这里统一识别边缘、旋转或应用扫描效果。处理后记得检查结果。','edit'],
 ['.workspace>aside','设置纸张布局','这里设置每页行数、每行图片数、纸张方向和间距。默认一页一行，也可以排成两行多列。','layout'],
 ['#pages','拖动调整位置','图片会排列在这里。拖到同一行可以并排，拖到其他行可以换行，布局设置会同步更新。','layout'],
 ['#topExport','导出 PDF','检查排版后点击这里下载 PDF。以后想再看一遍，随时点击顶部“使用指南”。','layout']
 ];
 let modal=null;
 function guide(){
  if(modal||jobActive||importing)return;
  const originalMode=workspaceMode,focusBefore=document.activeElement;
  const scrolls=[...document.querySelectorAll('.assets,.stage,.edit-grid>aside')].map(el=>[el,el.scrollTop]);
  modal=document.createElement('dialog');modal.className='spotlight-tour';modal.setAttribute('aria-label','新手操作指南');
  const hole=document.createElement('div');hole.className='tour-hole';hole.setAttribute('aria-hidden','true');
  const card=document.createElement('section');card.className='tour-card';card.setAttribute('aria-live','polite');modal.append(hole,card);document.body.append(modal);
  let index=0,target=null,frame=0;
  const close=()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',position);document.removeEventListener('scroll',position,true);try{localStorage.setItem('imgstudio-guide-v2','seen')}catch{}modal.close();modal.remove();modal=null;$(originalMode==='edit'?'editTab':'layoutTab').click();for(const [el,top] of scrolls)el.scrollTop=top;focusBefore?.focus({preventScroll:true})};
  function position(){
   if(!modal||!target)return;
   const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight,pad=6;
   const left=Math.max(4,r.left-pad),top=Math.max(4,r.top-pad),right=Math.min(w-4,r.right+pad),bottom=Math.min(h-4,r.bottom+pad);
   Object.assign(hole.style,{left:left+'px',top:top+'px',width:Math.max(0,right-left)+'px',height:Math.max(0,bottom-top)+'px'});
   const cw=card.offsetWidth,ch=card.offsetHeight,gap=18;
   let x=right+gap,y=top;
   if(x+cw>w-12){x=left-cw-gap;if(x<12){x=Math.max(12,Math.min(w-cw-12,left));y=bottom+gap;if(y+ch>h-12)y=top-ch-gap}}
   card.style.left=Math.max(12,Math.min(w-cw-12,x))+'px';card.style.top=Math.max(12,Math.min(h-ch-12,y))+'px';
  }
  function show(){
   const [selector,title,description,mode]=steps[index];$(mode==='edit'?'editTab':'layoutTab').click();
   target=[...document.querySelectorAll(selector)].find(el=>el.getBoundingClientRect().height>0)||$('stage');target.scrollIntoView({block:'nearest',inline:'nearest'});
   card.replaceChildren();const count=document.createElement('small');count.textContent=`快速上手 · ${index+1} / ${steps.length}`;
   const heading=document.createElement('h2');heading.textContent=title;const text=document.createElement('p');text.textContent=description;
   const actions=document.createElement('div'),skip=document.createElement('button'),prev=document.createElement('button'),next=document.createElement('button');
   skip.textContent='跳过';skip.onclick=close;prev.textContent='上一步';prev.disabled=index===0;prev.onclick=()=>{index--;show()};next.textContent=index===steps.length-1?'开始使用':'下一步';next.className='primary';next.onclick=()=>{if(index===steps.length-1)close();else{index++;show()}};
   actions.append(skip,prev,next);card.append(count,heading,text,actions);position();cancelAnimationFrame(frame);frame=requestAnimationFrame(position);next.focus({preventScroll:true});
  }
  modal.oncancel=e=>{e.preventDefault();close()};window.addEventListener('resize',position);document.addEventListener('scroll',position,true);modal.showModal();show();
 }
 let help=document.createElement('button');help.textContent='使用指南';help.onclick=guide;$('topExport').before(help);
 function autoGuide(){if(importing||jobActive){setTimeout(autoGuide,300);return}try{if(!localStorage.getItem('imgstudio-guide-v2'))guide()}catch{guide()}}
 setTimeout(autoGuide,0);
})();
