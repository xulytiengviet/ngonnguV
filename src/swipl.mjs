// One trusted entry point, JSON data only. Requests are serialized so that
// failure or timeout cannot attach a late response to another job.
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {analyze,prepare} from './logic.mjs';

const server=fileURLToPath(new URL('../prolog/server.pl',import.meta.url));
export function openProlog({binary=process.env.SWIPL||'swipl',timeout=15000}={}) {
  const child=spawn(binary,['-q','-f','none','-s',server],{stdio:'pipe',windowsHide:true});
  let pending,closed,diagnostics='',chain=Promise.resolve();
  function stop(error) {
    if(closed)return;
    closed=error;
    if(pending){clearTimeout(pending.timer);pending.reject(error);pending=null}
    child.stdin.destroy();
    child.kill();
  }
  child.once('error',()=>stop(Error('E_PROLOG · Cần SWI-Prolog trong PATH hoặc đặt SWIPL')));
  child.stdin.on('error',()=>stop(Error('E_PROLOG · Mất kết nối SWI-Prolog')));
  child.stderr.setEncoding('utf8').on('data',s=>{diagnostics=(diagnostics+s).slice(-512)});
  child.once('close',()=>stop(Error('E_PROLOG · SWI-Prolog dừng. '+diagnostics.trim())));
  createInterface({input:child.stdout,crlfDelay:Infinity}).on('line',line=>{
    try {
      const {decisions}=JSON.parse(line);
      if(!pending||!Array.isArray(decisions))throw Error();
      clearTimeout(pending.timer);
      pending.resolve(decisions);
      pending=null;
    } catch {stop(Error('E_PROLOG · SWI-Prolog trả kết quả không hợp lệ'))}
  });
  function solve(facts){
    const job=chain.then(()=>new Promise((resolve,reject)=>{
      if(closed)return reject(closed);
      const timer=setTimeout(()=>stop(Error('E_PROLOG · Hết thời gian suy luận')),timeout);
      pending={resolve,reject,timer};
      child.stdin.write(JSON.stringify(facts)+'\n');
    }));
    chain=job.catch(()=>{});
    return job;
  }
  return {
    solve,
    analyze:req=>analyze(req,solve),
    async decode(texts,settings){
      const {facts,finish}=prepare(texts,settings);
      return finish(await solve(facts),false);
    },
    close:()=>stop(Error('E_PROLOG · Đã đóng phiên'))
  };
}
