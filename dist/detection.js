// Multi-threshold foreground candidates plus edge support. Confidence is a heuristic, not a probability.
function analyzeDocument(data,w,h){let n=w*h,gray=new Float32Array(n),hist=new Uint32Array(256),edge=new Float32Array(n);for(let i=0;i<n;i++){let g=data[i*4]*.299+data[i*4+1]*.587+data[i*4+2]*.114;gray[i]=g;hist[Math.round(g)]++}// Suppress printed texture before region extraction; keep original gradients for boundary scoring.
let smooth=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0,c=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){let xx=x+dx,yy=y+dy;if(xx>=0&&xx<w&&yy>=0&&yy<h){v+=gray[yy*w+xx];c++}}smooth[y*w+x]=v/c}let sum=0;for(let i=0;i<256;i++)sum+=hist[i]*i;let count=0,partial=0,best=-1,otsu=128;for(let t=0;t<255;t++){count+=hist[t];partial+=t*hist[t];if(!count||count===n)continue;let score=count*(n-count)*(partial/count-(sum-partial)/(n-count))**2;if(score>best){best=score;otsu=t}}for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x;edge[i]=Math.hypot(gray[i+1]-gray[i-1],gray[i+w]-gray[i-w])}let candidates=[];for(let threshold of [...new Set([otsu,Math.max(20,otsu-50),Math.max(20,otsu-25),Math.min(225,otsu+25)])])for(let bright of [true,false]){let seen=new Uint8Array(n),queue=new Int32Array(n);for(let seed=0;seed<n;seed++){if(seen[seed]||((smooth[seed]>threshold)!==bright))continue;let head=0,tail=1;queue[0]=seed;seen[seed]=1;let q=[null,null,null,null],score=[Infinity,-Infinity,-Infinity,Infinity],touch=0;while(head<tail){let i=queue[head++],x=i%w,y=(i/w)|0,s=x+y,d=x-y;if(s<score[0]){score[0]=s;q[0]={x,y}}if(d>score[1]){score[1]=d;q[1]={x,y}}if(s>score[2]){score[2]=s;q[2]={x,y}}if(d<score[3]){score[3]=d;q[3]={x,y}}if(x===0||y===0||x===w-1||y===h-1)touch++;for(let j of [x?i-1:-1,x<w-1?i+1:-1,y?i-w:-1,y<h-1?i+w:-1])if(j>=0&&!seen[j]&&((smooth[j]>threshold)===bright)){seen[j]=1;queue[tail++]=j}}if(tail<n*.07||tail>n*.94||!validQuad(q))continue;let area=Math.abs(q.reduce((s,p,i)=>s+p.x*q[(i+1)%4].y-q[(i+1)%4].x*p.y,0))/2,fill=tail/area;if(fill<.55||fill>1.25||area<n*.08)continue;let supported=0,total=0;for(let k=0;k<4;k++){let a=q[k],b=q[(k+1)%4];for(let t=0;t<=1;t+=.02){let x=Math.round(a.x+(b.x-a.x)*t),y=Math.round(a.y+(b.y-a.y)*t),peak=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h)peak=Math.max(peak,edge[(y+dy)*w+x+dx]);supported+=peak>24?1:0;total++}}let confidence=Math.max(0,Math.min(.98,.3*Math.min(fill,1)+.5*supported/total+.2*Math.min(area/n/.4,1)-(touch>Math.min(w,h)*.25?.35:0)));candidates.push({points:q,confidence,area})}}candidates.sort((a,b)=>b.confidence-a.confidence);if(!candidates.length||candidates[0].confidence<.5)return {points:null,confidence:0,reason:'未找到可靠文档轮廓，请手动选区'};let result=candidates[0];result.points=refineDocumentQuad(smooth,w,h,result.points);let check=assessDocumentQuad(smooth,w,h,result.points);if(!check.ok)return {points:null,confidence:result.confidence,reason:check.reason,reviewIssue:'boundary'};return {...result,reason:result.confidence<.8?'边缘不确定，请检查选区':'已生成边缘建议，请审核'};}
if(typeof module!=='undefined')module.exports={analyzeDocument};

// Recover corners from long boundary lines, avoiding shadowed or rounded corner pixels.
function refineDocumentQuad(gray,w,h,q){
 const lines=[],radius=Math.min(w,h)*.16;
 for(let k=0;k<4;k++){
  const a=q[k],b=q[(k+1)%4],len=Math.hypot(b.x-a.x,b.y-a.y),ux=(b.x-a.x)/len,uy=(b.y-a.y)/len,nx=-uy,ny=ux,pts=[];
  const sample=(x,y)=>gray[Math.max(0,Math.min(h-1,Math.round(y)))*w+Math.max(0,Math.min(w-1,Math.round(x)))];
  for(let t=.12;t<.89;t+=.025){let cx=a.x+(b.x-a.x)*t,cy=a.y+(b.y-a.y)*t,best=0,point=null;
   for(let d=-radius;d<=radius;d++){let x=cx+nx*d,y=cy+ny*d;if(x<3||x>w-4||y<3||y>h-4)continue;let gradient=Math.abs(sample(x+nx*2,y+ny*2)-sample(x-nx*2,y-ny*2));let score=gradient/(1+Math.abs(d)/radius*.2);if(score>best){best=score;point={x,y,weight:gradient}}}if(point&&best>12)pts.push(point);
  }
  let best=null,bestScore=0;
  for(let i=0;i<pts.length;i++)for(let j=i+5;j<pts.length;j++){let dx=pts[j].x-pts[i].x,dy=pts[j].y-pts[i].y,l=Math.hypot(dx,dy);if(l<len*.2||Math.abs(dx/l*uy-dy/l*ux)>.25)continue;let A=-dy/l,B=dx/l,C=-(A*pts[i].x+B*pts[i].y),inliers=pts.filter(p=>Math.abs(A*p.x+B*p.y+C)<2),score=inliers.reduce((v,p)=>v+Math.min(p.weight,80),0);if(inliers.length>=pts.length*.6&&score>bestScore){bestScore=score;best={A,B,C}}}
  lines.push(best||{A:-uy,B:ux,C:uy*a.x-ux*a.y});
 }
 const out=lines.map((b,i)=>{let a=lines[(i+3)%4],d=a.A*b.B-b.A*a.B;if(Math.abs(d)<.1)return q[i];return {x:(a.B*b.C-b.B*a.C)/d,y:(a.C*b.A-b.C*a.A)/d}});
 return validQuad(out)&&out.every((p,i)=>p.x>=0&&p.x<w&&p.y>=0&&p.y<h&&Math.hypot(p.x-q[i].x,p.y-q[i].y)<radius*1.5)?out:q;
}

// All four boundaries must have consistent contrast; texture alone is insufficient.
function assessDocumentQuad(gray,w,h,q){
 if(!validQuad(q))return {ok:false,reason:'选区形状异常，已保留原选区，请手动调整'};
 const lengths=q.map((a,i)=>Math.hypot(a.x-q[(i+1)%4].x,a.y-q[(i+1)%4].y));
 if(Math.max(lengths[0]/lengths[2],lengths[2]/lengths[0],lengths[1]/lengths[3],lengths[3]/lengths[1])>2.8)return {ok:false,reason:'透视变形过大，已保留原选区，请框定文档范围后重试'};
 const at=(x,y)=>gray[Math.max(0,Math.min(h-1,Math.round(y)))*w+Math.max(0,Math.min(w-1,Math.round(x)))];
 for(let i=0;i<4;i++){let a=q[i],b=q[(i+1)%4],l=lengths[i],nx=-(b.y-a.y)/l,ny=(b.x-a.x)/l,pos=0,neg=0,total=0;for(let t=.1;t<.91;t+=.04){let x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,d=at(x+nx*3,y+ny*3)-at(x-nx*3,y-ny*3);if(d>9)pos++;if(d< -9)neg++;total++}if(Math.max(pos,neg)/total<.52)return {ok:false,reason:'部分边缘不连续或受反光干扰，已保留原选区，请调整范围后重试'};}
 return {ok:true};
}
