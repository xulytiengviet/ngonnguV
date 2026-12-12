import {keywords,functions,version,cv} from '../src/catalog.mjs';
import {tokenize,fromCqn} from '../src/parser.mjs';
import {compile,evaluate} from '../src/compiler.mjs';
import {format,tree} from '../src/inspect.mjs';
import {runR,stopR,runtime} from './engine.mjs';
import {download} from './ui.mjs';
import {paths} from './spec.mjs';
import {labs} from './labs.mjs';

const $=id=>document.getElementById(id);
const el=(name,text)=>{const node=document.createElement(name);node.textContent=text;return node};
const editor=$('source'), picker=$('lab-list'), pane=$('pane');
const pad=i=>String(i+1).padStart(2,'0');
const symbol=$('symbol').tBodies[0];
const letters=Array.from(cv.fromCqn('tiếng').cvss),ids=letters.map(x=>x.charCodeAt(0)-97);
for(const [label,values] of [['Ký hiệu',letters],['Base27',ids],['Trit',ids.map(n=>[9,3,1].map(k=>'−0+'[Math.floor(n/k)%3]).join(''))]]) {
  const row=symbol.insertRow();row.setAttribute('aria-label',label);
  for(const item of values) row.insertCell().textContent=item;
}
$('release').textContent=version;
$('facts').textContent=keywords.size+' từ khóa · '+functions.size+' hàm thư viện · '+labs.length+' ví dụ có thể chỉnh sửa';
for(const [i,lab] of labs.entries())picker.add(new Option(pad(i)+' · '+lab.title,lab.id));
for(const [i,path] of paths.entries()){
  const section=document.createElement('section');
  section.append(el('h3',path.name));
  for(const [j,[id,title,example,...texts]] of path.rows.entries()){
    const d=document.createElement('details');d.id='muc-'+id;
    const sum=el('summary',title);sum.prepend(el('span',pad(j)));
    const link=el('a','Thử ví dụ · '+labs.find(x=>x.id===example).title+' ↗');
    link.href='#vd-'+example;
    link.onclick=e=>{e.preventDefault();if(!busy)go(example,true)};
    d.append(sum,...texts.map(t=>el('p',t)),link);
    if(!j)d.open=true;
    section.append(d);
  }
  $('manual').append(section);
}

let current,mode='cqn',view='tokens',built,code,answer='',busy=false,ticket=0,timer;
const drafts=new Map();
const key=()=>current.id+'/'+mode;
const state=(msg,bad=false)=>{ $('state').textContent=msg;$('state').dataset.bad=String(bad) };
const status=()=>state('Đã kiểm tra · '+code.split('\n').length+' dòng V');
const names={op:'Toán tử / dấu',word:'Tên',number:'Số',string:'Chuỗi',comment:'Chú thích'};
function display(){
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  pane.replaceChildren();
  pane.scrollTop=pane.scrollLeft=0;
  if(!built) {pane.append(el('pre',answer));return}
  if(view==='tokens'){
    const table=document.createElement('table'),head=table.createTHead().insertRow();
    ['Dòng,cột','Ký hiệu V','Phân loại'].forEach(t=>head.append(el('th',t)));
    const tbody=table.createTBody();
    const tokens=tokenize(editor.value,true,{cqn:mode==='cqn'}).filter(t=>!['space','line'].includes(t.type));
    for(const t of tokens.slice(0,250)){
      const row=tbody.insertRow();
      const description=keywords.get(t.text)?.name||functions.get(t.text)?.name;
      const label=description?(keywords.has(t.text)?'Từ khóa':'Hàm')+' · '+description:names[t.type];
      for(const v of [t.line+','+t.column,t.text,label])row.insertCell().textContent=v;
    }
    pane.append(table);
    if(tokens.length>250) pane.append(el('p','Đang hiện 250 / '+tokens.length+' đơn vị.'));
  } else {
    const text=view==='tree'?tree(built.ast):view==='r'?'# Thân chương trình, chưa gồm thư viện\n'+built.program.trim():
      answer||'Nhấn Chạy mã để nhận kết quả từ WebR.';
    pane.append(el('pre',text));
  }
}
function refresh(){
  answer='';built=null;
  drafts.set(key(),editor.value);
  try {
    code=mode==='code'?editor.value:fromCqn(editor.value);
    built=compile(editor.value,{cqn:mode==='cqn'});status();
  } catch(e) {answer=e.message;state(answer,true)}
  $('save').disabled=$('format').disabled=!built;
  display();
}
function choose(next=mode){
  mode=next;
  editor.value=drafts.get(key())??current[mode];
  editor.scrollLeft=editor.scrollTop=0;
  $('cvss').setAttribute('aria-pressed',String(mode==='code'));
  $('cqn').setAttribute('aria-pressed',String(mode==='cqn'));
  $('save').textContent=mode==='cqn'?'Tải .vqn ↓':'Tải .v ↓';
  $('note').textContent=current.note+(mode==='cqn'?' Tệp Quốc ngữ .vqn chạy trực tiếp. Hai cách viết lưu bản sửa riêng trong phiên.':'');
  refresh();
}
function go(id,jump=false){
  current=labs.find(x=>x.id===id)||labs[0];
  picker.value=current.id;choose();
  if(jump){
    history.pushState(null,'','#vd-'+current.id);
    $('lab').scrollIntoView();
    editor.focus({preventScroll:true});
  }
}
function lock(on){
  busy=on;editor.readOnly=on;
  for(const button of [picker,$('cvss'),$('cqn'),$('format'),$('reset'),$('save')])button.disabled=on;
  $('run').textContent=on?'Dừng':'▶ Chạy mã';
}
function cancel(message){
  ++ticket;clearTimeout(timer);stopR();lock(false);
  answer=message;state(message,true);display();
}
async function run(){
  if(busy){cancel('Đã dừng phiên WebR.');return}
  refresh();
  if(!built)return;
  const id=++ticket;
  view='out';lock(true);answer='Đang mở WebR…';state(answer);display();
  timer=setTimeout(()=>cancel('Hết 60 giây. Kiểm tra mạng hoặc vòng lặp.'),60000);
  try {
    const lib=await runtime();
    if(id!==ticket)return;
    const {result}=await evaluate(code,{ast:built.ast,runtime:lib},r=>runR(r,()=>{
      if(id===ticket)state('Đang chạy chương trình V…');
    }));
    if(id!==ticket)return;
    answer=result.text||'Chương trình không in kết quả.';
    const match=code.trim()===current.code.trim() && result.text.trimEnd()===current.expected;
    state(match?'WebR · Khớp kết quả mẫu':'WebR · Đã chạy');
  }catch(e){
    if(id!==ticket)return;
    answer=e.message;state('Chạy thất bại · Xem kết quả',true);stopR();
  }finally{if(id===ticket){clearTimeout(timer);lock(false);display()}}
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;display()});
$('cvss').onclick=()=>choose('code');
$('cqn').onclick=()=>choose('cqn');
$('reset').onclick=()=>{drafts.delete(key());choose()};
$('format').onclick=()=>{editor.value=format(editor.value,{cqn:mode==='cqn'});refresh()};
$('save').onclick=()=>download(current.id+(mode==='cqn'?'.vqn':'.v'),editor.value.trimEnd()+'\n');
$('run').onclick=run;
picker.onchange=()=>go(picker.value,true);
editor.oninput=refresh;
editor.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}};
function route(){
  if(busy)cancel('Đã dừng phiên WebR.');
  if(location.hash.startsWith('#vd-')){
    go(location.hash.slice(4));$('lab').scrollIntoView();
  }else{
    if(!current)go(labs[0].id);
    const target=$(location.hash.slice(1));
    if(target?.tagName==='DETAILS'){target.open=true;target.scrollIntoView()}
  }
}
window.addEventListener('hashchange',route);
route();
