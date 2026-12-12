import {runtimeFiles,webRVersion} from '../src/platform.mjs';
export const desktop=globalThis.location?.hostname==='ngonnguv.example';
export const local=desktop||new URLSearchParams(globalThis.location?.search).has('local');
// Only load WebR after a run request. Closing the worker cancels that session.
let generation=0,cache;
const workers=new Map();
function closeSlot(slot){
  const worker=workers.get(slot);
  workers.delete(slot);
  worker?.close();
}
export function stopR() {
  generation++;
  for(const slot of workers.keys()) closeSlot(slot);
}
export function runtime() {
  if(!cache) cache=Promise.all(runtimeFiles.map(async f=>{
    const res=await fetch(new URL('../src/'+f, import.meta.url));
    if(!res.ok) throw Error(f);
    return res.text();
  })).then(files=>files.join('\n')).catch(e=>{cache=null;throw e});
  return cache;
}
export async function runR(r,ready,slot=0) {
  const ticket=generation;
  let worker=workers.get(slot);
  if(!worker) {
    const baseUrl=local?
      new URL('../runtime/',import.meta.url).href:'https://webr.r-wasm.org/v'+webRVersion+'/';
    const {WebR,ChannelType}=await import(baseUrl+'webr.mjs');
    if(generation!==ticket) return;
    worker=new WebR({baseUrl,channelType:ChannelType.PostMessage});
    workers.set(slot,worker);
    try { await worker.init(); }
    catch(e) { if(generation===ticket) closeSlot(slot); throw e; }
  }
  if(generation!==ticket) return;
  ready();
  // One result per run. Reserve the first line for the optional PCM buffer.
  const command='local({\n'+
    'pcm <- ""\n'+
    'old <- options(width=85, warn=1, V.audio=function(rate,x) { pcm <<- paste(c(rate,x),collapse=",") })\n'+
    'on.exit(options(old))\n'+
    'lines <- utils::capture.output({\n'+r+'\n})\n'+
    'paste0(pcm,"\\n",paste(lines,collapse="\\n"))\n})';
  const response=await worker.evalRString(command);
  const end=response.indexOf('\n');
  return {text:response.slice(end+1),wav:end>0?wave(response.slice(0,end).split(',').map(Number)):null};
}

// WebR owns one dedicated worker per slot. Keep at most the first worker warm.
// A job and its retries stay on one worker and have separate local R environments.
export async function orderedBatch(rows,job,onProgress=()=>{}) {
  if(!Array.isArray(rows)||rows.length<1||rows.length>32) throw RangeError('E_BATCH');
  const epoch=generation, output=new Array(rows.length);
  let completed=0, failed=false;
  async function lane(slot){
    for(let i=slot;i<rows.length && !failed;i+=2) {
      if(epoch!==generation) throw Error('E_CANCEL');
      const item=await job(rows[i],slot,i);
      if(epoch!==generation) throw Error('E_CANCEL');
      output[i]=item;
      onProgress(++completed,rows.length);
    }
  }
  try {
    await Promise.all([lane(0),lane(1)]);
    return output;
  } catch(e) {
    failed=true;
    if(epoch===generation) stopR();
    throw e;
  } finally {
    if(epoch===generation) closeSlot(1);
  }
}

// RIFF/WAVE PCM, one channel, signed 16-bit samples in little-endian order.
export function wave([rate,...samples]) {
  const size=2*samples.length, data=new DataView(new ArrayBuffer(44+size));
  const short=(i,x)=>data.setInt16(i,x,true);
  const long=(i,x)=>data.setUint32(i,x,true);
  const tag=(i,s)=>[...s].forEach((ch,n)=>data.setUint8(i+n,ch.charCodeAt(0)));
  tag(0,'RIFF'); long(4,36+size); tag(8,'WAVEfmt '); long(16,16);
  short(20,1); short(22,1); long(24,rate); long(28,rate*2); short(32,2); short(34,16);
  tag(36,'data'); long(40,size);
  samples.forEach((value,i)=>short(44+i*2,value));
  return new Blob([data.buffer],{type:'audio/wav'});
}
