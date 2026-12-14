import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {cv} from '../src/catalog.mjs';
import {compile} from '../src/compiler.mjs';
import {prepare} from '../src/logic.mjs';
import {openProlog} from '../src/swipl.mjs';
import {withProlog} from '../src/prolog-cli.mjs';
import {read,root} from '../src/node.mjs';
import {samples} from '../web/samples.mjs';

const binary=process.env.SWIPL||'swipl';
const available=spawnSync(binary,['--version'],{timeout:5000}).status===0;
const required=process.env.npm_lifecycle_event==='test:logic';
const logical=(name,fn)=>test('SWI · '+name,{skip:!available&&!required?'Thiếu swipl':false},fn);
const session=t=>{
  const pl=openProlog();
  t.after(pl.close);
  return pl;
};
const invoke=(args,input='',env={})=>spawnSync(process.execPath,['bin/v.mjs',...args],{
  cwd:root,input,env:{...process.env,...env},encoding:'utf8',timeout:30000
});
const source=read(join(root,'vendor/cvnss-converter.js'));
// Only extract JSON arrays and the explicit policies from the pinned file.
const values=name=>JSON.parse(source.split('const '+name+' = Object.freeze(')[1].split(');')[0]);
const ambiguous=Object.keys(values('CANONICAL_PREFERRED')).map(s=>'l'+s);
const all=[...values('BASE_ROWS'),...values('PATCH_54'),...values('PATCH_56')].map(row=>row.at(-1));

test('CVNSS · giới hạn lô, ký tự, ràng buộc và phản hồi ngoài miền',()=>{
  for(const x of [null,1,'a'.repeat(257),'\0','\ud800'])assert.throws(()=>prepare([x]),/E_LIMIT|E_LOGIC/);
  assert.throws(()=>prepare(['a '.repeat(65537)]),/E_LIMIT/);
  assert.throws(()=>prepare(Array(16385).fill('')),/E_LIMIT/);
  for(const conf of [{mode:'other'},{pairs:[['xử','lý.']]},{pairs:['abc']},{pairs:Array(65).fill(['a','b'])}])
    assert.throws(()=>prepare(['x'],conf),/E_LOGIC/);
  const {finish}=prepare(['ses']);
  assert.throws(()=>finish([]),/E_PROLOG/);
  assert.throws(()=>finish([[9,'unique',[]]]),/E_PROLOG/);
});
test('Thiếu SWI · báo lỗi rõ, không ảnh hưởng lệnh V thông thường',async()=>{
  const argv=['run','examples/project/hello.vqn'],env={SWIPL:join(root,'no-swipl')};
  const ret=invoke(['--prolog',...argv],'',env);
  assert.notEqual(ret.status,0);
  assert.match(ret.stderr,/E_PROLOG/);
  assert.equal(invoke(argv,'',env).status,0);
  assert.notEqual(invoke(['--prolog','check',argv[1]]).status,0);
});

logical('758 dòng gốc, 336 bản vá, 56 chính sách và 5 va chạm',async t=>{
  const pl=session(t);
  assert.equal(all.length,1094);
  const words=all.concat(all.map(w=>'v'+w),ambiguous,ambiguous.map(w=>w.toUpperCase()));
  const got=await pl.decode(words,{mode:'canonical'});
  assert.deepEqual(got,words.map(w=>cv.inspectWord(w).selected));
  const a=await pl.analyze({text:ambiguous.join(', '),mode:'strict'});
  assert.equal(a.words.length,56);
  assert.deepEqual(a.words.filter(x=>x.critical).map(x=>x.code.slice(1)).sort(),['ed','es','od','of','os']);
  for(const w of a.words){
    assert.equal(w.reason,'unresolved');
    assert.equal(w.selected,null);
    assert.deepEqual(w.candidates,cv.inspectWord(w.code).candidates);
    assert.equal(w.candidates.length,2);
  }
});
logical('ngữ cảnh, bằng chứng, chữ hoa, dấu câu và ranh giới',async t=>{
  const pl=session(t);
  const a=await pl.analyze({text:'Toiy ses hocr xuv lij tizb Vidf.'});
  assert.equal(a.output,'Tôi sẽ học xử lý tiếng Việt.');
  assert.equal(a.words[1].critical,true);
  assert.equal(a.words[1].evidence.length,2);
  assert.deepEqual(a.words[4].evidence,[{candidate:'lý',side:'left',word:'xử'}]);
  const batch=['XUV LIJ','xuv\tlij','xuv. lij','xuv\nlij','xuv','lij','qzzt','🪷 ','','Tôi','Tôi'];
  assert.deepEqual(await pl.decode(batch,{mode:'strict'}),
    ['XỬ LÝ','xử\tlý','xử. lij','xử\nlij','xử','lij','qzzt','🪷 ','','Tôi','Tôi']);
  assert.deepEqual(await pl.decode([]),[]);
  const b=await pl.analyze({text:'🌿 xuv lij'});
  assert.equal(b.words[0].start,3);
  assert.equal(b.words[1].end,10);
});
logical('quy tắc trái nhau, cặp ngoài miền và cách ly giữa các yêu cầu',async t=>{
  const pl=session(t);
  const responses=await Promise.all([
    pl.analyze({text:'nusx mis thadf'}),
    pl.analyze({text:'xuv lij',pairs:[['xử','lí']]}),
    pl.analyze({text:'xuv lij',pairs:[['xử','lạ']]}),
    pl.analyze({text:'xuv lij',mode:'canonical'}),
    pl.analyze({text:'xuv lij'})
  ]);
  assert.deepEqual(responses.map(r=>r.output),['nước mis thuật','xử lij','xử lý','xử lí','xử lý']);
  for(const r of responses.slice(0,2)){
    assert.equal(r.words[1].reason,'conflict');
    assert.equal(r.words[1].evidence.length,2);
  }
});
logical('một lần suy luận cho mỗi cửa sổ phân biệt, giữ thứ tự theo lô',async t=>{
  const pl=session(t);
  const batch=Array(1000).fill('xuv lij. lij');
  const {facts}=prepare(batch);
  assert.equal(facts.lex.length,2);
  assert.equal(facts.windows.length,3);
  assert.deepEqual(await pl.decode(batch),Array(1000).fill('xử lý. lí'));
});
logical('NDJSON · từ chối lệnh lạ và hồi phục sau lỗi trên cùng phiên',()=>{
  const res=invoke(['logic'],'{\n{"text":"xuv lij","query":"halt."}\n{"text":"xuv lij"}\n');
  assert.equal(res.status,0,res.stderr);
  const rows=res.stdout.trim().split('\n').map(s=>JSON.parse(s));
  assert.match(rows[0].error,/E_JSON/); assert.match(rows[1].error,/E_LOGIC/);
  assert.equal(rows[2].output,'xử lý');
});
logical('R · vector, chuỗi tính khi chạy, không trộn dữ liệu với stdout',async()=>{
  const code='x là ["xuv lij","", "ses", "🪷\\n"]\nin_ra(giải_mã(x))\nin_ra(giải_mã(mã_hóa("xử lí")))\nin_ra(giải_mã("xuv lij"))';
  const {result}=await withProlog(code,{cqn:true},false,'strict');
  assert.equal(result.out,'xử lý  ses 🪷\n\nxử lý\nxử lý\n');
  assert.equal(result.warn,'');
  const long='xuv lij. '.repeat(2000);
  const ret=await withProlog('in_ra(giải_mã(dữ_liệu()))',{cqn:true,data:long},false,'context');
  assert.equal(ret.result.out,'xử lý. '.repeat(2000)+'\n');
});
logical('R độc lập · ký tự UTF-8, rỗng, nhiều dòng và dấu phân cách',()=>{
  const r=spawnSync(process.env.RSCRIPT||'Rscript',['--vanilla','-e',
    'source("sdk/vlogic.R",encoding="UTF-8");stopifnot(identical(vlogic(c("xuv lij","","ses","🪷,\n+"),"strict"),c("xử lý","","ses","🪷,\n+")))'],
    {cwd:root,encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stderr);
});
logical('V · bài học có gọi giải mã vẫn đúng ở chế độ chuẩn',async()=>{
  const subset=samples.filter(s=>{
    const {used}=compile(s.code);
    return used.has('v_decode')||used.has('v_exact');
  });
  assert.equal(subset.length,6);
  for(const s of subset){
    const {result}=await withProlog(s.code,{},false,'canonical');
    assert.equal(result.out,s.out,s.file);
  }
});
logical('V · chạy tệp .vqn với R và đối chiếu Vlang nếu đã dựng thư viện',()=>{
  const file='examples/logic/phan-tich.vqn';
  const res=invoke(['--prolog','run',file]);
  assert.equal(res.status,0,res.stderr);assert.match(res.stdout,/^tôi sẽ học xử lý tiếng việt/);
  assert.match(res.stdout,/dugj\nR\n$/);
  if(existsSync(join(root,'vlang','rtrit.so'))){
    const native=invoke(['--prolog','--vlang','run',file]);
    assert.equal(native.status,0,native.stderr);
    assert.equal(native.stdout,res.stdout.replace(/R\n$/,'R+Vlang\n'));
  }
});

logical('Global · đường tối ưu nhất quán, giữ mã khi đồng hạng, dấu câu',async t=>{
  const pl=session(t);
  const input={mode:'global',lex:[[['a','b'],1],[['x','y'],1],[['c'],1]],
    pairs:[['a','x'],['b','y'],['y','c']],windows:[[0,1,0],[0,2,0],[0,3,0]],segments:[[1,2,3]]};
  assert.deepEqual(await pl.solve(input),[[2,'global',[]],[2,'global',[]],[1,'unique',[]]]);
  const result=await pl.analyze({text:'🌿 xuv lij, lij. qzzt',mode:'global'});
  assert.equal(result.output,'🌿 xử lý, lij. qzzt');
  assert.equal(result.audit.total,4);
  assert.equal(result.audit.unknown,1);
  assert.equal(result.audit.unresolved,2);
  assert.equal(result.audit.coverage,0.75);
  assert.equal(result.audit.byReason.global,1);
  assert.deepEqual(await pl.decode(['xuv lij','lij',''],{mode:'global'}),['xử lý','lij','']);
  assert.equal((await pl.analyze({text:'nusx mis thadf',mode:'global'})).output,'nước mis thuật');
  assert.equal((await pl.analyze({text:'',mode:'global'})).audit.coverage,null);
});
logical('Global · đối chiếu toàn bộ đường đi trên miền tổng hợp nhỏ',async t=>{
  const pl=session(t);
  const lex=[[['aa','ab'],1],[['ba','bb'],1],[['ca','cb'],1],[['da','db'],1]];
  const domains=lex.map(x=>x[0]), all=[];
  for(const a of domains[0])for(const b of domains[1])
    for(const c of domains[2])for(const d of domains[3])all.push([a,b,c,d]);
  const edges=domains.slice(0,-1).flatMap((xs,i)=>xs.flatMap(x=>domains[i+1].map(y=>[x,y])));
  for(let seed=0;seed<48;seed++){
    const pairs=edges.filter((_,i)=>(((seed+1)*2654435761)>>>i)&1);
    const scores=all.map(path=>path.slice(1).reduce((sum,y,i)=>sum+Number(pairs.some(([a,b])=>a===path[i]&&b===y)),0));
    const best=all.filter((_,i)=>scores[i]===Math.max(...scores));
    const expected=domains.map((domain,i)=>{
      const forms=new Set(best.map(path=>path[i]));
      return forms.size===1?[domain.indexOf([...forms][0])+1,'global',[]]:[0,'unresolved',[]];
    });
    const req={mode:'global',pairs,lex,segments:[[1,2,3,4]],windows:[[0,1,0],[0,2,0],[0,3,0],[0,4,0]]};
    assert.deepEqual(await pl.solve(req),expected);
  }
});
