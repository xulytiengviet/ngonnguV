// Only load WebR after a run request. Closing the worker cancels that session.
let worker=null, generation=0, cache;
export function stopR() {
  generation++;
  worker?.close();
  worker=null;
}
export function runtime() {
  if(!cache) cache=Promise.all(['trit.R','runtime.R'].map(async f=>{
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
  const command='local({options(width=85, warn=1); paste(utils::capture.output({\n'+r+'\n}),collapse="\\n")})';
  return worker.evalRString(command);
}
