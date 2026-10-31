const vm=require('vm'),fs=require('fs'),assert=require('assert'),ctx=vm.createContext({});vm.runInContext(fs.readFileSync('dist/geometry.js','utf8')+fs.readFileSync('dist/detection.js','utf8'),ctx);
const w=270,h=360,g=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)g[y*w+x]=x>=44&&x<=238&&y>=108&&y<=245?220:70;
assert(ctx.assessDocumentQuad(g,w,h,[{x:44,y:108},{x:238,y:108},{x:238,y:245},{x:44,y:245}]).ok);
assert(!ctx.assessDocumentQuad(g,w,h,[{x:44,y:108},{x:238,y:108},{x:216,y:310},{x:132,y:359}]).ok,'Reject reflection-shaped polygon extending into desk');
assert(!ctx.assessDocumentQuad(new Float32Array(w*h).fill(100),w,h,[{x:44,y:108},{x:238,y:108},{x:238,y:245},{x:44,y:245}]).ok,'Reject unsupported boundaries');
console.log('PASS valid document accepted; reflection polygon and unsupported edges rejected');
