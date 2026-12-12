import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {resolve} from 'node:path';
import {root} from './node.mjs';
import {id} from './catalog.mjs';

// Each child has its own R process, temporary directory and deadline.
export async function batch(count,files,options) {
  if(!/^[1-4]$/.test(count)||!files.length||files.length>100||files.includes('-'))
    throw Error('Cần 1 đến 4 tiến trình và 1 đến 100 tệp mã');
  const run=promisify(execFile);
  const cli=resolve(root,'bin/v.mjs');
  // Bound both memory and concurrency by emitting one group at a time.
  for(let i=0;i<files.length;i+=Number(count)) {
    const chunk=files.slice(i,i+Number(count));
    const group=await Promise.allSettled(chunk.map(f=>
      run(process.execPath,[cli,...options,id('chạy'),resolve(f)],
        {windowsHide:true,maxBuffer:4*1024*1024,encoding:'utf8'})));
    for(const [j,res] of group.entries()){
      if(res.status==='rejected') {
        process.stderr.write(chunk[j]+' · '+(res.reason.stderr||res.reason.message)+'\n');
        process.exitCode=1;
      } else {
        process.stdout.write(res.value.stdout);
        if(res.value.stderr)process.stderr.write(res.value.stderr);
      }
    }
  }
}
