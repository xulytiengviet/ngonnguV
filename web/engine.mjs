// Only load WebR after a run request. Closing the worker cancels that session.
let worker=null, generation=0, cache;
export function stopR() {
  generation++;
  worker?.close();
  worker=null;
}
export function runtime() {
  if(!cache) cache=Promise.all(['trit.R','runtime.R','study.R'].map(async f=>{
    const res=await fetch(new URL('../src/'+f, import.meta.url));
    if(!res.ok) throw Error(f);
    return res.text();
  })).then(files=>files.join('\n')).catch(e=>{cache=null;throw e});
  return cache;
}
export async function runR(r,ready) {
  const ticket=++generation;
  if(!worker) {
    const baseUrl=new URLSearchParams(location.search).has('local')?
      new URL('../runtime/',import.meta.url).href:'https://webr.r-wasm.org/v0.6.0/';
    const {WebR,ChannelType}=await import(baseUrl+'webr.mjs');
    if(generation!==ticket) return;
    worker=new WebR({baseUrl,channelType:ChannelType.PostMessage});
    try { await worker.init(); }
    catch(e) { if(generation===ticket) stopR(); throw e; }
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
