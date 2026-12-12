import {runtimeFiles} from '../src/platform.mjs';
import { existsSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { compile, quote } from './compiler.mjs';

export const root=dirname(dirname(fileURLToPath(import.meta.url)));
export function read(path) {
  return new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(path));
}
export const hash = bytes=>createHash('sha256').update(bytes).digest('hex');
export const runtime=runtimeFiles.map(f=>read(resolve(root,'src',f))).join('\n');
export function build(source,data='') { return compile(source,{runtime,data}); }

export function execute(r,{timeout=20000}={}) {
  const dir=mkdtempSync(resolve(tmpdir(),'ngonnguv-'));
  try {
    const script=resolve(dir,'v.R');
    writeFileSync(script,r,{mode:0o600});
    const res=spawnSync(process.env.RSCRIPT||'Rscript',[
      '--vanilla','-e','source(commandArgs(TRUE)[1], encoding="UTF-8", keep.source=FALSE, echo=FALSE)',script
    ],{
      timeout,encoding:'utf8',maxBuffer:4*1024*1024,windowsHide:true,
      env:{...process.env,OPENBLAS_NUM_THREADS:'1',OMP_NUM_THREADS:'1'}
    });
    if(res.error?.code==='ENOENT') throw Error('Cần Rscript trong PATH hoặc đặt biến RSCRIPT');
    if(res.error?.code==='ETIMEDOUT') throw Error('Quá thời gian chạy');
    if(res.error) throw res.error;
    if(res.status!==0) throw Error((res.stderr||res.stdout||String(res.signal)).trim());
    return {out:res.stdout.replaceAll('\r\n','\n'),warn:res.stderr};
  } finally { rmSync(dir,{recursive:true,force:true}); }
}

// Only the CLI run command opts in. Exported R and WebR stay portable.
export function runtimeFor(vlang=false) {
  if(!vlang) return runtime;
  if(process.platform!=='linux' || process.arch!=='x64')
    throw Error('Vlang · Cần Linux x86-64. Hãy chạy lại bằng R');
  const dir=resolve(root,'vlang');
  if(!['rtrit.so','libtritv.so'].every(f=>existsSync(resolve(dir,f))))
    throw Error('Vlang · Cần chạy `bash vlang/build.sh`');
  return runtime+'\nrt_use_vlang('+quote(resolve(dir,'rtrit.so'))+')\n';
}
