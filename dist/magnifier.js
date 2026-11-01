// A separate display layer: never changes the source image or export pixels.
function lensPosition(x,y,width,height,size=144){
 const pad=8,gap=28;let left=x+gap,top=y-size-gap;
 if(left+size>width-pad)left=x-size-gap;
 if(top<pad)top=y+gap;
 return {left:Math.max(pad,Math.min(width-size-pad,left)),top:Math.max(pad,Math.min(height-size-pad,top))};
}
if(typeof module!=='undefined')module.exports={lensPosition};
if(typeof document!=='undefined'){
 const vp=$('viewport'),lens=document.createElement('canvas');lens.id='pointMagnifier';lens.hidden=true;lens.setAttribute('aria-hidden','true');vp.append(lens);
 function hide(){lens.hidden=true}
 let nudgeTimer;
 function paint(pointIndex=edrag){
  if(pointIndex<0||!editSource||!ep[pointIndex]){hide();return}
  const p=ep[pointIndex],size=Math.min(144,vp.clientWidth-16,vp.clientHeight-16);if(size<60){hide();return}
  const ratio=Math.min(window.devicePixelRatio||1,2),pixels=Math.round(size*ratio);if(lens.width!==pixels){lens.width=pixels;lens.height=pixels}
  const pos=lensPosition(viewX+p.x*zoom,viewY+p.y*zoom,vp.clientWidth,vp.clientHeight,size);
  Object.assign(lens.style,{left:pos.left+'px',top:pos.top+'px',width:size+'px',height:size+'px'});lens.hidden=false;
  const ctx=lens.getContext('2d'),mag=Math.max(1,zoom*3),span=size/mag;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,size,size);ctx.save();ctx.beginPath();ctx.arc(size/2,size/2,size/2-2,0,Math.PI*2);ctx.clip();ctx.fillStyle='#e4eaf3';ctx.fillRect(0,0,size,size);
  ctx.drawImage(editSource,p.x-span/2,p.y-span/2,span,span,0,0,size,size);
  // Short crosshair keeps the boundary visible around the selected coordinate.
  for(const [color,lineWidth] of [['white',3],['#245ae0',1]]){ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.beginPath();ctx.moveTo(size/2-10,size/2);ctx.lineTo(size/2+10,size/2);ctx.moveTo(size/2,size/2-10);ctx.lineTo(size/2,size/2+10);ctx.stroke()}
  ctx.restore();ctx.strokeStyle='#4266ef';ctx.lineWidth=3;ctx.beginPath();ctx.arc(size/2,size/2,size/2-2,0,Math.PI*2);ctx.stroke();
 }
 for(const name of ['onpointerdown','onpointermove']){const prior=vp[name];vp[name]=function(e){prior?.call(this,e);paint()}}
 for(const name of ['onpointerup','onpointercancel']){const prior=vp[name];vp[name]=function(e){prior?.call(this,e);hide()}}
 document.addEventListener('point-nudged',()=>{clearTimeout(nudgeTimer);paint(activePoint);nudgeTimer=setTimeout(hide,900)});vp.addEventListener('lostpointercapture',hide);window.addEventListener('blur',hide);$('editor').addEventListener('close',hide);$('layoutTab').addEventListener('click',hide);
}
