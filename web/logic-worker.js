// The bundle embeds both WASM and data. Verify the exact bytes before use.
// Keep WebR and Prolog off each other's startup path and main thread.
const bundle='swipl-bundle.js';
const url=new URL(location.href).searchParams.has('local')?'../runtime/'+bundle:
  'https://cdn.jsdelivr.net/npm/swipl-wasm@8.3.1/dist/swipl/'+bundle;
const integrity='sha384-9sPaD82VRqy63Ylh4b1hJ73aAv1WZ4mh0aJEC2MKyRy7rAze2pT3kxBbZWkT7mEc';
async function start(){
  const [js,source,api]=await Promise.all([
    fetch(url,{integrity,credentials:'omit'}),
    fetch('../prolog/core.pl'),import('../src/logic.mjs')
  ]);
  if(!js.ok||!source.ok)throw Error('Tải SWI-Prolog hoặc tệp luật thất bại');
  const blob=URL.createObjectURL(new Blob([await js.arrayBuffer()],{type:'text/javascript'}));
  try {importScripts(blob)} finally {URL.revokeObjectURL(blob)}
  const pl=await self.SWIPL({arguments:['-q']});
  pl.FS.writeFile('/core.pl',await source.text());
  const run=(query,args={})=>{
    const answer=pl.prolog.query(query,args).once();
    if(!answer.success)throw Error('Không có lời giải từ SWI-Prolog');
    return answer;
  };
  run("consult('/core.pl')");
  // Bind a Prolog dict, never concatenate user text into a query.
  return input=>api.analyze(input,Input=>run('cvnss:resolve(Input,Result)',{Input}).Result);
}
let session;
self.onmessage=async({data})=>{
  try {
    session??=start();
    const analyze=await session;
    self.postMessage(await analyze(data));
  } catch(e){self.postMessage({error:e.message})}
};
