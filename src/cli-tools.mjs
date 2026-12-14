import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {version} from './catalog.mjs';
import {root,read,runtime} from './node.mjs';
import {backend} from './kernel.mjs';
import {webRVersion,minimumR} from './platform.mjs';
import {compile,quote} from './compiler.mjs';

export function doctor(){
  const check=spawnSync(process.env.RSCRIPT||'Rscript',['--vanilla','-e',
    'cat(as.character(getRversion()));quit(status=as.integer(getRversion()<"'+minimumR+'"))'],
    {encoding:'utf8',timeout:8000,windowsHide:true});
  const swi=spawnSync(process.env.SWIPL||'swipl',['-q','-f','none','-g',
    'use_module(library(http/json)),current_prolog_flag(version_data,swi(A,B,C,_)),format("~d.~d.~d~n",[A,B,C]),halt'],
    {encoding:'utf8',timeout:5000,windowsHide:true});
  const native=process.platform==='linux'&&process.arch==='x64'&&
    ['rtrit.so','libtritv.so'].every(f=>existsSync(join(root,'vlang',f)));
  console.log([
    'V '+version+' · Node '+process.versions.node+' · '+process.platform+'/'+process.arch,
    'check / fmt / lsp / pkg · Node ≥ 20',
    'run / debug · Rscript '+(check.stdout?.trim()||'chưa tìm thấy')+
      (check.status===0?' ✓':' · cần R ≥ '+minimumR+' hoặc đặt RSCRIPT'),
    'Base27 · '+backend+' · WebR '+webRVersion+' chỉ tải trên trình duyệt',
    '--prolog / logic · '+(swi.status===0?'SWI-Prolog '+swi.stdout.trim():'tùy chọn, cần swipl và http/json hoặc đặt SWIPL'),
    '--vlang · '+(native?'đã có hai thư viện, kiểm tra bằng npm run test:native':'tùy chọn, chưa cài')
  ].join('\n'));
  if(check.status!==0||Number(process.versions.node.split('.')[0])<20)process.exitCode=1;
}

export function debug(ast,data){
  const names=new Map();
  JSON.stringify(ast,(_,v)=>{
    if(v?.type==='word'&&v.source)names.set(v.text,v.source);
    return v;
  });
  const vec=a=>names.size?'c('+[...a].map(quote).join(',')+')':'character()';
  const init='v_names <- setNames('+vec(names.values())+', '+vec(names.keys())+')';
  const lib=runtime+'\n'+init+'\n'+read(join(root,'tools/debug.R'));
  const {r}=compile('',{ast,data,runtime:lib,debug:true});
  const dir=mkdtempSync(join(tmpdir(),'v-debug-'));
  try {
    const path=join(dir,'debug.R');
    writeFileSync(path,r,{mode:0o600});
    console.error('step | break N | clear N | continue | locals | print NAME | quit');
    const child=spawnSync(process.env.RSCRIPT||'Rscript',['--vanilla','-e',
      'source(commandArgs(TRUE)[1],encoding="UTF-8",keep.source=FALSE,echo=FALSE)',path],
      {stdio:'inherit',timeout:1800000});
    if(child.error)throw child.error;
    process.exitCode=child.status??1;
  }finally{rmSync(dir,{recursive:true,force:true})}
}
