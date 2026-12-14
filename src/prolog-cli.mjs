import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {openProlog} from './swipl.mjs';
import {options} from './logic.mjs';
import {read,runtimeFor} from './node.mjs';
import {evaluate,quote} from './compiler.mjs';

const maxBytes=5*1024*1024;
const utf8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
async function rFrame(line,pl,settings){
  if(line.length>maxBytes)throw Error('E_LIMIT');
  const values=line.split(',').map(s=>{
    if(!/^\+[a-f0-9]*$/.test(s)||s.length%2!==1)throw Error('E_FRAME');
    return utf8.decode(Buffer.from(s.slice(1),'hex'));
  });
  const output=await pl.decode(values,settings);
  return output.map(s=>'+'+Buffer.from(s).toString('hex')).join(',');
}

// Bound partial lines as well as complete requests, even without a newline.
async function* lines(stream){
  let buf='';
  stream.setEncoding('utf8');
  for await(const chunk of stream){
    buf+=chunk;
    let end;
    while((end=buf.indexOf('\n'))>=0){
      if(end>maxBytes)throw Error('E_LIMIT');
      yield buf.slice(0,end).replace(/\r$/,'');
      buf=buf.slice(end+1);
    }
    if(buf.length>maxBytes)throw Error('E_LIMIT');
  }
  if(buf)yield buf;
}

export async function serveLogic(args){
  const isR=args[0]==='--r'&&args.length===2;
  if(!isR&&args.length)throw Error('Dùng node bin/v.mjs logic < cau.ndjson');
  const pl=openProlog();
  try {
    for await(const line of lines(process.stdin)){
      let result;
      if(isR)result=await rFrame(line,pl,options({mode:args[1]}));
      else {
        try {result=JSON.stringify(await pl.analyze(JSON.parse(line)))}
        catch(e){
          const error=e instanceof SyntaxError?'E_JSON':e.message;
          result=JSON.stringify({error});
        }
      }
      if(!process.stdout.write(result+'\n'))await once(process.stdout,'drain');
    }
  } finally {pl.close()}
}

// Keep stdout exclusively for V. The random tag identifies control records
// among R diagnostics. Never feed text from these records to an interpreter.
async function runR(r,tag,pl,settings,deadline){
  const dir=mkdtempSync(join(tmpdir(),'ngonnguv-'));
  const script=join(dir,'logic.R');
  let child,timer;
  try {
    writeFileSync(script,r,{mode:0o600});
    child=spawn(process.env.RSCRIPT||'Rscript',[
      '--vanilla','-e','source(commandArgs(TRUE)[1], encoding="UTF-8", keep.source=FALSE, echo=FALSE)',script
    ],{windowsHide:true,env:{...process.env,OPENBLAS_NUM_THREADS:'1',OMP_NUM_THREADS:'1'}});
    const done=new Promise((resolve,reject)=>{
      child.once('error',()=>reject(Error('Cần Rscript trong PATH hoặc đặt RSCRIPT')));
      child.once('close',resolve);
      child.stdin.once('error',()=>reject(Error('E_PROLOG · Mất kết nối R')));
      timer=setTimeout(()=>reject(Error('Quá thời gian chạy')),Math.max(1,deadline-Date.now()));
    });
    let out='',warn='';
    const collect=(async()=>{
      child.stdout.setEncoding('utf8');
      for await(const chunk of child.stdout){
        out+=chunk;
        if(out.length>4*1024*1024)throw Error('E_LIMIT');
      }
    })();
    const respond=(async()=>{
      for await(const line of lines(child.stderr)){
        if(line.startsWith(tag)){
          const response=await rFrame(line.slice(tag.length),pl,settings);
          child.stdin.write(response+'\n');
        } else {
          warn+=line+'\n';
          if(warn.length>4*1024*1024)throw Error('E_LIMIT');
        }
      }
    })();
    const [code]=await Promise.all([done,collect,respond]);
    if(code!==0)throw Error((warn||'Rscript').trim());
    return {out:out.replaceAll('\r\n','\n'),warn};
  } finally {
    clearTimeout(timer);
    if(child&&child.exitCode===null)child.kill();
    rmSync(dir,{recursive:true,force:true});
  }
}

export async function withProlog(text,config,vlang,mode){
  const settings=options({mode});
  const tag='VPL'+randomBytes(16).toString('hex')+'!';
  const runtime=runtimeFor(vlang)+'\n'+read(new URL('./prolog.R',import.meta.url))+
    '\nv_decode <- .v_live('+quote(tag)+')\n';
  const pl=openProlog(),deadline=Date.now()+20000;
  try {
    // Fail closed on a missing backend, even if no branch calls giải_mã.
    await pl.decode([],settings);
    return await evaluate(text,{...config,runtime,liveDecode:true},r=>runR(r,tag,pl,settings,deadline));
  } finally {pl.close()}
}
