export const $=id=>document.getElementById(id);
const paths={
  book:'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.3 9a2.8 2.8 0 1 1 4 2.5c-1.1.6-1.3 1.2-1.3 2.3M12 17h.01',
  git:'M9 22v-4.4C4 19 4 15 2 15m13 7v-4c0-1-.2-1.8-.7-2.2 3.8-.4 7.5-1.8 7.5-8.1A6 6 0 0 0 20 3.9c.3-1.1.3-2.1 0-2.9-1.5 0-3 .8-4 1.5a14 14 0 0 0-8 0C7 1.8 5.5 1 4 1c-.3.8-.3 1.8 0 2.9a6 6 0 0 0-1.8 3.8c0 6.3 3.7 7.7 7.5 8.1C9.2 16.2 9 17 9 18',
  layers:'m12 3-10 5 10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
  chevron:'m6 9 6 6 6-6', undo:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',play:'M6 4v16l13-8z', stop:'M5 5h14v14H5z',
  code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  folder:'M3 19V5h7l2 3h9v4M3 19h16l3-8H6z',
  input:'M5 5h14v14H5zM8 9h8M8 13h5',upload:'M12 15V3M7 8l5-5 5 5M4 16v4h16v-4',
  terminal:'m4 6 6 6-6 6M12 18h8', chart:'M3 4v16h18M7 7h10M7 12h13M7 17h6',
  list:'M4 6h.5M8 6h12M4 12h.5M8 12h12M4 18h.5M8 18h12',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',arrow:'M3 12h17m-6-6 6 6-6 6',
  external:'M6 18 18 6M6 6h12v12',x:'M6 6l12 12m0-12L6 18',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-14 0 3 3 5-6',
  plus:'M4 12h16M12 4v16'
};
export function icon(name) {
  const i=document.createElement('i');
  i.setAttribute('aria-hidden','true');
  i.innerHTML='<svg viewBox="0 0 24 24" fill="'+(['play','stop'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  return i;
}
export function art() {
  document.querySelectorAll('[data-i]').forEach(el=>el.replaceWith(icon(el.dataset.i)));
  // A three-colour parametric wave for the title, separate from program output.
  const picture=$('signal');
  const ns='http://www.w3.org/2000/svg';
  for(let j=0;j<23;j++) {
    const path=document.createElementNS(ns,'path');
    const d=[];
    for(let i=0;i<=240;i++) {
      const x=i/240, t=j/22;
      const envelope=Math.sin(Math.PI*x)**1.45;
      const y=53+envelope*(44*Math.sin(12*x-4*t+1.5)+9*(t-.5))+3*Math.sin(22*x+t);
      d.push((i?'L':'M')+(x*490).toFixed(1)+' '+y.toFixed(1));
    }
    path.setAttribute('d',d.join(' '));
    path.setAttribute('stroke',j<8?'#f5612c':j<15?'#dc774f':'#296551');
    path.setAttribute('stroke-opacity',j<8?'.9':'.64');
    path.setAttribute('fill','none');
    path.setAttribute('stroke-width','1.1');
    picture.append(path);
  }
}
export function download(name,text) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
export function readable(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replaceAll('_',' ');
}
