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
