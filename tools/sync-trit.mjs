// Offline check by default. To import an updated core, pass a clean R-Trit checkout.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const manifest='vlang/lock.json';
const list=['src/trit.R','vlang/kernels.v','vlang/bridge.c','vlang/build.sh','vlang/abi.json'];
const read=file=>readFileSync(resolve(root,file),'utf8').replaceAll('\r\n','\n');
const hash=s=>createHash('sha256').update(s).digest('hex');
const hashes=()=>Object.fromEntries(list.map(file=>[file,hash(read(file))]));
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url) && process.argv[2]){
  const repo=resolve(process.argv[2]);
  const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'});
  const revision=git('rev-parse','HEAD').trim();
  mkdirSync(resolve(root,'vlang'),{recursive:true});
  for(const file of list){
    let s=git('show','HEAD:r-trit/'+(file==='src/trit.R'?'core.R':file));
    if(file==='src/trit.R'){
      assert(s.includes('# END SHARED R-TRIT\n'));
      s=s.split('# END SHARED R-TRIT\n')[0];
    }
    writeFileSync(resolve(root,file),s);
  }
  writeFileSync(resolve(root,manifest),JSON.stringify({repo:'xulytiengviet/R-Trit',revision,files:hashes()},null,2)+'\n');
}
const lock=JSON.parse(read(manifest));
assert.match(lock.revision,/^[a-f0-9]{40}$/);
assert.deepEqual(hashes(),lock.files);
const abi=JSON.parse(read('vlang/abi.json'));
assert.equal(abi.schema,'r-trit.vlang/1');
assert.equal(abi.converter_sha256,hash(read('vendor/cvnss-converter.js')));
console.log('R-Trit',lock.revision,'·',abi.schema);
