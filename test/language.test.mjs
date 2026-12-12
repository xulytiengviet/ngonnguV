import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cv, keywords, functions, id } from '../src/catalog.mjs';
import { fromCqn, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import { build, execute, hash, root, runtime } from '../src/node.mjs';
import { samples } from '../web/samples.mjs';

const go=(source,data='')=>execute(build(fromCqn(source),data).r).out.trimEnd();
test('Bản MIT công khai, bộ tự kiểm tra và bảng R-Trit',()=>{
  assert.equal(hash(readFileSync(join(root,'vendor/cvnss-converter.js'))),'8137cdf0949444f5e7cec215befc9391d768701c9dafc5f93adcf3d0e58ba708');
  assert.deepEqual(cv.selfTest(),{ok:true,tests:23,failures:[]});
  assert.equal(cv.audit().ambiguityGroups,56);
  assert.equal(cv.audit().criticalCollisionGroups,5);
  assert.equal(hash(readFileSync(join(root,'src/trit.R'))),'17e177c3106b31cf2d5b3bab7665a9f432aebcd40c6d92f857fc2f23ccd6613f');
});
test('Mọi từ khóa, tên hàm và tham số đều sinh từ bản chuẩn',()=>{
  assert.equal(keywords.size,17);
  assert.equal(functions.size,86);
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
  for(const bad of ['tam_phân([27])','cặp_dư([108])','ma_trận([1],2,2)','nhóm_tiếng(["a"],0)','kiểm_tra(sai)','ứng_viên("a b")','nếu (1) {}','khoảng(1,2000000)'])
    assert.throws(()=>go('n là 1\n'+bad),/V\[2\]/);
});
test('Gọi mọi đích trong thư viện bằng các chương trình V',()=>{
  const extra=fromCqn(`a là dãy(1,2,3)
b là danh_sách(a, ["a", "b"])
c là ma_trận([1,2,3,4],2,2)
in_ra(đếm_tiếng("Tiếng Việt"), lấy(b, 1), tên(tần_số(a)), đảo(a), sắp_xếp(a,đúng), cuối(a,1))
in_ra(thuộc(a,[2]),chọn(a>1,a,0),bất_kỳ([sai,đúng]),bị_thiếu(thiếu))
in_ra(sang_chữ(a),sang_số("42"),tích(a),phương_sai(a), tương_quan(a,a))
in_ra(nhỏ_nhất(a),lớn_nhất(a),cực_đại(a),tổng_dồn(a),trị_tuyệt_đối(-1),căn(4))
in_ra(mũ(0),lô_ga(8,2),dấu(-3),tổng_cột(c),số_hàng(c),số_cột(c))
in_ra(tần_suất(a),chữ_thường("TÔI"),chữ_hoa("việt"),cắt("abc",2,3))
in_ra(chứa("abc","b"),thay("abc","b","x"),ghép(a,"-"),xác_suất(a))`);
  const calls=new Set([extra,...samples.map(x=>x.code)].flatMap(s=>[...compile(s).used]));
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
