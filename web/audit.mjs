import { version, encode, keywords, functions, contracts } from '../src/catalog.mjs';
import { $, art } from './ui.mjs';
import { authenticate, verifyWeb } from './verify.mjs';
import { runtime, runR, stopR } from './engine.mjs';
import { evaluate } from '../src/compiler.mjs';
import { keyId } from './key.mjs';

const source='https://github.com/xulytiengviet/ngonnguV/blob/main/';
const sections=[
  ['Khả năng tính toán','Có thể mô phỏng băng với hai ngăn xếp khi giả định tài nguyên vô hạn. Bản chạy thực tế có giới hạn.','#machine','Biểu diễn'],
  ['Hệ thống kiểu',contracts.size+' hợp đồng tùy chọn cho biến, tham số và kết quả. Kiểm tra hằng trước khi chạy và kiểm tra giá trị tại điểm sử dụng.','./#bai-001','Bài 001'],
  ['Bộ nhớ','Thu gom rác tự động, sao chép khi sửa. Kiểm tra chỉ số ghi và giới hạn kích thước vùng đọc.',source+'src/contracts.R','Mã nguồn'],
  ['Thực thi và lỗi','Dịch từ cây cú pháp. Khối thử và bắt lỗi cho biết mã lỗi, dòng phát sinh và thông báo.','./#bai-092','Bài 092'],
  ['Song song','Chạy tối đa 32 đầu vào trên hai bộ chạy độc lập trong trình duyệt. Trả kết quả theo thứ tự đầu vào.','./#bai-002','Chạy lô'],
  ['Đặc tả','Văn phạm, phạm vi biến, toán tử, quy tắc đánh giá và giới hạn được đối chiếu với bộ kiểm thử.',source+'docs/CU-PHAP.md','Đọc chuẩn'],
  ['Thư viện chuẩn',keywords.size+' từ khóa và '+functions.size+' hàm. Chuyển mã tiếng Việt, thống kê, đại số, âm thanh và phép tính tam phân.',source+'docs/TU-DIEN.md','Từ điển']
];
let cqn=new URLSearchParams(location.search).has('vi');
const ui=s=>cqn?s:encode(s);
let state='pending',report,problem='',done=0,checking=false,failed='',tested=false;
art();
$('version').textContent=version;
$('key').textContent=keyId;

function status(){
  $('signatureState').dataset.status=state;
  $('signatureState').textContent=ui(({pending:'Đang kiểm tra chữ ký',valid:'Chữ ký hợp lệ',failed:'Không xác minh được chữ ký'})[state]);
  $('scope').textContent=report?ui('Danh mục đã ký gồm')+' '+Object.keys(report.manifest.files).length+' '+ui('tệp của bản')+' '+version+'.':problem;
  $('digest').textContent=report?.digest||'—';
  $('verify').disabled=checking||!report;
  const total=report?.manifest.web.length||0;
  $('progress').max=total||1;$('progress').value=done;
  $('filesState').textContent=failed?ui('Chưa xác minh được')+' · '+failed:
    !report?ui('Chờ xác minh chữ ký'):tested?ui('Khớp toàn bộ')+' · '+done+'/'+total:
    checking?ui('Đang kiểm tra')+' · '+done+'/'+total:ui('Chưa đối chiếu')+' · '+total+' '+ui('tệp');
  $('compute').disabled=state!=='valid'||running;
}
function labels(){
  document.documentElement.lang=cqn?'vi':'vi-Latn';
  document.title=ui('Kiểm chứng bản phát hành')+' · V '+version;
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=ui(el.dataset.t));
  $('vMode').setAttribute('aria-pressed',!cqn);
  $('qMode').setAttribute('aria-pressed',cqn);
  $('features').replaceChildren(...sections.map(([title,text,href,label],i)=>{
    const li=document.createElement('li');
    for(const [tag,value] of [['small','0'+(i+1)],['b',ui(title)],['span',ui(text)],['a',ui(label)+' ↗']]){
      const el=document.createElement(tag);el.textContent=value;
      if(tag==='a')el.href=href;
      li.append(el);
    }
    return li;
  }));
  status();
}
let running=false;
$('vMode').onclick=()=>{cqn=false;labels()};
$('qMode').onclick=()=>{cqn=true;labels()};
$('verify').onclick=async()=>{
  checking=true;tested=false;done=0;failed='';status();
  try{
    const {manifest,digest}=await authenticate();
    if(digest!==report.digest)throw Error('E_VERSION');
    await verifyWeb(manifest,n=>{done=n;status()});
    tested=true;
  }catch(e){failed=e.message}
  finally{checking=false;status()}
};
$('machineForm').onsubmit=async e=>{
  e.preventDefault();
  if(running||!report)return;
  const data=$('bits').value;
  if(!/^[01]{1,128}$/.test(data))return;
  running=true;$('bits').readOnly=true;status();
  $('answer').textContent=ui('Đang chạy')+'…';
  let timer;
  try {
    const job=async()=>{
      const res=await fetch(new URL('../examples/spec/may.v',import.meta.url));
      if(!res.ok)throw Error('may.v');
      const raw=await res.arrayBuffer();
      const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),n=>n.toString(16).padStart(2,'0')).join('');
      if(sha!==report.manifest.files['examples/spec/may.v'])throw Error('E_DIGEST');
      const {result}=await evaluate(new TextDecoder().decode(raw),{data,runtime:await runtime()},p=>runR(p,()=>{}));
      return result.text;
    };
    const answer=await Promise.race([job(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('E_TIMEOUT')),60000)})]);
    const expected=(BigInt('0b'+data)+1n).toString(2).padStart(data.length,'0');
    if(answer!==expected)throw Error('E_RESULT');
    $('answer').textContent=data+' + 1 = '+answer+'  ✓';
  } catch(err){stopR();$('answer').textContent=err.message}
  finally{clearTimeout(timer);running=false;$('bits').readOnly=false;status()}
};
$('bits').oninput=()=>{$('answer').textContent=''};
labels();
try {report=await authenticate();state='valid'}
catch(e){state='failed';problem=e.message}
status();
