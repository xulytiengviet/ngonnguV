import test from 'node:test';
import {labs} from '../web/labs.mjs';
import {indent,tree} from '../src/inspect.mjs';
import {spawnSync} from 'node:child_process';
import {parse} from '../src/parser.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cv, keywords, functions, id } from '../src/catalog.mjs';
import { fromCqn, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import { build, execute, hash, root, runtime } from '../src/node.mjs';
import { samples } from '../web/legacy.mjs';
import { samples as course } from '../web/samples.mjs';

const go=(source,data='')=>execute(build(fromCqn(source),data).r).out.trimEnd();
test('Bản MIT công khai, bộ tự kiểm tra và bảng R-Trit',()=>{
  assert.equal(hash(readFileSync(join(root,'vendor/cvnss-converter.js'))),'8137cdf0949444f5e7cec215befc9391d768701c9dafc5f93adcf3d0e58ba708');
  assert.deepEqual(cv.selfTest(),{ok:true,tests:23,failures:[]});
  assert.equal(cv.audit().ambiguityGroups,56);
  assert.equal(cv.audit().criticalCollisionGroups,5);
  assert.equal(hash(readFileSync(join(root,'src/trit.R'))),JSON.parse(readFileSync(join(root,'vlang/lock.json'))).files['src/trit.R']);
});
test('Mọi từ khóa, tên hàm và tham số đều sinh từ bản chuẩn',()=>{
  assert.equal(keywords.size,21);
  assert.equal(functions.size,147);
  for(const [name,f] of [...keywords,...functions]) {
    assert.equal(name,id(f.name));
    assert.match(name,/^[a-z]+(_[a-z]+)*$/);
    for (const a of f.args||[]) assert.equal(a.code,id(a.name));
  }
});
test('Chỉ đổi tên trong mã, giữ nguyên dữ liệu, chú thích và dấu thoát',()=>{
  const s='hàm đọc(câu) { trả_về câu } # hàm đọc\nin_ra(đọc("hàm nếu \\"a\\" #"))';
  assert.equal(fromCqn(s),'haml docr(cauy) { traz_ved cauy } # hàm đọc\nin_ra(docr("hàm nếu \\"a\\" #"))');
  assert.equal(go(s),'hàm nếu "a" #');
  assert.throws(()=>fromCqn('sẽ là 1\nsoec là 2'),/cùng mã/);
  assert.throws(()=>fromCqn('in_ra("abc)'),/chưa đóng/);
});
test('Dòng cột chính xác và không đi qua cú pháp R',()=>{
  assert.throws(()=>compile('a lal 1\r\nin_ra(a + )'),e=>e instanceof VError && e.line===2 && e.column===11);
  for(const x of ['print(1)','x <- 2','x = 1','mean([1,2])','hàm f() {}','x::y()','a$z','x lal 1e999','"\\u0000"','"abc','x lal 1 in_ra(x)','v_out(2)','in_ra(k)','a lal (1','traz_ved 1','tifb','zugk','haml f(x,x) {}','haml f(x:1,y) {}','haml f() {}\nhaml f() {}','haml f() { haml g() {} }','haml f(x) {}\nf(y:1)','haml f(x) {}\nf(x:1,x:2)','haml f(x) {}\nf(x:1,2)','demb()','demb(1,2)','1 |> 2','a lal 1\n1 lal a','in_ra(1) lal 2','neub (dugj) { a lal 1 }\nin_ra(a)'])
    assert.throws(()=>compile(x),VError,x);
  assert.throws(()=>compile('('.repeat(200)+'1'+')'.repeat(200)),/quá sâu/);
  assert.throws(()=>compile(' '.repeat(131073)),/giới hạn/);
});
test('Mỗi thành phần tên dài phải có vần, có thể thêm chỉ số',()=>{
  assert.throws(()=>compile('counter lal 1'),/mã vần/);
  assert.throws(()=>compile('haml compute(a) { traz_ved a }'),/mã vần/);
  assert.throws(()=>compile('haml f(source) { traz_ved source }'),/mã vần/);
  assert.equal(go('câu2 là 4\nx1 là 3\nin_ra(x1+câu2)'), '7');
});
test('Dữ liệu không được diễn giải như lệnh, kể cả dấu gạch và xuống dòng',()=>{
  const value='")\n in_ra(99) # \\ " tiếng Việt 🪷';
  assert.equal(go('in_ra(dữ_liệu())',value),value);
  assert.equal(go('in_ra('+JSON.stringify(value)+')'),value);
  assert.ok(!build('in_ra(1)','CHƯA ĐỌC').r.includes('CHƯA ĐỌC'));
});
test('Ưu tiên toán tử, toán tử theo dãy, gán chỉ số và điều kiện',()=>{
  assert.equal(go(`a là [1,2,3]
a[2] là 8
in_ra(a, -2^2, 2^3^2, 10%3, 2+3*4, không sai và đúng)
nếu (a[1] == 0) { b là 2 }
khác nếu (a[2] == 8) { b là 3 }
khác { b là 4 }
in_ra(b, a[a > 1])`),'1 8 3\n-4\n512\n1\n14\ndugj\n3\n8 3');
});
test('Đệ quy, tham số có tên và mặc định, phạm vi trong hàm',()=>{
  assert.equal(go(`hàm giai_thừa(n) {
  nếu (n <= 1) { trả_về 1 }
  trả_về n*giai_thừa(n-1)
}
hàm cộng(x, y:2, z:3) { x là x+y+z
 trả_về x }
x là 10
in_ra(giai_thừa(5), cộng(x), cộng(z:4,x:1), x)
in_ra([1,2,3] |> tổng() |> cộng(1,2))`),'120\n15\n7\n10\n9');
});
test('Trật tự đối số có tên và vòng lặp',()=>{
  assert.equal(go(`k là 0
mỗi i trong khoảng(cuối:6, đầu:1) {
  nếu (i == 2) { tiếp }
  nếu (i > 4) { dừng }
  k là k+i
}
khi (k < 10) { k là k+1 }
in_ra(k, làm_tròn(chữ_số:2, số:1.235))`),'10\n1.24');
});
test('Unicode tổ hợp, ứng viên va chạm, khôi phục nguyên văn',()=>{
  const raw='Tôi yêu tiếng Việt';
  assert.equal(go(`a là dữ_liệu()
in_ra(chuẩn_hóa(a), mã_hóa(a), bỏ_dấu(a), phục_hồi(giữ_gốc(a)))
in_ra(ứng_viên("ses"), va_chạm(["ses","hed","mod","mof","vos"]))
in_ra(khớp_gốc(["sẽ","soec"]))`,raw),'Tôi yêu tiếng Việt\nToiy iwy tizb Vidf\nToi yeu tieng Viet\n'+raw+'\nsẽ soec\ndugj dugj dugj dugj dugj\ndugj sai');
});
test('Dữ liệu dài không mất dấu khi R đọc nhiều bộ đệm',()=>{
  const text='Tôi yêu tiếng Việt. '.repeat(12000);
  assert.equal(go('in_ra(đếm_tiếng(dữ_liệu()))',text),'48000');
  assert.equal(go('in_ra(độ_dài(mã_hóa(dữ_liệu())))',text),String('Toiy iwy tizb Vidf. '.length*12000));
  const boundary='a'.repeat(239)+'🪷 Việt';
  assert.equal(go('in_ra(dữ_liệu())',boundary),boundary);
});
test('NFC và NFD đếm chung một khóa, giữ nguyên văn bản đầu vào',()=>{
  const x='Việt Việt tôi';
  assert.equal(go('in_ra(tần_số(tách_tiếng(dữ_liệu())), dữ_liệu())',x),'việt\t2\ntôi\t1\n'+x);
});
test('Bổ sung từ tạo trong lúc chạy rồi xuất được R độc lập',async()=>{
  const s=fromCqn('in_ra(mã_hóa(ghép(["ti","ếng"],"")))');
  const {r,result}=await evaluate(s,{runtime},execute);
  assert.equal(result.out,'tizb\n');
  assert.deepEqual(execute(r),result);
});
test('Đối chiếu chuyển mã theo lô với API gốc',()=>{
  const texts=['Bến Tre, Trà Vinh!','tôi yêu tiếng Việt','học, toán','', 'sẽ hề mồ mộ võ','Nghiêng','TÔI','dữ liệu','Giữ dấu câu 123.'];
  const v='x là '+JSON.stringify(texts)+'\nin_ra(ghép(mã_hóa(x), "|"), ghép(giải_mã(mã_hóa(x)), "|"))';
  const encoded=texts.map(s=>cv.fromCqn(s).cvss);
  assert.equal(go(v),encoded.join('|')+'\n'+encoded.map(s=>cv.fromCvss(s).cqn).join('|'));
});
test('Tách tiếng, giới hạn câu, từ ghép, tần số và sai số',()=>{
  assert.equal(go(`in_ra(tách_từ("tôi học, sinh viên", ["học sinh", "sinh viên"]))
in_ra(tần_số(tách_tiếng("Tôi học ở đây. Tôi học!")))
in_ra(đếm_tiếng("123 !!!"), đếm(nhóm_tiếng(["a"], 2)))
in_ra(tỉ_lệ_lỗi(["tôi","yêu"],["tôi"]), khoảng_cách_chữ("Việt","Viêt"))`),
  'tôi học sinh_viên\ntôi\t2\nhọc\t2\nở\t1\nđây\t1\n0\n0\n0.5\n1');
});
test('Phép nghịch đảo trên đủ 27 và 108 trạng thái',()=>{
  assert.equal(go(`a là khoảng(0,26)
b là khoảng(0,107)
in_ra(tất_cả(từ_tam_phân(tam_phân(a)) == a))
in_ra(tất_cả(từ_cặp_dư(cặp_dư(b)) == b))`),'dugj\ndugj');
});
test('R báo lỗi với số dòng V khi dữ liệu không hợp lệ',()=>{
  for(const bad of ['tam_phân([27])','cặp_dư([108])','ma_trận([1],2,2)','nhóm_tiếng(["a"],0)','kiểm_tra(sai)','ứng_viên("a b")','nếu (sang_số(dữ_liệu("1"))) {}','khoảng(1,2000000)'])
    assert.throws(()=>go('n là 1\n'+bad),/V\[2\]/);
});
test('Gọi mọi đích trong thư viện bằng các chương trình V',()=>{
  const extra=fromCqn(`a là dãy(1,2,3)
b là danh_sách(a, ["a", "b"])
c là ma_trận([1,2,3,4],2,2)
in_ra(kiểu(a), đếm_tiếng("Tiếng Việt"), lấy(b, 1), tên(tần_số(a)), đảo(a), sắp_xếp(a,đúng), cuối(a,1))
in_ra(thuộc(a,[2]),chọn(a>1,a,0),bất_kỳ([sai,đúng]),bị_thiếu(thiếu))
in_ra(sang_chữ(a),sang_số("42"),tích(a),phương_sai(a), tương_quan(a,a))
in_ra(nhỏ_nhất(a),lớn_nhất(a),cực_đại(a),tổng_dồn(a),trị_tuyệt_đối(-1),căn(4))
in_ra(mũ(0),lô_ga(8,2),dấu(-3),tổng_cột(c),số_hàng(c),số_cột(c))
in_ra(tần_suất(a),chữ_thường("TÔI"),chữ_hoa("việt"),cắt("abc",2,3))
in_ra(chứa("abc","b"),thay("abc","b","x"),ghép(a,"-"),xác_suất(a))`);
  const calls=new Set([extra,...labs.map(x=>x.code),...course.map(x=>x.code),...samples.map(x=>x.code)].flatMap(s=>[...compile(s).used]));
  assert.deepEqual([...functions.values()].filter(f=>!calls.has(f.target)).map(f=>f.name),[]);
  const result=execute(build(extra).r);
  assert.match(result.out,/axc/);
  assert.equal(result.warn,'');
});
for(const s of samples) test(s.file,()=>{
  const code=readFileSync(join(root,'examples',s.file),'utf8').replaceAll('\r\n','\n');
  const data=s.input?readFileSync(join(root,'examples',s.input),'utf8').replaceAll('\r\n','\n'):'';
  assert.equal(code,s.code);assert.equal(data,s.data);
  const {out,warn}=execute(build(code,data).r);
  assert.equal(out.trimEnd(),s.out.trimEnd());
  assert.equal(warn,'');
});

test('Chạy tất cả đoạn V trong hướng dẫn và đối chiếu kết quả',()=>{
  const snippets=f=>[...readFileSync(join(root,f),'utf8').replaceAll('\r\n','\n')
    .matchAll(/`{3}text\n([\s\S]*?)`{3}/g)].map(m=>m[1]);
  const [a,b,result]=snippets('README.md');
  const [c,d]=snippets('docs/CU-PHAP.md');
  assert.equal(execute(build(a).r).out,'tôi\t2\ntiếng\t2\nviệt\t2\nyêu\t1\nhọc\t1\n');
  assert.equal(execute(build(b).r).out,result);
  assert.equal(execute(build(c).r).out.split('\n')[0],'tôi yêu\t2');
  assert.equal(execute(build(d).r).out,'10\n120\n');
});

test('Giáo trình đủ 10 chương theo thứ tự R-Trit, mỗi bài có đề, giải thích và câu hỏi mở rộng',()=>{
  assert.equal(course.length,100);
  assert.equal(new Set(course.map(x=>x.title)).size,100);
  assert.equal(new Set(course.map(x=>x.code)).size,100);
  const index=readFileSync(join(root,'docs/100-BAI.md'),'utf8');
  for(const [i,s] of course.entries()){
    const num=String(i+1).padStart(3,'0');
    assert.equal(s.lesson,i+1);
    assert.equal(s.file,num+'.v');
    assert.equal(s.chapter,Math.floor(i/10));
    assert.ok([1,2,3].includes(s.level));
    assert.equal(s.steps.length,2);
    assert.ok([s.problem,...s.steps,s.answer,s.try].every(t=>t.length>15),s.file);
    assert.ok(index.includes('/ngonnguV/#bai-'+num+')') && index.includes('/R-Trit/#bai-'+num+')'));
    assert.equal(s.sound,compile(s.code).used.has('v_listen'));
    assert.equal(s.fallback!==null,compile(s.code).used.has('v_input'));
  }
  assert.deepEqual(course.filter(s=>s.sound).map(s=>s.lesson),[71,72,73,74,75,76,85,86,87,88]);
});

// Independent reference values and linguistic examples, in addition to full snapshots.
const reference=[
  /việt\n4$/, /tôi\t2\nhọc\t2/, /0.8333\n0.4167/, /yêu tiếng \| tiếng việt/, /việt mỗi ngày\n4$/,
  /toiy iwy tizb vidf/, /^24\n18\n25$/, /sẽ soec[\s\S]*dugj sai/, /27\ndugj$/, /^108\ndugj$/,
  /^2.2516/, /3.2391[\s\S]*3.1069/, /\[1,\]\s+-2\s+-1/, /0.85\n0.011/, /0.25\n0.1667/,
  /học\t0.25/, /^-1 -1 -1 -1 -1$/, /0.25 0.25\n4/, /0.75\n0.75/, /0.6667\nrobotics/,
  /^1\n0.25$/, /18\n0.05556/, /0.6667 0.6667 0.6667/, /0.7054.*\n0.349/, /0.8165 0.8165/,
  /0.2875[\s\S]*0.64/, /^9\n3\n24$/, /19.4 23.93/, /0.000629/, /^14\n11\n1.27\n3$/,
  /U\+0302 U\+0301[\s\S]*2\n1$/, /ma mà má mả mã mạ/, /ắ ă sắc/, /oà òa học\ndugj/, /5669E1BB8774/,
  /10\ndugj$/, /ề oet ề\ndugj/, /-1 0 1 1 -1 0\ndugj/, /195[\s\S]*13$/, /12\ntizb$/,
  /TS\. An đo 3\.5 m\.\nMai đo lại!/, /sinh_viên học_máy tại bến_tre/, /học \| sinh học\nhọc sinh \| học/,
  /^học \| sinh học\n0.16$/, /^1\n0.8$/, /B E B E S B M E/, /cái bàn[\s\S]*người bạn/, /^trường\n1/,
  /\[họ\]c \[họ\]p đọc/, /0.3333 0.6667\n3/,
  /PROPN VERB NOUN X/, /NOUN\nVERB\nX/, /^N\nV\n0.4032/, /VERB\n0.7143/, /Lan · nsubj\nsách · obj/,
  /B-PER O B-LOC I-LOC/, /^1 3 5[\s\S]*\n0$/, /3-3-LOC\n3-4-LOC\n0.5/, /Lan \| làm việc tại \| Đại học A\nrogg/, /0.75\n0.5\n0.5/,
  /máy\t0.40547/, /máy\t2/, /0.6781/, /^1\n1$/, /tiếng_Việt \| học\n4/,
  /1.32241 1.29907\ndugj/, /^đọc\n0.7689/, /5.45643 0.0983[\s\S]*dugj/, /kênh\t0.99293/, /tích cực\t0.6667/,
  /^400\n98\n80\n80$/, /2 3 4$/, /0.04952 0.24962/, /250 500\n0.4 0.15/, /40\n200\n0.9875/,
  /9.367$/, /0.1 3.1\nbật/, /^ba ba\nba$/, /0.25 0.1667/, /1.2 0.45 0.4\n0.5\n1/,
  /hai không năm, mã không năm/, /ˈiɛw/, /^0.75\n0.6667\n4\nbenb$/, /1400\n450$/, /^160\n240\n0.9\n200\n200$/,
  /180 360 540 720 900/, /0.7951\n0.0903/, /1584\n0.495\n0.9/, /55.248$/, /3.6\n4\n0.4\n2\n3\n0/,
  /\[EMAIL\].*\[ĐT\]/, /^ok\n130$/, /5916b61ea775.*\ndugj sai/, /^dugj sai$/, /^2\n0\n3$/,
  /dugj sai sai\nsai dugj sai\nd4/, /-0.05[\s\S]*-0.13514[\s\S]*0.04554/, /24\n18\n24\n65\n2.7083/,
  /0.75\n1\n0.875/, /39\ndugj\n0[\s\S]*39\nsai\n1\n2\nsoec\ntôi soec học$/
];
for(const [i,s] of course.entries()) test(s.file+' · '+s.title,()=>{
  const code=readFileSync(join(root,'examples/100',s.file),'utf8').replaceAll('\r\n','\n');
  assert.equal(fromCqn(s.cqn),s.code);
  assert.equal(code,s.code);
  const {out,warn}=execute(build(code).r);
  assert.equal(warn,'');
  assert.equal(out,s.out);
  assert.match(out.trimEnd(),reference[i]);
});
test('Tệp hoặc ô dữ liệu được ưu tiên hơn văn bản mẫu, kể cả chuỗi nhiều dòng',()=>{
  const call=(i,data)=>execute(build(course[i-1].code,data).r).out.trimEnd();
  assert.equal(call(1,'Tôi yêu\nBến Tre!'),'tôi yêu bến tre\n4');
  assert.equal(call(6,'tôi học'),'toiy hocr\ntôi học\ndugj');
  assert.equal(call(41,'TS. An tới. Ai đấy?'),'2\nTS. An tới.\nAi đấy?');
  assert.equal(call(82,'hocr iwy'),'? ˈiɛw');
  assert.equal(call(91,'Gọi 0900123456'),'Gọi [ĐT]');
});
test('Không chấp nhận HEX hỏng, chỉ số CoNLL-U sai và âm thanh ngoài giới hạn',()=>{
  for(const src of ['từ_hệ_mười_sáu("aa")','từ_hệ_mười_sáu("0")','từ_hệ_mười_sáu("00")',
    'nghe_thử([1],7999)','nghe_thử(lặp_lại(0,48001),8000)','lấy_mẫu_cặp([0],[1],[1],10,27)'])
    assert.throws(()=>go(src),/V\[1\]/);
  const s=course[54];
  assert.throws(()=>execute(build(s.code,s.fallback.replace('\t2\tnsubj','\t99\tnsubj')).r),/V\[/);
});
test('WAV trên trình duyệt chứa đúng tần số, độ dài và mẫu PCM 16 bit',async()=>{
  const {wave}=await import('../web/engine.mjs');
  const wav=wave([16000,-32767,0,32767]);
  const b=Buffer.from(await wav.arrayBuffer());
  assert.equal(wav.type,'audio/wav');
  assert.equal(b.subarray(0,4).toString(),'RIFF');
  assert.equal(b.subarray(8,12).toString(),'WAVE');
  assert.equal(b.readUInt32LE(4),b.length-8);
  assert.equal(b.readUInt32LE(24),16000);
  assert.equal(b.readUInt32LE(40),6);
  assert.deepEqual([44,46,48].map(pos=>b.readInt16LE(pos)),[-32767,0,32767]);
});

for(const lab of labs) test('Đặc tả · '+lab.title,()=>{
  assert.equal(go(lab.cqn),lab.expected);
  assert.equal(readFileSync(join(root,'examples/language',lab.id+'.v'),'utf8').trimEnd(),lab.code);
  assert.equal(JSON.parse(tree(parse(lab.code))).length,parse(lab.code).body.length);
  assert.equal(indent(indent(lab.code)),indent(lab.code));
});
test('Hằng, không gian tên và tham số hàm',()=>{
  for(const s of [
    'hằng a là 1\na là 2','hằng a là [1]\na[1] là 7',
    'hằng a là 1\nmỗi a trong [1] {}','hằng a là 1\nnếu (đúng) {a là 2}',
    'hằng a là 1\nhàm f() {a là 2}','hằng a là 1\nhằng a là 1',
    'hằng a là 1\nhàm f() {a[1] là 2}', 'khi (đúng) { hằng a là 1 }',
    'khối a {x là 2}', 'khối a {}\nkhối a {}','khối a { hàm f() {} }\nf()',
    'khối a { hàm f(x) {} }\na.f()', 'a.b là 1', 'a.b.c()', 'khối a {}\na là 1',
    'f là hàm(x,x) {}', 'f là hàm(x) {dừng}', 'x là hàm() {trả_về z}',
    'f là hàm(x) {}\nf(x:1)', 'hàm f(x) {trả_về x}\nf là 3',
    'a là 1\na.b()', 'a là 1\na.đếm()', 'hàm f() { khối a {} }'
  ])assert.throws(()=>compile(fromCqn(s)),VError,s);
  assert.equal(go('hàm f(x) { trả_về x+1 }\nhàm g(h,x) {trả_về h(x)}\nin_ra(g(f,2))'),'3');
  assert.equal(go('khối a { hàm f(x:1) {trả_về x} }\nin_ra(a.f(), a.f(x:9))'),'1\n9');
  assert.equal(go('hàm f(a) { hằng n là 2\n trả_về hàm(x:1){trả_về n*x+a} }\ng là f(3)\nin_ra(g())'),'5');
  assert.equal(go('hằng x là 3\nhàm f(x) {x là x+1\ntrả_về x}\nin_ra(f(2),x)'),'3\n3');
  assert.throws(()=>go('a là 3\na(1)'),/V\[2\]/);
});
test('Lỗi có dự phòng, từ vựng phát sinh và kiểu động',async()=>{
  assert.equal(go('in_ra(thử(1,kiểm_tra(sai)), thử(kiểm_tra(sai), 7))'),'1\n7');
  assert.throws(()=>go('thử(kiểm_tra(sai),kiểm_tra(sai))'),/V\[1\]/);
  assert.equal(go('in_ra(kiểu_của([1,"a"]),kiểu_của(thiếu),kiểu_của(rỗng),kiểu_của(ma_trận([1],1,1)),kiểu_của(danh_sách(1)))'),'chuw\nlalf_lij\nrogg\nma_tranf\nzahp_sakj');
  const code=fromCqn('in_ra(thử(mã_hóa(ghép(["ti","ếng"],"")), "sai"))');
  assert.equal((await evaluate(code,{runtime},execute)).result.out,'tizb\n');
  assert.equal(indent('haml f() {\n in_ra("}") # {\n  }'),'haml f() {\n  in_ra("}") # {\n}');
});
test('CLI · cây, định dạng và chạy nhiều tệp theo thứ tự',()=>{
  const cli=(...args)=>spawnSync(process.execPath,['bin/v.mjs','--cqn',...args],{cwd:root,encoding:'utf8'});
  const file='examples/language/khoi.v';
  assert.equal(JSON.parse(cli('cayy',file).stdout)[0].kind,'module');
  assert.equal(cli('cano_led',file).stdout.trimEnd(),labs[1].code);
  const b=cli('loy','2',file,'examples/language/nhanh.v');
  assert.equal(b.status,0,b.stderr);
  assert.equal(b.stdout.replaceAll('\r\n','\n'),'12\n4\n9\n');
  assert.notEqual(cli('loy','5',file).status,0);
  assert.notEqual(cli('--vlang','zikr',file).status,0);
});
test('Đặc tả gồm 4 mục hình thức, 11 thành phần và các liên kết thực hành hợp lệ',async()=>{
  const {paths}=await import('../web/spec.mjs');
  assert.deepEqual(paths.map(path=>path.rows.length),[4,11]);
  const rows=paths.flatMap(path=>path.rows);
  assert.equal(new Set(rows.map(([slug])=>slug)).size,15);
  for(const [slug,,lab] of rows) assert.ok(labs.some(x=>x.id===lab),slug);
  const doc=readFileSync(join(root,'docs/CU-PHAP.md'),'utf8');
  const code=doc.match(/~~~text\r?\n([\s\S]*?)~~~/)[1];
  assert.equal(execute(build(code).r).out,'12\n4\n');
  for(const lab of labs)assert.equal(execute(build(indent(lab.code)).r).out.trimEnd(),lab.expected);
});
