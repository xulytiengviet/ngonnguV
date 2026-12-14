// RSA-PSS over the exact bytes of the release manifest. No private key is written.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash,createPublicKey,generateKeyPairSync,sign,verify,constants} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(join(root,p));
const put=(p,t)=>writeFileSync(join(root,p),t);
const version=JSON.parse(read('package.json')).version;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const readKey='release/public.pem',manifest='release/manifest.json';
const signature='release/signature.b64',sums='release/SHA256SUMS';
const excluded=new Set([manifest,signature,sums]);
const settings={padding:constants.RSA_PKCS1_PSS_PADDING,saltLength:32};
const releasePaths=()=>execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0')
  .filter(p=>p&&!excluded.has(p)).sort();
const web=p=>['index.html','suy-luan.html','web/logic-worker.js','prolog/core.pl','windows.html','dac-ta.html','kiem-chung.html','examples/spec/may.v',readKey,'vendor/cvnss-converter.js'].includes(p) ||
   (/^(web|src)\/.*\.(mjs|R|css|svg)$/.test(p)&&!['src/node.mjs','src/swipl.mjs','src/prolog-cli.mjs','src/prolog.R','src/lsp.mjs','src/project.mjs','src/cli-tools.mjs','web/legacy.mjs'].includes(p));
function digest(p){
  assert.match(p,/^[a-zA-Z0-9_.\/-]+$/);
  assert.ok(!p.startsWith('/')&&!p.split('/').includes('..'));
  const b=read(p);
  return hash(p.endsWith('.cmd')?b.toString().replaceAll('\r\n','\n'):b);
}
function checksums(){
  return [manifest,readKey,signature].map(p=>hash(read(p))+'  '+p+'\n').join('');
}
const spki=key=>hash(key.export({type:'spki',format:'der'}));
if(process.argv.includes('--sign-once')){
  mkdirSync(join(root,'release'),{recursive:true});
  const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:3072,publicExponent:65537});
  put(readKey,publicKey.export({type:'spki',format:'pem'}));
  put('web/key.mjs',"// Release-specific public SPKI digest. See docs/KIEM-TOAN.md.\nexport const keyId='"+spki(publicKey)+"';\n");
  const paths=[...new Set([...releasePaths(),readKey,'web/key.mjs'])].sort();
  const inventory={format:1,version,algorithm:'RSA-PSS-SHA256',saltLength:32,spki:spki(publicKey),
    files:Object.fromEntries(paths.map(p=>[p,digest(p)])),web:paths.filter(web)};
  put(manifest,JSON.stringify(inventory,null,2)+'\n');
  const signed=sign('sha256',read(manifest),{...settings,key:privateKey});
  put(signature,signed.toString('base64')+'\n');
  put(sums,checksums());
}
if(!process.argv.includes('--check')&&!process.argv.includes('--sign-once')) throw Error('Dùng --check hoặc --sign-once');
const key=createPublicKey(read(readKey)), signed=Buffer.from(read(signature).toString().trim(),'base64');
assert.equal(key.asymmetricKeyDetails.modulusLength,3072);
const raw=read(manifest);
const valid=bytes=>verify('sha256',bytes,{key,...settings},signed);
assert.ok(valid(raw),'Sai chữ ký RSA-PSS');
const changed=Buffer.from(raw);changed[0]^=1;
assert.ok(!valid(changed),'Phải từ chối cả thay đổi một bit');
assert.equal(read(sums).toString(),checksums());
const m=JSON.parse(raw),names=Object.keys(m.files);
assert.equal(m.format,1);assert.equal(m.version,version);
assert.equal(m.algorithm,'RSA-PSS-SHA256');assert.equal(m.saltLength,32);
assert.equal(m.spki,spki(key));assert.ok(read('web/key.mjs').toString().includes(m.spki));
assert.deepEqual(m.web,names.filter(web));
if(existsSync(join(root,'.git'))&&!process.argv.includes('--sign-once')) assert.deepEqual(names,releasePaths());
for(const name of names) assert.equal(digest(name),m.files[name],name);
console.log(version,'· RSA-PSS/SHA-256 ·',names.length,'tệp ·',m.web.length,'tệp web');
console.log('SHA-256',hash(raw));console.log('SPKI',m.spki);
