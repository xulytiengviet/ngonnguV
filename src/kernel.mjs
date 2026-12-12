// Table specialization. The exact same Vlang module runs in Node and the browser.
import { binary } from './base27.wasm.mjs';
const bytes=Uint8Array.from(atob(binary),ch=>ch.charCodeAt(0));
const raw=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
export const kernel=Object.freeze(Object.fromEntries(['digit','symbol','trit','restore','crt'].map(name=>[name,raw['main.'+name]])));
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const alphabet=range(27,d=>String.fromCharCode(kernel.symbol(d))).join('');
const trits=range(27,d=>range(3,j=>kernel.trit(d,j)));
const residues=range(108,i=>kernel.crt(Math.floor(i/27),i%27));
if(alphabet!=='abcdefghijklmnopqrstuvwxyz ' ||
   trits.some((t,d)=>kernel.digit(alphabet.charCodeAt(d))!==d || kernel.restore(...t)!==d) ||
   residues.some((n,i)=>n%4!==Math.floor(i/27)||n%27!==i%27)) throw Error('Vlang · Base27');
export const tables=[
  'v_alphabet <- strsplit("'+alphabet+'","",fixed=TRUE)[[1L]]',
  'v_digits <- matrix(c('+trits.flat().join(',')+'),27,3,byrow=TRUE)',
  'v_pair <- matrix(c('+residues.join(',')+'),4,27,byrow=TRUE)'
].join('\n');
