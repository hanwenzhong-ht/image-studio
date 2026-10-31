const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('dist/workbench.js','utf8'),start=src.indexOf('const legacyOpen=openEditor;'),end=src.indexOf('\n',start);
const editor={hidden:true},main={hidden:false},item={id:'target',name:'Document'};let opened=false;
const sandbox={editor,main,jobActive:false,stashEditor(){},renderAssets(){},$:()=>({}),openEditor(a){assert.equal(editor.hidden,false,'Editor must be visible before measuring canvas');assert.equal(main.hidden,true);assert.equal(a,item);opened=true}};
vm.createContext(sandbox);vm.runInContext(src.slice(start,end),sandbox);sandbox.openEditor(item);assert(opened);assert.equal(sandbox.activeId,item.id);assert.equal(sandbox.workspaceMode,'edit');console.log('PASS layout-to-editor navigation reveals canvas before initialization');
