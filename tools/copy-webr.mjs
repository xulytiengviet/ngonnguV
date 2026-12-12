// The npm package calls its browser ESM webr.js and its Node entry webr.mjs.
// This digest is also the published browser module's SHA-256 for WebR 0.6.0.
import {cpSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {webRVersion} from '../src/platform.mjs';
export function copyWebR(pkg,out){
  const meta=JSON.parse(readFileSync(join(pkg,'package.json'),'utf8'));
  if(meta.name!=='webr'||meta.version!==webRVersion)throw Error('Cần webr@'+webRVersion);
  const hash=createHash('sha256').update(readFileSync(join(pkg,'dist/webr.js'))).digest('hex');
  if(hash!=='4c04d3240de6cd3e7f59e081756168faa8566f8a8b97251400770939815c344a')throw Error('WebR SHA-256');
  for(const f of ['webr.js','webr-worker.js','R.js','R.wasm','libRblas.so','libRlapack.so','vfs'])
    cpSync(join(pkg,'dist',f),join(out,f==='webr.js'?'webr.mjs':f),{recursive:true});
}
