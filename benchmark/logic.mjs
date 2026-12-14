// Run from the project root. Standard output is a self-contained JSON result.
// Every run checks equality before accepting its time. No network or external data.
import {performance} from 'node:perf_hooks';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {cpus} from 'node:os';
import assert from 'node:assert/strict';
import {prepare} from '../src/logic.mjs';
import {openProlog} from '../src/swipl.mjs';
import {hash,read} from '../src/node.mjs';
import {cv,version} from '../src/catalog.mjs';
import {withProlog} from '../src/prolog-cli.mjs';

const corpus=[
  ['toiy ses hocr xuv lij tizb vidf','tôi sẽ học xử lý tiếng việt'],
  ['nusx mis','nước mỹ'],
  ['tizb vidf','tiếng việt'],
  ['mis thadf','mĩ thuật']
];
const many=Array.from({length:256},(_,i)=>corpus[i%corpus.length]);
const inputs=many.map(x=>x[0]),expected=many.map(x=>x[1]);
const standard=inputs.map(x=>cv.fromCvss(x).cqn);
const meta=prepare(inputs);
const native=existsSync('vlang/rtrit.so');
const tool=(file,...args)=>execFileSync(file,args,{encoding:'utf8'}).trim().split('\n')[0];
const out={version,converter:cv.VERSION,node:process.version,platform:process.platform,arch:process.arch,
  cpu:cpus()[0].model,prolog:tool(process.env.SWIPL||'swipl','--version'),
  R:tool(process.env.RSCRIPT||'Rscript','--version'),v:native?tool('v','version'):null,
  corpus,records:inputs.length,tokens:meta.tokens,domains:meta.facts.lex.length,
  windows:meta.facts.windows.length,unit:'ms',measurements:{}};
async function compare(cases,runs=11){
  for(const [name] of cases)out.measurements[name]={samples:[]};
  for(let i=-1;i<runs;i++){
    for(const [name,fn,reference] of (i%2?[...cases].reverse():cases)){
      const t=performance.now();
      const value=await fn();
      const elapsed=performance.now()-t;
      assert.deepEqual(value,reference,name);
      if(i>=0)out.measurements[name].samples.push(+elapsed.toFixed(4));
    }
  }
  for(const [name,,ref] of cases){
    const rec=out.measurements[name],s=[...rec.samples].sort((a,b)=>a-b);
    rec.median=s[(runs-1)/2];
    rec.sha256=hash(JSON.stringify(ref));
  }
}
const warm=openProlog();
try{
  await warm.decode([inputs[0]]);
  await compare([
    ['cold_one',async()=>{
      const pl=openProlog();
      try{return await pl.decode([inputs[0]])}finally{pl.close()}
    },[expected[0]]],
    ['warm_one',()=>warm.decode([inputs[0]]),[expected[0]]]
  ]);
  await compare([
    ['sequential_context',async()=>{
      const results=[];
      for(const x of inputs)results.push(...await warm.decode([x]));
      return results;
    },expected],
    ['batch_context',()=>warm.decode(inputs),expected],
    ['batch_canonical',()=>warm.decode(inputs,{mode:'canonical'}),standard],
    ['converter_canonical',()=>inputs.map(s=>cv.fromCvss(s).cqn),standard],
    ['memo_canonical',()=>{
      const cache=new Map();
      return inputs.map(s=>s.replace(/[\p{L}\p{M}]+/gu,w=>{
        if(!cache.has(w))cache.set(w,cv.inspectWord(w).selected);
        return cache.get(w);
      }));
    },standard]
  ]);
  // A stress fixture with one occurrence per code, not a natural corpus.
  const vendor=read('vendor/cvnss-converter.js');
  const vals=name=>JSON.parse(vendor.split('const '+name+' = Object.freeze(')[1].split(');')[0]);
  const distinct=[...new Set(['BASE_ROWS','PATCH_54','PATCH_56'].flatMap(name=>vals(name).map(r=>'l'+r.at(-1))))];
  const refs=distinct.map(s=>cv.inspectWord(s).selected);
  const prepared=prepare(distinct);
  out.distinct={count:distinct.length,windows:prepared.facts.windows.length};
  await compare([
    ['distinct_sequential_context',async()=>{
      const results=[];
      for(const x of distinct)results.push(...await warm.decode([x]));
      return results;
    },refs],
    ['distinct_batch_context',()=>warm.decode(distinct),refs],
    ['distinct_converter_canonical',()=>distinct.map(x=>cv.fromCvss(x).cqn),refs]
  ]);
} finally {warm.close()}

const code=read('examples/logic/phan-tich.vqn');
const compute=async flag=>{
  const {result}=await withProlog(code,{cqn:true},flag,'context');
  assert.equal(result.warn,'');
  const suffix=flag?'R+Vlang\n':'R\n';
  assert.ok(result.out.endsWith('dugj\n'+suffix));
  return result.out.slice(0,-suffix.length);
};
const reference=await compute(false);
const comparison=[['program_R',()=>compute(false),reference]];
if(native)comparison.push(['program_R_Vlang',()=>compute(true),reference]);
await compare(comparison,7);
console.log(JSON.stringify(out,null,2));
