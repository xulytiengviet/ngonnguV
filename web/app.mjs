import {format} from '../src/inspect.mjs';
import {webRVersion} from '../src/platform.mjs';
import { id, version, keywords, functions, contracts, encode, signature } from '../src/catalog.mjs';
import { fromCqn, tokenize, VError } from '../src/parser.mjs';
import { compile, evaluate } from '../src/compiler.mjs';
import { samples } from './samples.mjs';
import { course,route } from './course.mjs';
import { runtime,runR,stopR,orderedBatch,desktop,local } from './engine.mjs';
import { $,art,icon,readable,download } from './ui.mjs';

art();
$('version').textContent=version;
const code=$('code'), data=$('data');
const params=new URLSearchParams(location.search);
let cqn=!params.has('cvss'), busy=false, ticket=0, current=0, fileName='', output='', state='idle', detail='', chartMode=true, elapsed=0;
const ui=s=>cqn?s:encode(s);
const set=(el,text)=>el.textContent=text;
const lang=(el,prop,text)=>el.setAttribute(prop,ui(text));
// Never reconstruct CQN by guessing the spelling of an ambiguous CVNSS4.0 code.
const drafts=new Map();
const draftKey=i=>i+':'+(cqn?'cqn':'v');
const lessonName=s=>s.file+(cqn?'qn':'');
const lessonCode=s=>cqn?s.cqn:s.code;
function remember(){
  if(fileName)drafts.set(draftKey(current),[fileName,code.value,data.value]);
}
function mode(q){
  if(cqn===q||busy)return;
  remember();cqn=q;fileName='';
  selectSample(current);labels();
  toast('Mỗi cách viết giữ một bản sửa riêng trong phiên này');
}
const lessons=course(ui,selectSample);
let wavUrl;
function sound(blob=null){
  const audio=$('audio');
  if(wavUrl){
    audio.pause();audio.removeAttribute('src');audio.load();
    $('saveWave').removeAttribute('href');
    URL.revokeObjectURL(wavUrl);wavUrl=null;
  }
  if(blob){
    wavUrl=URL.createObjectURL(blob);
    audio.src=$('saveWave').href=wavUrl;
    $('saveWave').download=fileName.replace(/\.v(qn)?$/,'.wav');
  }
  $('listen').hidden=!blob && !samples[current].sound;
  audio.hidden=$('saveWave').hidden=!blob;
  $('audioHint').hidden=!!blob;
}
let toastTimer;
function toast(msg){
  clearTimeout(toastTimer);
  set($('toast'),ui(msg)); $('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,2600);
}
function labels(){
  document.documentElement.lang=cqn?'vi':'vi-Latn';
  document.title=ui('Ngôn ngữ V')+' · CVNSS4.0';
  document.querySelectorAll('[data-t]').forEach(x=>set(x,ui(x.dataset.t)));
  document.querySelectorAll('[data-tip]').forEach(x=>{lang(x,'title',x.dataset.tip);lang(x,'aria-label',x.dataset.tip)});
  for(const [el,text] of [['dictionary','Từ điển'],['help','Hướng dẫn'],['sample','Chọn bài toán'],['data','Văn bản đầu vào'],['code','Mã V']]) lang($(el),'aria-label',text);
  $('vMode').setAttribute('aria-pressed',String(!cqn));
  $('convert').hidden=!cqn;
  $('qMode').setAttribute('aria-pressed',String(cqn));
  $('search').placeholder=ui('Tìm tên hoặc công dụng')+' · CQN / CVNSS4.0';
  $('logic-link').hidden=desktop;
  $('related').href=$('specPage').href='kiem-chung.html'+(cqn?'?vi':'');
  lessons.labels();
  fileLabels(); highlight(); display(); runButton();
}
function fileLabels(){
  const s=samples[current];
  set($('filename'),fileName);
  lessons.show(s);
  $('lesson').hidden=$('question').hidden=fileName!==lessonName(s);
}
function selectSample(i,reset=false) {
  if($('batchBox').open)$('batchBox').close();
  if(busy) cancel();
  if(!reset)remember();
  if(reset)drafts.delete(draftKey(i));
  current=i;
  const s=samples[i];
  [fileName,code.value,data.value]=drafts.get(draftKey(i))||[lessonName(s),lessonCode(s),s.data];
  fileLabels(); code.setSelectionRange(0,0); code.scrollTop=code.scrollLeft=0; data.scrollTop=0;
  chartMode=true; changed();
}
function position() {
  const head=code.value.slice(0,code.selectionStart).split('\n');
  set($('location'),ui('Dòng')+' '+head.length+' · '+ui('Cột')+' '+([...head.at(-1)].length+1));
}
function scroll() {
  $('colors').scrollTop=code.scrollTop; $('numbers').scrollTop=code.scrollTop;
  $('colors').scrollLeft=code.scrollLeft;
}
function highlight(){
  const marked=document.createDocumentFragment(), src=code.value;
  try {
    const tokens=tokenize(src,true);
    for(const [i,t] of tokens.entries()) {
      let type=t.type;
      if(type==='word'){
        const key=cqn?id(t.text.normalize('NFC')):t.text;
        type=keywords.has(key)?'keyword':functions.has(key)?'builtin':tokens[i+1]?.text==='('?'call':'word';
      }
      if(['line','space','word'].includes(type)) marked.append(t.text);
      else { const span=document.createElement('span'); span.className=type; set(span,t.text); marked.append(span); }
    }
    marked.append('\n');
  } catch { marked.replaceChildren(src); }
  $('colors').replaceChildren(marked);
  set($('numbers'),src.split('\n').map((_,i)=>i+1).join('\n')+'\n');
  scroll(); position();
  try {
    compile(src,{cqn});
    $('check').className='';
    $('check').replaceChildren(icon('ok'),ui('Cú pháp hợp lệ'));
  } catch(e) {
    $('check').className='bad';
    $('check').replaceChildren(icon('x'),errorText(e));
  }
}
function changed(){
  sound();highlight();
  let input;
  try{
    const ts=tokenize(code.value,true,{cqn}).filter(t=>!['space','line','comment'].includes(t.type));
    const i=ts.findIndex((t,i)=>t.text==='zuw_liwf'&&ts[i+1]?.text==='(');
    if(i>=0)input=[true,ts[i+2]?.type==='string'?ts[i+2].text:null];
  }catch{}
  let example='';
  if(input?.[1]) try {example=JSON.parse(input[1])}catch{}
  data.placeholder=example||ui('Văn bản cho hàm')+(cqn?' dữ_liệu()':' zuw_liwf()');
  $('inputBox').hidden=!input && !data.value;
  $('batch').hidden=!input;
  $('saveData').disabled=!data.value && !example;
  const s=samples[current];
  const same=fileName===lessonName(s) && code.value===lessonCode(s) && data.value===s.data;
  state=same?'sample':'idle'; output=same?s.out.trimEnd():'';
  detail=''; display();
}
function errorText(e){
  if(e instanceof VError) return e.code+' · '+e.show(cqn);
  const text=(e.message||String(e)).replace(/^.*?(?=V\[\d+\] E_[A-Z]+ · )/s,'');
  if(!cqn && /V\[\d+\]/.test(text)) return text.replace(/.*?(V\[\d+\] E_[A-Z]+) (.*)/,(_,k,m)=>k+' '+ui(m));
  return text;
}
function display(){
  const descriptions={
    sample:ui('Kết quả mẫu')+' · R 4.5',
    idle:ui('Sẵn sàng chạy'), busy:detail==='init'?ui('Đang mở')+' WebR…':ui('Đang chạy')+' '+(detail==='run'?'…':detail),
    done:ui('Đã chạy')+' · WebR · '+elapsed+' ms',error:ui('Có lỗi'),stop:ui('Đã dừng')
  };
  $('resultState').parentNode.dataset.state=state;
  set($('resultState'),descriptions[state]);
  const values=output.trimEnd().split('\n').map(s=>s.match(/^([^\t]+)\t(\d+(?:\.\d+)?)$/));
  const chart=values.length>0 && values.length<=500 && values.every(Boolean);
  $('views').hidden=!chart;
  const bars=chart && chartMode;
  $('bars').setAttribute('aria-pressed',String(bars));
  $('lines').setAttribute('aria-pressed',String(!bars));
  $('chart').hidden=!bars; $('out').hidden=bars;
  $('out').className=state==='error'?'error':'';
  $('copy').disabled=$('saveOutput').disabled=!output;
  const fallback=state==='done'?ui('Chương trình không in kết quả'):state==='idle'?ui('Chạy mã để xem kết quả mới'):'';
  set($('out'),output||fallback);
  $('chart').replaceChildren();
  if(bars) {
    const max=Math.max(...values.map(v=>Number(v[2])))||1;
    for(const [,name,value] of values){
      const item=document.createElement('div'), label=document.createElement('span'), track=document.createElement('div');
      const bar=document.createElement('em'), val=document.createElement('strong');
      item.className='item'; label.title=name; set(label,name); set(val,value);
      bar.style.width=Number(value)/max*100+'%'; track.append(bar); item.append(label,track,val); $('chart').append(item);
    }
  }
}
function runButton(){
  set($('runText'),ui(busy?'Dừng':'Chạy mã'));
  $('run').classList.toggle('running',busy);
  $('run').querySelector('i').replaceWith(icon(busy?'stop':'play'));
  for(const key of ['open','openData','convert','format','qMode','vMode','sample','reset','dictionary','batch']) $(key).disabled=busy;
  code.readOnly=data.readOnly=busy;
}
function cancel(){
  ticket++; stopR(); busy=false; state='stop'; output=''; runButton();display();
}
function rows() {
  return $('batchData').value.split(/\r?\n/).filter(x=>x.trim().length>0);
}
function countRows(){
  const n=rows().length;
  set($('batchCount'),n+' / 32');
  $('batchStart').disabled=n===0||n>32;
}
$('batch').onclick=()=>{
  const fallback=samples[current].fallback||'';
  const example=current===0?'tôi yêu tiếng Việt\nTôi học ở Bến Tre.':fallback;
  $('batchData').value=data.value||example;
  countRows();$('batchBox').showModal();$('batchData').focus();
};
$('batchData').oninput=countRows;
$('batchStart').onclick=()=>{
  const lines=rows();
  if(!lines.length||lines.length>32)return;
  $('batchBox').close();run(lines);
};
async function run(lines=null){
  if(busy) return cancel();
  const n=++ticket;
  sound();busy=true; state='busy'; detail='init'; output=''; runButton(); display();
  let start=performance.now();
  const limit=setTimeout(()=>{
    if(n!==ticket) return;
    cancel(); state='error'; output=ui('Quá thời gian. Kiểm tra mạng và vòng lặp.'); display();
  },60000);
  try {
    const src=code.value;
    const {ast}=compile(src,{cqn});
    const libs=await runtime();
    if(ticket!==n)return;
    const job=async(input,slot,i)=>{
      try {
        const {result}=await evaluate(src,{ast,data:input,runtime:libs},program=>{
          if(ticket!==n) throw Error('E_CANCEL');
          return runR(program,()=>{
            if(n!==ticket)return;
            if(detail==='init') {start=performance.now();detail=lines?'0 / '+lines.length:'run';}
            display();
          },slot);
        });
        return result;
      } catch(e) {
        if(lines && e.message!=='E_CANCEL') throw Error('['+(i+1)+'] '+errorText(e));
        throw e;
      }
    };
    let result;
    if(lines){
      const items=await orderedBatch(lines,job,(count,total)=>{
        if(ticket===n){detail=count+' / '+total;display()}
      });
      result={text:items.map((item,i)=>'['+(i+1)+']\n'+item.text).join('\n\n')};
    } else result=await job(data.value,0,0);
    if(ticket!==n)return;
    elapsed=Math.round(performance.now()-start);
    state='done'; output=result.text;sound(result.wav);
  } catch (e) {
    if(ticket!==n)return;
    state='error'; output=lines?e.message:errorText(e);
    if(detail==='init' && !(e instanceof VError) && !lines) output=ui('Không mở được')+' WebR. '+ui('Kiểm tra kết nối mạng')+'\n'+output;
  } finally {
    clearTimeout(limit);
    if(ticket===n){busy=false;runButton();display()}
  }
}
function insert(text){
  code.setRangeText(text,code.selectionStart,code.selectionEnd,'end');
  changed(); code.focus();
}
function openFile(picker,target,limit) {
  picker.onchange=async()=>{
    const file=picker.files[0]; if(!file||busy)return;
    picker.value='';
    try {
      if(file.size>limit*4) throw Error();
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if(text.length>limit || text.includes('\0') || busy) throw Error();
      if(target===code) {
        if(/\.v(qn)?$/i.test(file.name))mode(/\.vqn$/i.test(file.name));
        fileName=file.name.replace(/\.[^.]*$/,'')+(cqn?'.vqn':'.v');fileLabels();
      }
      target.value=text;
      changed();
    } catch { toast('Kiểm tra dung lượng và bảng mã UTF-8'); }
  };
  picker.click();
}
function dictionary(){
  const q=readable($('search').value);
  const list=$('dictionaryBody'); list.replaceChildren();
  let group;
  const types=Array.from(contracts,([tag,name])=>['@ '+tag,{name,group:'Hợp đồng kiểu',help:'Ràng buộc kiểu của giá trị'}]);
  for(const [name,f] of [...keywords,...functions,...types]){
    const display=cqn?(name.startsWith('@ ')?'@ ':'')+f.name.replaceAll(' ','_'):name;
    const text=f.target?signature(f,cqn):display,g=f.group||'Từ khóa';
    if(!readable([text,name,f.name,g,f.help,encode(f.help)].join(' ')).includes(q))continue;
    if(group!==g){group=g; const title=document.createElement('h3');set(title,ui(g));list.append(title)}
    const btn=document.createElement('button'), row=document.createElement('span'), sign=document.createElement('code'), desc=document.createElement('small');
    set(sign,text);set(desc,(cqn?f.name+' · ':'')+ui(f.help));
    row.append(sign,desc); btn.append(row,icon('plus'));
    btn.onclick=()=>{
      $('modal').close();
      insert(display+(f.target?'()':' '));
      if(f.target){code.selectionStart=code.selectionEnd=code.selectionEnd-1;position()}
    };
    list.append(btn);
  }
  if(!list.children.length) set(list,ui('Không tìm thấy'));
  list.scrollTop=0;
}
function guide(){
  const guide=$('guide');
  guide.replaceChildren();
  const p=s=>{const x=document.createElement('p'); set(x,s); guide.append(x)};
  const spec=document.createElement('a');spec.href='dac-ta.html';set(spec,ui('Đặc tả và bảy ví dụ')+' · CVNSS4.0 + SWI-Prolog · R + Vlang + Base27 ↗');guide.append(spec);
  p(ui('Mở mục 100 bài toán để tìm theo chương, số bài hoặc độ khó. Lời giải có các bước tính, kết quả mẫu và câu hỏi mở rộng. Tiến độ do bạn đánh dấu được lưu trong trình duyệt này.'));
  p(ui('Nếu có ô dữ liệu, để trống để dùng mẫu trong mã hoặc nhập văn bản mới. Với các bài còn lại, sửa trực tiếp các giá trị trong mã. Kết quả mẫu được tạo trên')+' R 4.5. '+ui(local?'Dùng bản cục bộ của':'Cần mạng để tải')+' WebR '+webRVersion+'. '+ui('Mã và dữ liệu được xử lý trong trình duyệt.'));
  p(ui('Những bài có tín hiệu âm thanh cho phép nghe và tải tệp sau khi chạy. Sóng tổng hợp dùng để thực hành xử lý tín hiệu.'));
  p(ui('Gõ')+' @ '+ui('trong từ điển để xem chín kiểu. Sau tên biến, tham số hoặc dấu đóng ngoặc của hàm, chèn kiểu cần dùng. Ví dụ')+(cqn?' x @ số là 3.':' x @ sob lal 3.'));
  p(ui('Chạy lô dùng tối đa hai bộ chạy riêng. Mỗi dòng có nội dung là một đầu vào. Một lỗi sẽ dừng cả lô. Kết quả lô chỉ gồm văn bản.'));
  p(ui('Chạy trực tiếp bằng Quốc ngữ hoặc CVNSS4.0. Hai chế độ giữ bản sửa riêng cho từng bài. Ghép các tiếng của tên bằng dấu gạch dưới. Dùng nút ↓ .v để tải bản chuyển mã. Để nhập nhiều tệp, dùng lệnh trên máy.'));
  const pre=document.createElement('pre');
  set(pre,'câu là "Tôi yêu tiếng Việt"\nin_ra(tách_tiếng(câu))\n\n↓ CVNSS4.0\n\n'+fromCqn('câu là "Tôi yêu tiếng Việt"\nin_ra(tách_tiếng(câu))'));
  guide.append(pre);
  p(ui('Chọn một mục trong từ điển để chèn vào vị trí con trỏ. Dấu hỏi trong chữ ký chỉ đối số có thể bỏ qua.'));
  p(ui('Một mã có thể có nhiều cách đọc. Dùng')+' ugx_vily("ses") '+ui('để xem ứng viên. Dùng')+' juw_gocb '+ui('khi cần giữ nguyên văn.'));
  p(ui('Phím tắt')+' Ctrl + Enter · '+ui('chạy hoặc dừng. Tải tệp trước khi đóng trang.'));
}
function modal(lookup){
  $('lookup').hidden=!lookup;$('guide').hidden=lookup;
  set($('modalTitle'),ui(lookup?'Từ điển':'Hướng dẫn'));
  if(lookup){$('search').value='';dictionary()} else guide();
  $('modal').showModal();
  if(lookup)$('search').focus();
}

$('reset').onclick=()=>selectSample(current,true);
$('qMode').onclick=()=>mode(true);
$('vMode').onclick=()=>mode(false);
$('run').onclick=()=>run();
$('dictionary').onclick=()=>modal(true);
$('help').onclick=()=>modal(false);
$('close').onclick=()=>$('modal').close();
$('search').oninput=dictionary;
$('bars').onclick=()=>{chartMode=true;display()};
$('lines').onclick=()=>{chartMode=false;display()};
$('open').onclick=()=>openFile($('file'),code,131072);
$('openData').onclick=()=>openFile($('dataFile'),data,524288);
$('save').onclick=()=>download(fileName,code.value);
$('saveData').onclick=()=>download(fileName.replace(/\.v(qn)?$/,'.txt'),data.value||data.placeholder);
$('saveOutput').onclick=()=>download('cetb_qaz.txt',output);
$('convert').onclick=()=>{
  try {
    compile(code.value,{cqn:true});
    const v=fromCqn(code.value);compile(v);
    download(fileName.replace(/\.vqn$/,'.v'),v);
  } catch(e){state='error';output=errorText(e);display()}
};
$('format').onclick=()=>{
  try {
    compile(code.value,{cqn});
    const result=format(code.value,{cqn});
    compile(result,{cqn});
    code.value=result;changed();code.focus();
  } catch(e){state='error';output=errorText(e);display()}
};
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(output);toast('Đã sao chép')}
  catch {chartMode=false;display(); const r=document.createRange();r.selectNodeContents($('out'));getSelection().removeAllRanges();getSelection().addRange(r); toast('Dùng phím sao chép')}
};
code.oninput=data.oninput=changed;
code.onscroll=scroll;
code.onkeyup=code.onclick=code.onselect=position;
code.onkeydown=e=>{
  if(e.key==='Tab'&&!e.shiftKey&&!busy){e.preventDefault();insert('  ')}
};
document.addEventListener('keydown',e=>{
  if(!document.querySelector('dialog[open]')&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}
});
selectSample(route());labels();

if(desktop) {
  const link=$('desktop');
  link.setAttribute('aria-label','Kiểm tra 100 bài');
  link.replaceChildren(icon('ok'),document.createElement('span'));
  link.lastChild.dataset.t='Kiểm tra 100 bài';
  labels();
  // Only the desktop host can supply a startup file. Never execute it on open.
  const bridge=window.chrome?.webview;
  if(bridge) {
    bridge.addEventListener('message',({data:request})=>{
      if(request.mode!=='open'||busy)return;
      mode(/\.vqn$/i.test(request.name));
      code.value=request.code;
      data.value='';
      fileName=request.name;
      fileLabels(); changed(); code.focus();
    },{once:true});
    bridge.postMessage({event:'ready'});
  }
}
