const PAPER_SIZES={A3:[297,420],A4:[210,297],A5:[148,210],B5:[176,250],Letter:[215.9,279.4],Legal:[215.9,355.6]};
function paperDimensions(paper='A4',orientation='p'){const [w,h]=PAPER_SIZES[paper]||PAPER_SIZES.A4;return orientation==='l'?{w:h,h:w}:{w,h}}
function baseLayout(rows,settings){const {w,h,m,g,rg}=settings,W=w-2*m,H=h-2*m,limit=Math.max(1,Math.min(12,settings.rowsPerPage||12)),rowMax=(H-rg*(limit-1))/limit;let pages=[[]],y=m;rows.forEach((row,ri)=>{if(!row.items.length)return;let gap=Math.min(g,W/(row.items.length*2)),available=W-gap*(row.items.length-1),ratios=row.items.map(a=>a.img.width/a.img.height),weights=row.mode==='equal'?ratios.map(()=>1):ratios,total=weights.reduce((a,b)=>a+b,0),widths=weights.map(v=>available*v/total),natural=Math.max(...widths.map((v,i)=>v/ratios[i])),rh=Math.min(H,settings.rowsPerPage?Math.max(1,rowMax):H,row.height||natural,natural);if((pages.at(-1).length>=limit||y+rh>h-m+.001)&&pages.at(-1).length){pages.push([]);y=m}let x=m,boxes=row.items.map((a,i)=>{let cell=widths[i],iw=Math.min(cell,rh*ratios[i],a.printWidth||Infinity),ih=iw/ratios[i],box={item:a,x:x+(cell-iw)/2,y:y+(rh-ih)/2,w:iw,h:ih,cellX:x,cellW:cell};x+=cell+gap;return box});pages.at(-1).push({ri,y,height:rh,boxes});y+=rh+rg});return pages}
function calculateLayout(rows,settings){
 let result=[],start=0;
 while(start<rows.length){let id=rows[start].pageId,end=start+1;while(end<rows.length&&rows[end].pageId===id)end++;
 let config=rows[start].pageConfig||{},local={...settings,...config};
 if(config.paper||config.orientation||settings.paper)Object.assign(local,paperDimensions(config.paper||settings.paper||'A4',config.orientation||settings.orientation||(settings.w>settings.h?'l':'p')));
 for(let page of baseLayout(rows.slice(start,end),local)){for(let line of page)line.ri+=start;page.settings=local;result.push(page)}start=end;
 }
 if(!result.length){let page=[];page.settings=settings;result.push(page)}return result;
}
if(typeof module!=='undefined')module.exports={calculateLayout,paperDimensions,PAPER_SIZES};
