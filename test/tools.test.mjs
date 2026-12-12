import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync,symlinkSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {samples} from '../web/samples.mjs';
import {compile} from '../src/compiler.mjs';
import {fromCqn,parse} from '../src/parser.mjs';
import {format} from '../src/inspect.mjs';
import {project,packages} from '../src/project.mjs';
import {root,read,runtime,execute} from '../src/node.mjs';
import {kernel,portable} from '../src/kernel.mjs';
import {version} from '../src/catalog.mjs';

const cli=(args,opts={})=>spawnSync(process.execPath,[join(root,'bin/v.mjs'),...args],
  {cwd:root,encoding:'utf8',timeout:25000,...opts});
function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'ngonnguv-'));
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  const put=(file,value)=>writeFileSync(join(dir,file),value);
  return {dir,put,build:s=>compile('',{ast:project(join(dir,'main.vqn'),s),runtime})};
}
const check=s=>compile(s,{cqn:true});

test('100 bài · Quốc ngữ và CVNSS4.0 sinh cùng chương trình, định dạng hai lần ổn định',()=>{
  for(const s of samples){
    const ref=compile(s.code);
    const alt=check(s.cqn);
    assert.equal(alt.program,ref.program,s.file);
    assert.deepEqual(alt.ast.strings,ref.ast.strings);
    for(const cqn of [true,false]){
      const src=cqn?s.cqn:s.code;
      const clean=format(src,{cqn});
      assert.equal(format(clean,{cqn}),clean);
      assert.equal(compile(clean,{cqn}).program,ref.program);
    }
  }
});
test('VQN · vị trí theo điểm mã gốc, dạng tổ hợp, xung đột tên và chuỗi nguyên văn',()=>{
  const s='đoạn là "Việt" # tiếng Việt';
  assert.equal(parse(s,{cqn:true}).strings[0],'Việt');
  const line=s.split(' là')[0]+' là 4 + )';
  assert.throws(()=>check(line),e=>e.line===1&&e.column===[...line].length);
  assert.throws(()=>check('hòa là 1\nhoà là 2'),e=>e.line===2&&e.code==='E_NAME');
  assert.equal(check('nhập là 1').program,compile('nhapf lal 1').program);
  assert.throws(()=>check('in_ra(đoạn)'),/đoạn/);
});
test('Kiểu · phép toán, lời gọi có tên, kết quả, nhánh và điều kiện',()=>{
  for(const s of [
    'in_ra("3" + 1)','x là "3"\nin_ra(x * 2)','nếu (1) {}','khi ("sai") {}',
    'hàm f(x @ số) @ số { trả_về x }\na là "Hà"\nf(x:a)',
    'hàm f(x @ chữ) @ số { trả_về x }','x @ số là 1\nx là chữ_hoa("b")',
    'hàm f() @ chữ { trả_về "3" }\nin_ra(f()+1)',
    'khối a { hàm f(x @ số) { trả_về x } }\na.f("3")',
    'tổng(["1","2"])','tách_tiếng(3)','x @ dãy_số là [1,"2"]',
    'nếu (đúng) { x là "a" } khác { x là "b" }\nx + 1'
  ]) assert.throws(()=>check(s),e=>e.code==='E_TYPE',s);
  assert.doesNotThrow(()=>check('nếu (đúng) { x là 1 } khác { x là "2" }\nx + 1'));
  assert.doesNotThrow(()=>check('x là "3"\nx là 2\nx + 1'));
  assert.doesNotThrow(()=>check('x là 1\nx là "ba"\nin_ra(x)'));
});
test('Chạy động · nhánh bắt, giá trị ngoài miền, chuyển đổi tường minh',()=>{
  const run=s=>execute(compile(s,{runtime,cqn:true}).r).out.trim();
  assert.equal(run('thử_làm { x là "3" + 1 } bắt_lỗi(e) { in_ra(mã_lỗi(e)) }'),'E_RUNTIME');
  assert.equal(run('in_ra(thử("3" + 1, 8),sang_số("3")+1)'),'8\n4');
  assert.throws(()=>run('x @ số là 1 / 0'),/E_TYPE/);
});
test('CLI · hỗ trợ .vqn, chuyển mã và fmt --check/--write',t=>{
  const {dir,put}=fixture(t);
  const path=join(dir,'bài.vqn');
  const raw='x là  1+2\nin_ra(x)  # { }';
  put('bài.vqn',raw);
  assert.equal(cli(['check',path]).status,0);
  assert.equal(cli(['fmt','--check',path]).status,1);
  assert.equal(cli(['fmt','--write',path]).status,0);
  assert.equal(read(path),'x là 1 + 2\nin_ra(x)  # { }\n');
  assert.equal(cli(['fmt','--check',path]).status,0);
  assert.equal(cli(['convert',path]).stdout,fromCqn(read(path)));
  assert.equal(cli(['run',path]).stdout.trim(),'3');
  put('bài.vqn','a là 1 + )');
  assert.equal(cli(['fmt','--write',path]).status,1);
  assert.equal(read(path),'a là 1 + )');
});
test('CLI · truy vết và dừng tại dòng, hiển thị biến trước khi chạy tiếp',()=>{
  const r=cli(['debug','examples/project/main.vqn'],{input:'b 4\ns\nc\nlocals\np n\nc\n'});
  assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/@ main.vqn:2[\s\S]*@ main.vqn:3[\s\S]*@ main.vqn:4/);
  assert.match(r.stdout,/n = 2[\s\S]*n = 2[\s\S]*2\s*$/);
});
test('CLI · không cần R hoặc WebAssembly để kiểm tra tệp, phát hiện thiếu R',()=>{
  assert.equal(JSON.parse(read(join(root,'package.json'))).version,version);
  const env={...process.env,RSCRIPT:join(root,'missing-R')};
  const r=spawnSync(process.execPath,['--import','data:text/javascript,globalThis.WebAssembly=undefined','bin/v.mjs','check','examples/project/main.vqn'],{cwd:root,env});
  assert.equal(r.status,0,r.stderr.toString());
  assert.equal(cli(['doctor'],{env}).status,1);
  for(let i=-2;i<=128;i++){
    for(const f of ['digit','symbol'])assert.equal(portable[f](i),kernel[f](i));
    for(let j=-1;j<=4;j++){
      for(const f of ['crt','trit'])assert.equal(portable[f](i,j),kernel[f](i,j));
      assert.equal(portable.crt(j,i),kernel.crt(j,i));
    }
  }
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)
    assert.equal(portable.restore(a,b,c),kernel.restore(a,b,c));
});
const lib='khối a { hàm f(n @ số) @ số { trả_về n + 1 } }';
test('Nhập · đồ thị hình thoi, trộn .v và .vqn, chỉ nạp một lần',t=>{
  const {put,build,dir}=fixture(t);
  mkdirSync(join(dir,'lib'));
  put('lib/a.v',fromCqn(lib));
  put('lib/b.vqn','nhập "a.v"\nkhối b { hàm f(x) { trả_về a.f(x) } }');
  const source='nhập "lib/a.v"\nnhập "lib/b.vqn"\nin_ra(b.f(2))';
  assert.equal(execute(build(source).r).out.trim(),'3');
  assert.throws(()=>build('nhập "lib/a.v"\na.f("2")'),e=>e.code==='E_TYPE');
  put('lib/b.vqn','khối b { hàm f() { trả_về z } }');
  assert.throws(()=>build('nhập "lib/b.vqn"\nz là 1'),e=>e.file==='lib/b.vqn');
});
test('Nhập · từ chối lệnh đầu tệp thư viện, vòng, trùng tên, đường dẫn ngoài và URL',t=>{
  const {put,build,dir}=fixture(t);
  put('a.vqn','nhập "b.vqn"\n'+lib);
  put('b.vqn','nhập "a.vqn"\n'+lib);
  assert.throws(()=>build('nhập "a.vqn"'),/Vòng nhập/);
  put('a.vqn','in_ra(9)\n'+lib);
  assert.throws(()=>build('nhập "a.vqn"'),/chỉ xuất/);
  put('a.vqn',lib);
  assert.throws(()=>build('nhập "a.vqn"\n'+lib),/Trùng tên/);
  for(const s of ['nhập "../a.vqn"','nhập "https://example.org/a.vqn"','a là 1\nnhập "a.vqn"','nhập "a.R"'])
    assert.throws(()=>build(s),e=>e.code==='E_IMPORT');
  if(process.platform!=='win32'){
    symlinkSync(join(root,'examples/project/lib/tieng.vqn'),join(dir,'outside.vqn'));
    assert.throws(()=>build('nhập "outside.vqn"'),/ngoài thư mục/);
  }
});
test('Gói · chụp nguồn, khóa phiên bản, kiểm tra SHA-256 và xóa có phụ thuộc',t=>{
  const {put,dir,build}=fixture(t);
  const pkg=(...args)=>packages(args,dir);
  put('a.vqn',lib);
  assert.match(pkg('add','mot','1.0.0','a.vqn'),/mot@1.0.0 [0-9a-f]{64}/);
  put('a.vqn',lib.replace('+ 1','+ 2'));
  assert.throws(()=>pkg('add','mot','1.0.0','a.vqn'),/phiên bản/);
  assert.equal(execute(build('nhập "mot"\nin_ra(a.f(1))').r).out.trim(),'2');
  put('b.vqn','nhập "mot"\nkhối b { hàm f() { trả_về a.f(2) } }');
  pkg('add','hai','1.1.0','b.vqn');
  assert.throws(()=>pkg('remove','mot'),/Thiếu gói/);
  assert.equal(pkg('check'),pkg('list'));
  assert.equal(execute(build('nhập "hai"\nin_ra(b.f())').r).out.trim(),'3');
  pkg('remove','hai');
  const save=read(join(dir,'v.lock.json'));
  put('v.lock.json',save.replace('+ 1','+ 8'));
  assert.throws(()=>pkg('check'),/SHA-256/);
  assert.throws(()=>build('nhập "mot"'),/SHA-256/);
  put('v.lock.json',save);
  assert.equal(pkg('remove','mot'),'0 gói');
});
test('LSP · JSON-RPC, UTF-16, sửa tài liệu, trợ giúp, định dạng và đóng',()=>{
  const uri='untitled:bai.vqn',text='in_ra("🪷", "3" + 1)';
  const td={uri},doc=(method,id,extra={})=>({method:'textDocument/'+method,id,params:{textDocument:td,...extra}});
  const messages=[{method:'initialize',id:1},doc('didOpen',undefined,{textDocument:{uri,text,version:1}}),
    doc('didChange',undefined,{textDocument:{uri,version:2},contentChanges:[{text:'in_ra(1+2)'}]}),
    doc('hover',2,{position:{line:0,character:2}}),doc('completion',3),doc('formatting',4),
    doc('didClose'),{method:'shutdown',id:5},{method:'exit'}];
  const input=messages.map(m=>{
    const body=JSON.stringify({jsonrpc:'2.0',...m});
    return 'Content-Length: '+Buffer.byteLength(body)+'\r\n\r\n'+body;
  }).join('');
  const run=cli(['lsp'],{input});
  assert.equal(run.status,0,run.stderr);
  const frames=run.stdout.split(/Content-Length: \d+\r\n\r\n/).filter(Boolean).map(s=>JSON.parse(s));
  assert.equal(frames[0].result.capabilities.textDocumentSync.change,1);
  const diag=frames[1].params.diagnostics[0];
  assert.equal(diag.code,'E_TYPE');assert.equal(diag.range.start.character,text.indexOf('+'));
  assert.deepEqual(frames[2].params.diagnostics,[]);
  assert.match(frames[3].result.contents.value,/in_ra/);
  assert.ok(frames[4].result.some(x=>x.label==='tách_tiếng'));
  assert.equal(frames[5].result[0].newText,'in_ra(1 + 2)\n');
  assert.deepEqual(frames[6].params.diagnostics,[]);
  assert.equal(frames[7].result,null);
});
