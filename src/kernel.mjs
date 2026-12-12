// Table specialization. The exact same Vlang module runs in Node and the browser.
import { binary } from './base27.wasm.mjs';
const bytes=Uint8Array.from(atob(binary),ch=>ch.charCodeAt(0));
// Same integer domain as native/base27.v. Some Node environments disable
// compilation of Wasm. Never fall back on a broken or invalid binary.
export const portable=Object.freeze({
  digit:c=>c===32?26:c>=97&&c<=122?c-97:-1,
  symbol:d=>d===26?32:d>=0&&d<26?97+d:-1,
  trit:(d,j)=>d<0||d>26||j<0||j>2?-2:Math.floor(d/3**(2-j))%3-1,
  restore:(a,b,c)=>[a,b,c].every(x=>Math.abs(x)<=1)?9*a+3*b+c+13:-1,
  crt:(a,b)=>a<0||a>3||b<0||b>26?-1:(81*a+28*b)%108
});
function load(){
  if(typeof WebAssembly==='undefined')return portable;
  const raw=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  return Object.freeze(Object.fromEntries(Object.keys(portable).map(name=>[name,raw['main.'+name]])));
}
export const kernel=load();
export const backend=kernel===portable?'JS':'Vlang/Wasm';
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
