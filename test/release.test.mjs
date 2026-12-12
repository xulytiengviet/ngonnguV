import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {authenticate,verifyWeb} from '../web/verify.mjs';
const get=path=>readFileSync(new URL('../'+path,import.meta.url));
const tampered=target=>path=>{
  const bytes=get(path);
  if(path===target) bytes[0]^=1;
  return bytes;
};
test('SHA-256 · Chữ ký RSA-PSS và các tệp chạy trên trang',async()=>{
  const {digest,manifest}=await authenticate(get);
  assert.match(digest,/^[0-9a-f]{64}$/);
  assert.ok(manifest.web.includes('src/base27.wasm.mjs'));
  assert.equal(await verifyWeb(manifest,()=>{},get),manifest.web.length);
});
test('SHA-256 · Phát hiện sửa danh mục, chữ ký và tệp chương trình',async()=>{
  await assert.rejects(authenticate(tampered('release/manifest.json')),/E_SIGNATURE/);
  await assert.rejects(authenticate(tampered('release/SHA256SUMS')),/E_DIGEST/);
  await assert.rejects(authenticate(p=>{
    const data=get(p);
    if(p==='release/signature.b64')data[0]=data[0]===65?66:65;
    return data;
  }),/E_SIGNATURE/);
  const {manifest}=await authenticate(get);
  await assert.rejects(verifyWeb(manifest,()=>{},tampered('src/runtime.R')),/src\/runtime.R/);
});

test('Windows · đối chiếu phiên bản gói, báo cáo và chữ ký trên dữ liệu thử',async t=>{
  const {mkdtempSync,writeFileSync,rmSync,renameSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const {fileURLToPath}=await import('node:url');
  const {spawnSync}=await import('node:child_process');
  const {verify,constants,createHash}=await import('node:crypto');
  const {version}=JSON.parse(get('package.json'));
  const dir=mkdtempSync(join(tmpdir(),'ngonnguv-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const path=name=>join(dir,name);
  const script=fileURLToPath(new URL('../windows/sign.mjs',import.meta.url));
  const sign=()=>spawnSync(process.execPath,[script,dir],{cwd:dir,encoding:'utf8',timeout:30000});
  const audit=(arch,revision)=>writeFileSync(path('audit-'+arch+'.json'),
    JSON.stringify({version:revision,ok:true,passed:100,audio:10,arch}));
  // Synthetic fixture files never leave this isolated test directory.
  for(const arch of ['x86','x64']){
    for(const suffix of ['Setup.exe','Portable.zip'])
      writeFileSync(path('NgonNguV-'+version+'-win-'+arch+'-'+suffix),'test-only '+arch+suffix);
    audit(arch,version);
  }
  writeFileSync(path('ClamAV.txt'),'test-only\nInfected files: 0\n');
  const setup=path('NgonNguV-'+version+'-win-x86-Setup.exe');
  renameSync(setup,path('old.exe'));
  assert.match(sign().stderr,/Thiếu NgonNguV-/);
  renameSync(path('old.exe'),setup);
  audit('x86','0.0.0');
  assert.match(sign().stderr,/Sai phiên bản báo cáo x86/);
  audit('x86',version);
  const result=sign();
  assert.equal(result.status,0,result.stderr);
  const bytes=readFileSync(path('SHA256SUMS'));
  assert.ok(verify('sha256',bytes,{key:readFileSync(path('windows-public.pem')),
    padding:constants.RSA_PKCS1_PSS_PADDING,saltLength:32},readFileSync(path('SHA256SUMS.sig'))));
  for(const line of bytes.toString().trimEnd().split('\n')){
    const [digest,name]=line.split('  ');
    assert.equal(digest,createHash('sha256').update(readFileSync(path(name))).digest('hex'));
  }
});
