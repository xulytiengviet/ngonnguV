// Sign the hashes of the actual installers, portable archives and audit reports.
import {constants,createHash,generateKeyPairSync,sign,verify} from 'node:crypto';
import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv[2];
const names=readdirSync(dir).sort();
assert.ok(names.every(p=>/^[a-zA-Z0-9_.-]+$/.test(p)));
for(const a of ['x86','x64']){
  for(const end of ['Setup.exe','Portable.zip'])assert.ok(names.includes('NgonNguV-0.4.1-win-'+a+'-'+end));
  const r=JSON.parse(read(join(dir,'audit-'+a+'.json')));
  assert.ok(r.ok&&r.passed===100&&r.arch===a);
}
assert.match(read(join(dir,'ClamAV.txt'),'utf8'),/Infected files: 0/);
const sha=b=>createHash('sha256').update(b).digest('hex');
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:3072});
const pem=publicKey.export({format:'pem',type:'spki'});
write(join(dir,'windows-public.pem'),pem);
names.push('windows-public.pem');
const list=Buffer.from(names.map(n=>sha(read(join(dir,n)))+'  '+n+'\n').join(''));
const options={padding:constants.RSA_PKCS1_PSS_PADDING,saltLength:32};
const sig=sign('sha256',list,{...options,key:privateKey});
assert.ok(verify('sha256',list,{...options,key:publicKey},sig));
write(join(dir,'SHA256SUMS'),list);
write(join(dir,'SHA256SUMS.sig'),sig);
console.log(list.toString(),'SHA256SUMS',sha(list));
