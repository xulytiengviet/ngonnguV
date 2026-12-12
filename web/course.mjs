import { samples, chapters, levels } from './samples.mjs';
import { encode } from '../src/catalog.mjs';
import { $, readable } from './ui.mjs';

const pad=n=>String(n).padStart(3,'0');
const chapter=k=>String(k+1).padStart(2,'0');
const progressKey='ngonnguv.course.completed.v1';
const searchKeys=samples.map(s=>readable([pad(s.lesson),s.title,s.problem,s.repo,...chapters[s.chapter],
  levels[s.level],encode(s.title),encode(s.problem),s.sound?'nghe thử wav':''].join(' ')));
const completed=new Set();
try {
  const ids=JSON.parse(localStorage.getItem(progressKey));
  if(Array.isArray(ids)) for(const id of ids) if(Number.isInteger(id) && id>=1 && id<=samples.length) completed.add(id);
} catch { /* Keep progress for the session when storage is unavailable. */ }

export function route() {
  const n=Number(location.hash.match(/^#bai-(\d{1,3})$/)?.[1]);
  return n>=1 && n<=samples.length?n-1:0;
}
export function course(ui,choose){
  let current=samples[0];
  const dir=$('directory'),solution=$('solution');
  // Preserve examples, formula names and literal codes in the teaching text.
  function prose(s){
    return s.split(/(“[^”]*”|[a-zA-Z]+_[a-zA-Z_]+|\b(?:[A-Z\d][A-Z\d.-]+|[A-Za-z]*[a-z][A-Z][A-Za-z0-9]*|ses|ed|es|od|of|os|benb|hocr|tizb|soec|oet|top-k|bigram|trigram|bootstrap|cosine|softmax|entropy|cross-entropy|crossfade|embedding|embeddings|Markov|Viterbi|Unicode|Skip-gram|Pearson|Naive Bayes|CoNLL-U|Levenshtein|negative sampling)\b)/gu)
      .map((part,i)=>i%2?part:ui(part)).join('');
  }
  function jump(i) {
    if(!samples[i])return;
    const hash='#bai-'+pad(i+1);
    if(location.hash!==hash) history.pushState(null,'',hash);
    if(i!==current.lesson-1)choose(i);
    $('sample').value=String(i);
  }
  function updateProgress(){
    const done=completed.has(current.lesson);
    $('complete').setAttribute('aria-pressed',String(done));
    $('completeLabel').textContent=ui(done?'Đã hoàn thành':'Đánh dấu hoàn thành');
    $('progress').textContent=completed.size+' / 100 '+ui('đã xong');
  }
  function show(s){
    current=s;
    const num=pad(s.lesson);
    $('sample').value=s.lesson-1;
    $('sampleName').textContent=num+'  ·  '+prose(s.title);
    $('sample').title=prose(s.title);
    $('chapterName').textContent=ui('Chương')+' '+chapter(s.chapter)+'  ·  '+prose(chapters[s.chapter][0]);
    $('difficulty').textContent=ui(levels[s.level]);
    $('count').textContent=num+' / 100';
    $('prev').disabled=s.lesson===1;
    $('next').disabled=s.lesson===samples.length;
    $('problem').textContent=prose(s.problem);
    document.title=num+' · '+prose(s.title)+' · '+ui('Ngôn ngữ V');
    $('related').href='https://xulytiengviet.github.io/R-Trit/#bai-'+num;
    $('related').textContent='R-Trit  /  '+num+'  ↗';
    updateProgress();
  }
  function labels(){
    const select=$('sample');
    select.replaceChildren();
    for(const [k,[title]] of chapters.entries()){
      const group=document.createElement('optgroup');
      group.label=chapter(k)+' · '+prose(title);
      for(const s of samples.filter(s=>s.chapter===k)){
        group.append(new Option(pad(s.lesson)+'   '+prose(s.title),s.lesson-1));
      }
      select.append(group);
    }
    $('chapter').replaceChildren(new Option(ui('Tất cả chương'),''),
      ...chapters.map(([title],i)=>new Option(chapter(i)+' · '+prose(title),i)));
    $('level').replaceChildren(new Option(ui('Mọi mức độ'),''),
      ...levels.slice(1).map((name,i)=>new Option(ui(name),i+1)));
    $('find').placeholder=ui('Tìm theo số bài, tên hoặc từ khóa');
    for(const [id,name] of [['find','Tìm bài'],['chapter','Chương'],['level','Mức độ'],['audio','Nghe thử']])
      $(id).setAttribute('aria-label',ui(name));
  }
  function filter(){
    const query=readable($('find').value.trim());
    const number=query.match(/^(?:bai[ -]*)?(\d{1,3})$/)?.[1];
    const terms=query.split(/\s+/);
    const key=$('chapter').value, level=$('level').value;
    const list=$('list');
    list.replaceChildren();
    let group=-1,count=0;
    for(const [i,s] of samples.entries()){
      if(key!=='' && +key!==s.chapter || level && +level!==s.level ||
        $('pending').checked && completed.has(s.lesson) || (number ? +number!==s.lesson : !terms.every(t=>searchKeys[i].includes(t)))) continue;
      count++;
      if(group!==s.chapter) {
        group=s.chapter;
        const h=document.createElement('h3');
        h.textContent=chapter(group)+' · '+prose(chapters[group][0]);
        list.append(h);
      }
      const row=document.createElement('a');
      row.href='#bai-'+pad(s.lesson);
      const num=document.createElement('b'), name=document.createElement('span'),rank=document.createElement('small');
      num.textContent=pad(s.lesson);
      name.textContent=prose(s.title);
      rank.textContent=(completed.has(s.lesson)?'✓  ':'')+ui(levels[s.level]);
      row.append(num,name,rank);
      if(s===current) row.setAttribute('aria-current','true');
      row.onclick=e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();dir.close();jump(i);
      };
      list.append(row);
    }
    $('matches').textContent=count+' / 100';
    if(!count)list.textContent=ui('Không có bài phù hợp. Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc.');
    list.scrollTop=0;
  }
  $('complete').onclick=()=>{
    const n=current.lesson;
    if(completed.has(n))completed.delete(n);else completed.add(n);
    try {localStorage.setItem(progressKey,JSON.stringify([...completed]))} catch {}
    updateProgress();
  };
  $('browse').onclick=()=>{
    filter();
    dir.showModal();
    $('find').focus();
    $('find').select();
    $('list').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  };
  $('find').oninput=filter;
  $('find').onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();dir.close()}
    else if(e.key==='Enter')$('list').querySelector('a')?.click();
  };
  $('chapter').onchange=$('level').onchange=$('pending').onchange=filter;
  $('solve').onclick=()=>{
    const s=current;
    $('solutionTitle').textContent=pad(s.lesson)+' · '+prose(s.title);
    $('steps').replaceChildren(...s.steps.map(step=>{
      const li=document.createElement('li');li.textContent=prose(step);return li;
    }));
    $('exampleResult').textContent=s.out.trimEnd();
    $('meaning').textContent=prose(s.answer);
    $('exercise').textContent=prose(s.try);
    $('authorCode').textContent=s.cqn;
    $('sourceNotes').open=false;
    $('project').textContent=ui('Tham khảo')+' · '+s.repo+' ↗';
    $('project').href='https://github.com/xulytiengviet/'+s.repo;
    solution.showModal();
    $('explain').scrollTop=0;
  };
  for(const el of document.querySelectorAll('[data-close]')) el.onclick=()=>el.closest('dialog').close();
  $('prev').onclick=()=>jump(current.lesson-2);
  $('next').onclick=()=>jump(current.lesson);
  $('sample').onchange=()=>jump(Number($('sample').value));
  function restore(){
    if(current.lesson!==route()+1){
      dir.close();solution.close();choose(route());
    }
  }
  addEventListener('popstate',restore);
  addEventListener('hashchange',restore);
  return {labels,show};
}
