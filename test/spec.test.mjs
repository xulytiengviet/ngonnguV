// Executable conformance checks for the V 0.4 specification.
import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { kernel } from '../src/kernel.mjs';
import { binary, wasmHash, sourceHash } from '../src/base27.wasm.mjs';
import { fromCqn, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import { build, execute, read, root, hash, runtime } from '../src/node.mjs';
import { contracts, id } from '../src/catalog.mjs';
import { orderedBatch } from '../web/engine.mjs';

const run=(src,data='')=>execute(build(fromCqn(src),data).r).out.trimEnd();
test('V01 · Hai ngăn xếp, nhớ qua mọi chữ số và băng mở rộng',()=>{
  const src=read(join(root,'examples/spec/may.v')).replaceAll('\r\n','\n');
  const inputs=Array.from({length:64},(_,i)=>i.toString(2));
  const body=src.slice(0,src.lastIndexOf('in_ra('));
  const code=body+inputs.map(x=>'in_ra(cogf_motf("'+x+'"))').join('\n');
  assert.deepEqual(execute(build(code).r).out.trim().split('\n'),inputs.map((_,i)=>(i+1).toString(2)));
  assert.equal(execute(build(src,'1'.repeat(128)).r).out.trim(),'1'+'0'.repeat(128));
});
test('V02 · Kiểu tĩnh kiểm tra khi đủ thông tin, tên kiểu CVNSS4.0 duy nhất',()=>{
  assert.equal(contracts.size,9);
  for(const [code,name] of contracts)assert.equal(code,id(name));
  for(const bad of ['a @ số là "a"','a @ số là 1\na là sai','a @ chữ là 1','a @ kiểu_mới là 1',
    'hàm f(x @ số) @ chữ { trả_về 1 }','hàm f(x @ số) { trả_về x }\nf("sai")',
    'a @ số là 1\nmỗi a trong [2] {}','nếu (đúng) { a @ số là 1 }',
    'hàm f(x @ số: "a") { trả_về x }'])
    assert.throws(()=>compile(fromCqn(bad)),e=>e instanceof VError && e.code==='E_TYPE',bad);
});
test('V02 · Chín hợp đồng, kiểm tra kiểu động và phạm vi giá trị',()=>{
  const values=['42','"Bến Tre"','đúng','[2,3]','["a","b"]','[sai,đúng]','ma_trận([1,2],1,2)','danh_sách(1,đúng)','rỗng'];
  const src=[...contracts.values()].map((t,i)=>'x'+i+' @ '+t.replaceAll(' ','_')+' là '+values[i]+'\nin_ra(kiểu(x'+i+'))').join('\n');
  assert.deepEqual(run(src).split('\n'),[...contracts.keys()]);
  for(const s of ['hàm f(x @ số) { trả_về x }\nf(dữ_liệu("1"))','x @ số là 1/0','x @ dãy_số là [1,"2"]',
    'hàm f() @ số {}\nf()','a @ số là 1\na là chữ_hoa("a")','b @ luận_lý là bị_thiếu([1,2])'])
    assert.throws(()=>run(s),e=>e.code==='E_TYPE'||/E_TYPE/.test(e.message));
  assert.equal(run('hàm f(x @ số, y @ số: x+1) @ số { trả_về x*y }\nin_ra(f(3))'),'12');
});
test('V03 · Sao chép khi ghi, chống mở rộng chỉ số và biến đổi sai kiểu',()=>{
  const s='x @ dãy_số là [1,2]\ny là x\ny[1] là 8\nthử_làm { x[2] là "x" } bắt_lỗi(e) { in_ra(mã_lỗi(e)) }\nin_ra(x,y)';
  assert.equal(run(s),'E_TYPE\n1 2\n8 2');
  assert.throws(()=>run('x là [1]\nx[1e9] là 2'),/V\[2\] E_INDEX/);
  assert.throws(()=>run('x là [1]\nx[1.5] là 2'),/E_INDEX/);
  assert.throws(()=>run('x là ma_trận([1],1,1)\nin_ra(x[lặp_lại(1,2000),lặp_lại(1,2000)])'),/E_LIMIT/);
});
test('V04 · Bắt lỗi theo mã, dòng, thông báo và khôi phục vị trí sau gọi hàm',()=>{
  const src='hàm f() {\n  báo_lỗi("Bến Tre")\n}\nthử_làm { f() } bắt_lỗi(e) { in_ra(mã_lỗi(e),dòng_lỗi(e),lời_lỗi(e)) }';
  assert.equal(run(src),'E_USER\n2\nBến Tre');
  assert.equal(run('hàm f() { trả_về sai }\nthử_làm { kiểm_tra(f()) } bắt_lỗi(e) { in_ra(mã_lỗi(e),dòng_lỗi(e)) }'),'E_ASSERT\n2');
  assert.equal(run('thử_làm { a là 3 } bắt_lỗi(e) { a là 0 }\nin_ra(a)'),'3');
  assert.equal(run('hàm f() { thử_làm { trả_về 3 } bắt_lỗi(e) { trả_về 5 } }\nin_ra(f())'),'3');
  assert.throws(()=>run('thử_làm { báo_lỗi("x") } bắt_lỗi(e) { báo_lỗi("y") }'),/E_USER · y/);
  assert.throws(()=>compile(fromCqn('thử_làm {} bắt_lỗi(e) {}\nin_ra(e)')),VError);
  assert.throws(()=>run('thử_làm { x là ma_trận([1],1,1)\nin_ra(x[lặp_lại(1,2000),lặp_lại(1,2000)]) } bắt_lỗi(e) { in_ra(0) }'),/E_LIMIT/);
});
test('V04 · Thử lại khi gặp dạng tiếng mới, giữ một kết quả duy nhất',async()=>{
  const src=fromCqn('thử_làm { in_ra(mã_hóa(ghép(["ti","ếng"],""))) } bắt_lỗi(e) { in_ra("sai") }');
  const {result}=await evaluate(src,{runtime},execute);
  assert.equal(result.out,'tizb\n');
});
test('V05 · Tối đa hai tác vụ hoạt động và bàn giao theo thứ tự nguồn',async()=>{
  let busy=0, peak=0;
  const active=new Set(), progress=[];
  const out=await orderedBatch([8,1,3,2],async(n,slot)=>{
    assert.ok(!active.has(slot));active.add(slot);
    peak=Math.max(peak,++busy);
    await new Promise(resolve=>setTimeout(resolve,n));
    busy--;active.delete(slot);return n**2;
  },n=>progress.push(n));
  assert.deepEqual(out,[64,1,9,4]);assert.deepEqual(progress,[1,2,3,4]);assert.equal(peak,2);
  await assert.rejects(orderedBatch(Array(33).fill('a'),async()=>0),/E_BATCH/);
  await assert.rejects(orderedBatch([1,2,3],async n=>{if(n===2)throw Error('E_TEST');return n}),/E_TEST/);
  assert.deepEqual(await orderedBatch([7],async n=>n),[7]);
});
test('V06 · Vlang/Wasm tái lập, bảng Base27 và mọi cặp phần dư',()=>{
  const bytes=Buffer.from(binary,'base64');
  assert.equal(hash(bytes),wasmHash);
  assert.equal(hash(readFileSync(join(root,'native/base27.v'))),sourceHash);
  assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(bytes)),[]);
  for(let n=0;n<27;n++){
    const s=kernel.symbol(n);
    assert.equal(s,n===26?32:n+97);assert.equal(kernel.digit(s),n);
    const trits=[0,1,2].map(i=>kernel.trit(n,i));
    assert.deepEqual(trits,[Math.floor(n/9)-1,Math.floor(n/3)%3-1,n%3-1]);
    assert.equal(kernel.restore(...trits),n);
  }
  for(let i=0;i<108;i++)assert.equal(kernel.crt(i%4,i%27),i);
  for(const code of [0,33,65,96,123,272])assert.equal(kernel.digit(code),-1);
  assert.equal(kernel.crt(4,2),-1);assert.equal(kernel.symbol(-1),-1);
  assert.equal(kernel.restore(2,0,0),-1);assert.equal(kernel.trit(27,0),-2);
});
test('V07 · Quốc ngữ, chuẩn hóa Unicode và ngoại lệ Base27',()=>{
  assert.equal(run('x là "tôi yêu tiếng việt"\nin_ra(giải_mã(ký_hiệu(mã_số(mã_hóa(x)))))'),'tôi yêu tiếng việt');
  assert.equal(run('in_ra(mã_số("a z"),ký_hiệu([0,26,25]))'),'0 26 25\na z');
  assert.throws(()=>run('in_ra(mã_số("Bến Tre!"))'),/E_BASE27/);
  assert.throws(()=>run('in_ra(ký_hiệu([1,27]))'),/E_DATA/);
  assert.equal(run('in_ra(số_cột(đếm_theo_câu(["Việt","Vie\\u0323\\u0302t"])))'),'1');
});
test('V07 · Trình soạn thảo chạy web, có đường dẫn đến kiểm chứng',()=>{
  const html=read(join(root,'index.html')),app=read(join(root,'web/app.mjs'));
  assert.doesNotMatch(html,/id="export"|R-Trit|Jaoj trihl|Taiz\s*\.R/i);
  assert.doesNotMatch(app,/['"]export['"]|download\([^\n]*\.R/);
  assert.match(html,/kiem-chung\.html/);assert.match(html,/id="batch"/);
});
test('V02 · Hợp đồng của hằng, hàm trong khối và hàm ẩn danh giữ phạm vi',()=>{
  const code=`khối a {
  hàm f(n @ số) { trả_về hàm(x @ số: 2) @ số { trả_về n*x } }
}
hằng c @ số là 6
g là a.f(c)
in_ra(kiểu(g),g(),g(3),thử(g("a"),0))
thử_làm { g("b") } bắt_lỗi(e) { in_ra(mã_lỗi(e)) }`;
  assert.equal(run(code),'haml\n12\n18\n0\nE_TYPE');
  assert.throws(()=>compile(fromCqn('hằng c @ số là "sai"')),e=>e.code==='E_TYPE');
  assert.throws(()=>compile(fromCqn('hằng c @ số là 1\nc là 2')),VError);
  assert.throws(()=>run('f là hàm(x) @ số { trả_về x }\nf("a")'),/E_TYPE/);
});
test('V04 · Hai cách bắt lỗi cùng tôn trọng giới hạn và mã lỗi',()=>{
  assert.equal(run('thử_làm { kiểm_kiểu("a",1) } bắt_lỗi(e) { in_ra(mã_lỗi(e)) }'),'E_TYPE');
  assert.throws(()=>run('x là ma_trận([1],1,1)\nin_ra(thử(x[lặp_lại(1,2000),lặp_lại(1,2000)],0))'),/E_LIMIT/);
  const doc=read(join(root,'docs/CU-PHAP.md')).replaceAll('\r\n','\n');
  const snippets=[...doc.matchAll(/~~~text\n([\s\S]*?)~~~/g)].map(m=>m[1]);
  assert.deepEqual(snippets.map(s=>execute(build(s).r).out.trimEnd()),['12\n4','12','E_USER\n2\nThiếu ngữ liệu']);
});
