const expandedPages=new Set();
// Page overrides live on rows so draft/backup/history preserve them together.
function pageControls(page,index){
 const bar=document.createElement('details');bar.className='page-settings';const pageKey=page[0]?.boxes[0]?.item.id||'empty';bar.open=expandedPages.has(pageKey);bar.ontoggle=()=>{bar.open?expandedPages.add(pageKey):expandedPages.delete(pageKey)};const summary=document.createElement('summary');const body=document.createElement('div');body.className='page-settings-body';bar.append(summary,body);
 const label=document.createElement('strong');label.textContent=`第 ${index+1} 页`;summary.append(label);const info=document.createElement('span'),ps=page.settings||settings();info.textContent=`${ps.paper||'A4'} · ${ps.w>ps.h?'横向':'纵向'} · ${page.length} 行`;summary.append(info);const toggle=document.createElement('span');toggle.className='page-settings-toggle';toggle.textContent='页面设置';summary.append(toggle);
 const first=rows[page[0]?.ri],config=first?.pageConfig||{};
 function control(title,values,value,key){let wrap=document.createElement('label');wrap.textContent=title;let select=document.createElement('select');for(const [v,t] of values){let o=document.createElement('option');o.value=v;o.textContent=t;select.append(o)}select.value=value;select.disabled=!first;select.onchange=()=>updatePage(page,key,select.value);wrap.append(select);body.append(wrap)}
 control('纸张尺寸',[['','跟随全局'],...Object.keys(PAPER_SIZES).map(k=>[k,k==='B5'?'B5（ISO）':k])],config.paper||'','paper');
 control('方向',[['','跟随全局'],['p','纵向'],['l','横向']],config.orientation||'','orientation');
 control('每页行数',[['','跟随全局'],...Array.from({length:12},(_,i)=>[String(i+1),String(i+1)])],String(config.rowsPerPage||''),'rowsPerPage');
 control('每行图片',[['','跟随全局'],...Array.from({length:12},(_,i)=>[String(i+1),String(i+1)])],String(config.columns||''),'columns');
 return bar;
}
function updatePage(page,key,value){
 if(importing||jobActive||!page.length)return;checkpoint();
 // Freeze existing page boundaries so changes do not unexpectedly absorb later pages.
 const pages=calculateLayout(rows,settings());for(const p of pages){const id=crypto.randomUUID();for(const l of p){rows[l.ri].pageId=id;rows[l.ri].pageConfig={...(rows[l.ri].pageConfig||{})}}}
 const start=page[0].ri,count=page.length,config={...rows[start].pageConfig};if(value==='')delete config[key];else config[key]=['orientation','paper'].includes(key)?value:Number(value);
 const items=page.flatMap(l=>rows[l.ri].items),columns=config.columns||Number($('preset').value),id=rows[start].pageId,replacement=[];
 for(let i=0;i<items.length;i+=columns)replacement.push({items:items.slice(i,i+columns),mode:'ratio',height:0,pageId:id,pageConfig:{...config}});
 rows.splice(start,count,...replacement);render();
}
$('reflow').hidden=true;
$('preset').onchange=()=>{$('reflow').click()};
// A global row count or orientation change explicitly resets that override everywhere.
for(const [id,key] of [['paperSize','paper'],['orientation','orientation'],['rowsPerPage','rowsPerPage']]){$(id).oninput=()=>{checkpoint();for(const row of rows){row.pageConfig={...(row.pageConfig||{})};delete row.pageConfig[key]}render()}}
async function quickRotate(item,button){
 if(importing||jobActive||savingCurrent)return;button.disabled=true;
 try{
  if(editor.open&&editItem?.id===item.id){stashEditor();editor.close();activeId=null}
  const cv=document.createElement('canvas');cv.width=item.img.height;cv.height=item.img.width;const ctx=cv.getContext('2d');ctx.translate(0,cv.height);ctx.rotate(-Math.PI/2);ctx.drawImage(item.img,0,0);
  const next=await imageItem(await canvasBlob(cv),item.name);checkpoint();item.url=next.url;item.img=next.img;item.edited=true;item.editBase={url:next.url,img:next.img};delete item.editParams;delete item.pendingEdit;delete item.reviewIssue;item.reviewState='confirmed';item.manualConfirmed=true;item.reviewReason='已确认左转 90°';render();await saveDraft();
 }catch(e){$('status').textContent='旋转失败：'+e.message}finally{button.disabled=false}
}
$('viewport').nextElementSibling.textContent+=' 点击选中点后，Tab 切换下一点，Shift＋Tab 切换上一点；方向键微调 1 像素，Shift＋方向键移动 10 像素。Esc 返回工具栏。';
