import {version} from '../src/catalog.mjs';
const $=id=>document.getElementById(id);
$('ver').textContent=version;
const local=new URL(location.href).searchParams.has('local');
const labels={
  unique:'Một ứng viên',canonical:'Bảng chuẩn',unknown:'Ngoài bảng',
  context:'Ngữ cảnh',global:'Tối ưu toàn đoạn (duy nhất)',conflict:'Hai luật trái nhau',unresolved:'Chưa đủ căn cứ'
};
const notes={
  context:'Nếu thiếu ngữ cảnh cho một mã đã biết, dùng cách đọc chuẩn. Giữ mã khi có xung đột.',
  strict:'Giữ mã nếu thiếu bằng chứng, hai luật trái nhau hoặc mã nằm ngoài bảng.',
  global:'Tối đa số cặp có bằng chứng trong cả đoạn. Chỉ chọn ứng viên thuộc mọi đường tối ưu; giữ mã khi đồng hạng.',
  canonical:'Dùng cách đọc mặc định của bộ chuyển mã. Bỏ qua ngữ cảnh.'
};
let worker,timer;
function idle(){
  clearTimeout(timer);
  for(const el of document.querySelectorAll('button,select,textarea'))el.disabled=false;
}
function reset(){
  $('output').textContent='';
  $('trace').replaceChildren();
}
function fail(message){
  idle();
  worker?.terminate();
  worker=null;
  $('status').textContent=message;
}
function draw({data}){
  if(data.error)return fail(data.error.startsWith('E_')?data.error:'Không tải được SWI-Prolog. Kiểm tra kết nối hoặc dùng bản cục bộ, rồi bấm Giải mã.');
  idle();
  $('output').textContent=data.output;
  const {tokens,windows}=data.stats;
  $('status').textContent=tokens+' tiếng · '+windows+(data.mode==='global'?' vị trí':' cửa sổ phân biệt')+' · '+data.audit.unresolved+' giữ mã · SWI-Prolog/Wasm';
  const fragment=document.createDocumentFragment();
  for(const w of data.words){
    const row=document.createElement('tr');
    row.dataset.code=w.reason;
    const proofs=w.evidence.map(e=>e.side==='left'?e.word+' '+e.candidate:e.candidate+' '+e.word);
    const why=[labels[w.reason],...proofs].join(' · ');
    for(const s of [w.code,w.sources.length?w.candidates.join(' / '):'—',w.selected??w.code,why]){
      const cell=document.createElement('td');
      cell.textContent=s;
      row.append(cell);
    }
    if(w.critical){
      const flag=document.createElement('small');
      flag.textContent='va chạm';
      row.firstChild.append(flag);
    }
    fragment.append(row);
  }
  $('trace').replaceChildren(fragment);
}
function solve(){
  reset();
  const mode=$('mode').value;
  $('note').textContent=notes[mode];
  if(!$('text').value.trim()){$('status').textContent='Hãy nhập một mã CVNSS4.0.';return}
  $('status').textContent=worker?'Đang xét ngữ cảnh…':'Đang tải SWI-Prolog…';
  for(const el of document.querySelectorAll('button,select,textarea'))el.disabled=true;
  timer=setTimeout(()=>fail('Quá thời gian tải hoặc suy luận. Bấm Giải mã để thử lại.'),30000);
  try{
    if(!worker){
      worker=new Worker(new URL('./logic-worker.js'+(local?'?local':''),import.meta.url));
      worker.onmessage=draw;
      worker.onerror=()=>fail('Không chạy được SWI-Prolog. Hãy thử lại.');
    }
    worker.postMessage({text:$('text').value,mode});
  }catch{fail('Trình duyệt cần hỗ trợ Web Worker.')}
}
for(const el of document.querySelectorAll('[data-example]')){
  el.onclick=()=>{$('text').value=el.dataset.example; solve()};
}
$('text').oninput=()=>{reset();$('status').textContent='Bấm Giải mã hoặc Ctrl + Enter để xem kết quả.'};
$('text').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();solve()}};
$('mode').onchange=$('solve').onclick=solve;
solve();
