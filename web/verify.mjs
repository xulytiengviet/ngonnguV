import {keyId} from './key.mjs';
import {version} from '../src/catalog.mjs';
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),
  part=>part.toString(16).padStart(2,'0')).join('');
async function file(path){
  if(!/^[a-zA-Z0-9_./-]+$/.test(path)||path.startsWith('/')||path.includes('..'))throw Error('E_PATH');
  const res=await fetch(new URL('../'+path,import.meta.url),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error(path);
  return new Uint8Array(await res.arrayBuffer());
}
export async function authenticate(get=file){
  const [raw,pem,sig,sums]=await Promise.all(['manifest.json','public.pem','signature.b64','SHA256SUMS'].map(p=>get('release/'+p)));
  const der=bytes(decode(pem).replace(/-----[^-]+-----|\s/g,''));
  if(await sha(der)!==keyId) throw Error('E_KEY');
  const key=await crypto.subtle.importKey('spki',der,{name:'RSA-PSS',hash:'SHA-256'},false,['verify']);
  if(key.algorithm.modulusLength!==3072 || !await crypto.subtle.verify({name:'RSA-PSS',saltLength:32},key,bytes(decode(sig).trim()),raw))throw Error('E_SIGNATURE');
  const digest=await sha(raw);
  const m=JSON.parse(decode(raw));
  if(m.format!==1||m.spki!==keyId||m.version!==version||m.algorithm!=='RSA-PSS-SHA256'||m.saltLength!==32 ||
    m.files['release/public.pem']!==await sha(pem) || !m.web.includes('index.html') || !m.web.includes('web/app.mjs'))throw Error('E_VERSION');
  const expected=digest+'  release/manifest.json\n'+await sha(pem)+'  release/public.pem\n'+await sha(sig)+'  release/signature.b64\n';
  if(decode(sums)!==expected)throw Error('E_DIGEST');
  return {digest,manifest:m};
}
export async function verifyWeb(m,progress=()=>{},get=file){
  let next=0,count=0;
  async function lane(){
    while(next<m.web.length){
      const path=m.web[next++];
      const actual=await sha(await get(path));
      if(m.files[path]!==actual)throw Error(path);
      progress(++count,m.web.length);
    }
  }
  await Promise.all(Array.from({length:4},lane));
  return count;
}
