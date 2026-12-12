// Build an offline, read-only payload. Never depend on a locally installed R or Node at run time.
import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync,cpSync,readdirSync,statSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import assert from 'node:assert/strict';
import {authenticate,verifyWeb} from '../web/verify.mjs';
import {version} from '../src/catalog.mjs';
import {samples} from '../web/samples.mjs';
const [arch,sdk,webR,dest]=process.argv.slice(2);
assert.ok(['x86','x64'].includes(arch)&&dest);
const out=resolve(dest,'V-'+arch),site=join(out,'site');
const sha=path=>createHash('sha256').update(read(path)).digest('hex');
const get=path=>read(path);
const {manifest}=await authenticate(get);
await verifyWeb(manifest,()=>{},get);
assert.equal(manifest.version,version);
assert.equal(JSON.parse(read(join(webR,'package.json'))).version,'0.6.0');
function copy(src,dst){
  mkdirSync(dirname(dst),{recursive:true});
  copyFileSync(src,dst);
}
for(const p of [...manifest.web,'release/manifest.json','release/SHA256SUMS','release/signature.b64',
  ...samples.map(s=>'examples/100/'+s.file)]){
  if(manifest.files[p])assert.equal(sha(p),manifest.files[p],p);
  copy(p,join(site,p));
}
for(const p of ['R.js','R.wasm','webr-worker.js','libRblas.so','libRlapack.so','vfs']){
  cpSync(join(webR,'dist',p),join(site,'runtime',p),{recursive:true});
}
const browser=join(dirname(webR),'webr-browser.mjs');
assert.equal(sha(browser),'4c04d3240de6cd3e7f59e081756168faa8566f8a8b97251400770939815c344a');
copy(browser,join(site,'runtime','webr.mjs'));
for(const lib of ['Core','WinForms']){
  const name='Microsoft.Web.WebView2.'+lib+'.dll';
  copy(join(sdk,'lib/net462',name),join(out,name));
}
copy(join(sdk,'runtimes','win-'+arch,'native/WebView2Loader.dll'),join(out,'WebView2Loader.dll'));
for(const p of ['LICENSE.txt','NOTICE.txt'])copy(join(sdk,p),join(out,'licenses','WebView2-'+p));
for(const p of ['LICENSE','vendor/LICENSE-CVNSS.txt'])copy(p,join(out,'licenses',p.split('/').pop()));
copy(join(webR,'LICENSE.md'),join(out,'licenses','WebR.md'));
for(const p of ['V.exe.config','HUONG-DAN.txt'])copy('windows/'+p,join(out,p));

const files=[];
function collect(path=''){
  for(const f of readdirSync(join(out,path))){
    const key=path+f;
    if(statSync(join(out,key)).isDirectory())collect(key+'/');
    else if(key!=='V.exe'&&key!=='files.sha256')files.push(key);
  }
}
collect();
const list=join(out,'files.sha256');
write(list,files.sort().map(p=>sha(join(out,p))+'  '+p+'\n').join(''));
write(join(dest,'Build-'+arch+'.cs'),'internal static class Build {public const string Arch="'+arch+'", Version="'+version+'", Checksum="'+sha(list)+'";}\n');
console.log(arch,version,files.length,'files',sha(list));
