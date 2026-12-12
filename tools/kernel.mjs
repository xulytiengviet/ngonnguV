// Build with the official Vlang 0.5.1 toolchain. No compiler is needed on the client.
import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const dir=mkdtempSync(join(tmpdir(),'v-base27-'));
const root=fileURLToPath(new URL('../',import.meta.url));
const sha=b=>createHash('sha256').update(b).digest('hex');
const file=join(dir,'base27.wasm');
try {
  const v=process.env.VLANG||'v';
  const version=spawnSync(v,['version'],{encoding:'utf8'}).stdout?.trim();
  if(!/^V 0\.5\.1\b/.test(version)) throw Error('VLANG · V 0.5.1');
  const src=join(root,'native/base27.v');
  const p=spawnSync(v,['-b','wasm','-no-builtin','-o',file,src],{stdio:'inherit'});
  if(p.status!==0) throw Error('Vlang → Wasm');
  const bytes=readFileSync(file);
  if(WebAssembly.Module.imports(new WebAssembly.Module(bytes)).length) throw Error('Wasm imports');
  const js='// Generated from native/base27.v by tools/kernel.mjs · GPL-3.0-or-later\n'+
    "export const compiler='"+version+"';\nexport const sourceHash='"+sha(readFileSync(src))+"';\n"+
    "export const wasmHash='"+sha(bytes)+"';\nexport const binary='"+bytes.toString('base64')+"';\n";
  const target=join(root,'src/base27.wasm.mjs');
  if(process.argv.includes('--check')){
    if(readFileSync(target,'utf8')!==js)throw Error('Wasm khác bản đã công bố');
  }else writeFileSync(target,js);
  console.log(version,bytes.length,sha(bytes));
}finally{rmSync(dir,{recursive:true,force:true})}
